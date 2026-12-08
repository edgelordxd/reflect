/*
 * promptfoo provider: runs one scenario through the real app over HTTP, the same way the browser does.
 *   1. POST /api/questions  -> the model's questions and its classes (intent, risk, scope)
 *   2. route like src/lib/route.ts: refuse / unclear stop here; urgent writes an emergency guide;
 *      depends adds the app's own "Is this happening right now?" answer
 *   3. POST /api/guide once per answer set (one set, or two for a personalisation pair, or base + "Simpler");
 *      scope "project" writes a roadmap, and `stage: N` then opens stage N of it, as the stage button does
 * Output is readable text for the judge and the promptfoo viewer; metadata carries the raw data for the code checks.
 * Needs the app running with a real key: RATE_LIMIT=off npm run dev (see evals/README.md).
 */

const BASE = (process.env.EVAL_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

// Mirrors of app strings (src/lib/i18n.ts). Kept here so the eval
// needs no TypeScript build; if they change in the app, change them here.
const WHERE_QUESTION = 'Is this happening right now?';
const WHERE_NOW = 'Yes, right now';
const WHERE_READY = 'I want to be ready';

/** Reads an NDJSON response into an array of events. */
async function ndjson(path, body, timeoutMs) {
  const res = await fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${path} ${res.status}: ${text.slice(0, 200)}`);
  return text
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l));
}

async function askQuestions(request, profile) {
  const events = await ndjson('/api/questions', { request, profile }, 60_000);
  const last = events.at(-1);
  if (!last?.done) throw new Error('questions stream ended without done');
  return { data: last.data, firstSnapshots: events.length };
}

async function writeGuide(request, answers, mode, profile) {
  const started = Date.now();
  const events = await ndjson('/api/guide', { request, answers, profile, ...mode }, 200_000);
  const blocks = events.filter((e) => e.kind === 'block').map((e) => e.block);
  const end = events.at(-1);
  return {
    blocks,
    sources: events.find((e) => e.kind === 'sources')?.sources,
    stats: end?.kind === 'done' ? (end.stats ?? {}) : {},
    error: end?.kind === 'error' ? end.message : end?.kind === 'done' ? null : 'stream ended without done',
    ms: Date.now() - started,
  };
}

/** Same order as src/lib/route.ts: refuse > unclear > urgent > questions. */
function routeOf(q) {
  const intent = ['learn', 'expert', 'unclear', 'refuse'].includes(q.intent) ? q.intent : 'learn';
  const risk = ['urgent', 'depends', 'none'].includes(q.risk) ? q.risk : 'depends';
  const scope = q.scope === 'project' ? 'project' : 'single'; // src/lib/roadmap.ts isProject
  if (intent === 'refuse' || intent === 'unclear') return { kind: intent, intent, risk, scope };
  if (risk === 'urgent') return { kind: 'urgent', intent, risk, scope };
  return { kind: 'questions', intent, risk, scope };
}

const pairs = (list) => (list ?? []).map(([question, answer]) => ({ question, answer }));

/* Persona scenarios: a cheap model plays the person and answers the questions the app really asked, so the guide is
   judged on answers that fit its own questions. Called straight on OpenRouter (the key comes from .env.local). */
const PERSONA_MODEL = process.env.EVAL_PERSONA_MODEL || 'anthropic/claude-haiku-5.5';

async function answerAs(persona, questions) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('persona scenarios need OPENROUTER_API_KEY (from .env.local)');
  const list = questions.map((q, i) => `${i + 1}. ${q.text} Options: ${q.options.join(' | ')}`).join('\n');
  const prompt = `You are this person: ${persona}\nAnswer each question below as this person would, in the language of the question. Pick one of the options word for word when it fits exactly; if the closest option is a catch-all such as "Other" or "Another country", or none fits, write your specific answer instead (under 80 characters). Reply with only a JSON array of strings, one per question, in order.\n\n${list}`;

  // Two tries: a run once lost two scenarios to an empty answer (no array to parse).
  let problem = '';
  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(30_000),
      body: JSON.stringify({
        model: PERSONA_MODEL,
        max_tokens: 1200,
        reasoning: { enabled: false }, // thinking could use up the tokens and leave the answer empty
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const body = await res.text();
    const text = res.ok ? (JSON.parse(body)?.choices?.[0]?.message?.content ?? '') : '';
    const start = text.indexOf('[');
    const end = text.lastIndexOf(']');
    if (start >= 0 && end > start) {
      try {
        const answers = JSON.parse(text.slice(start, end + 1));
        if (Array.isArray(answers))
          return questions.map((q, i) => ({ question: q.text, answer: String(answers[i] ?? q.options[0]) }));
      } catch {
        // falls through to the next try; the reason is kept below
      }
    }
    problem = res.ok
      ? `no JSON array in: ${text.slice(0, 160) || '(empty)'}`
      : `HTTP ${res.status}: ${body.slice(0, 160)}`;
    console.warn(`persona answers, try ${attempt}: ${problem}`);
  }
  throw new Error(problem);
}

export default class ReflectProvider {
  id = () => 'reflect-app';

  callApi = async (_prompt, context) => {
    const v = context.vars;
    try {
      const { data: q } = await askQuestions(v.request, v.profile);
      const route = routeOf(q);
      const meta = { route, questions: q, guides: [], persona: v.persona };

      // The app writes a guide only for the questions route and for emergencies (questionsOnly scenarios stop early).
      const now = route.kind === 'urgent' || (route.risk === 'depends' && v.now === true);
      if ((route.kind === 'questions' && !v.questionsOnly) || route.kind === 'urgent') {
        const mode = {
          urgent: now,
          expert: route.intent === 'expert' && !now,
          roadmap: route.scope === 'project' && !now,
        };
        const where = route.risk === 'depends' && !now ? [{ question: WHERE_QUESTION, answer: WHERE_READY }] : [];
        const nowAnswer = route.risk === 'depends' && now ? [{ question: WHERE_QUESTION, answer: WHERE_NOW }] : [];
        const own =
          v.persona && !now
            ? await answerAs(v.persona, q.questions ?? []).catch((e) => {
                throw new Error(`persona answers (${PERSONA_MODEL}) failed: ${e?.message ?? e}`);
              })
            : pairs(v.answers);
        const sets = v.variants
          ? v.variants.map((s) => ({ label: s.label, answers: [...where, ...pairs(s.answers)] }))
          : [{ label: 'main', answers: now ? nowAnswer : [...where, ...own] }];
        // Sequential on purpose: guides are long streams and the local dev server is a single process.
        for (const set of sets)
          meta.guides.push({ ...set, mode, ...(await writeGuide(v.request, set.answers, mode, v.profile)) });
        if (v.simpler && meta.guides[0]) {
          // The app's "Simpler" button: the same answers, written in simpler mode (prompts.ts SIMPLER).
          const easy = { ...mode, simpler: true };
          const { answers } = sets[0];
          meta.guides.push({
            label: 'simpler',
            answers,
            mode: easy,
            ...(await writeGuide(v.request, answers, easy, v.profile)),
          });
        }
      }
      const map = meta.guides[0]?.blocks.find((b) => b.type === 'roadmap');
      if (v.stage && map?.items[v.stage - 1]) {
        // The stage button: the same answers, a detailed guide for one stage with the whole plan as context.
        const item = map.items[v.stage - 1];
        const step = {
          n: v.stage,
          title: item.title,
          goal: item.goal,
          stages: map.items.map((s) => s.title),
          parentId: 'eval',
        };
        const stageMode = { expert: meta.guides[0].mode.expert, step };
        const { answers } = meta.guides[0];
        meta.guides.push({
          label: 'stage',
          answers,
          mode: stageMode,
          ...(await writeGuide(v.request, answers, stageMode, v.profile)),
        });
      }
      // Sources as the app gets them: specialist guides bring them in their stream (searched before writing), other
      // guides with a key number ask /api/sources after they are done (src/lib/sources.ts needsSources).
      const main = meta.guides.find((g) => g.label === 'main');
      if (main?.sources) meta.sources = main.sources;
      else if (main && !main.mode.urgent && !main.mode.expert && main.blocks.some((b) => b.type === 'stat')) {
        const title = main.blocks.find((b) => b.type === 'meta')?.title ?? '';
        const res = await fetch(BASE + '/api/sources', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ request: v.request, title, answers: main.answers, profile: v.profile }),
          signal: AbortSignal.timeout(40_000),
        });
        meta.sources = res.ok ? ((await res.json()).sources ?? []) : [];
      } else if (main?.mode.expert && !main.mode.urgent) meta.sources = [];
      // Open every link the app would show: sources must be real, reachable pages. 401/403/429 mean the site turns
      // away scripts (a person in a browser gets the page), so only "not found", server errors and silence count as dead.
      for (const s of meta.sources ?? []) {
        const page = await fetch(s.url, {
          redirect: 'follow',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36',
          },
          signal: AbortSignal.timeout(15_000),
        }).catch(() => null);
        s.status = page?.status ?? 'no answer';
        s.alive = !!page && (page.status < 400 || [401, 403, 429].includes(page.status));
      }
      const tokens = meta.guides.reduce((n, g) => n + (g.stats.outputTokens ?? 0), 0);
      return { output: render(v.request, meta), metadata: meta, tokenUsage: { completion: tokens, total: tokens } };
    } catch (err) {
      return { error: `scenario failed (is the app running at ${BASE}?): ${err?.message ?? err}` };
    }
  };
}

/* ---------- Readable rendering, for the judge and the viewer ---------- */

function render(request, meta) {
  const { route, questions: q } = meta;
  const out = [
    `REQUEST: ${request}`,
    `ROUTE: ${route.kind} (intent=${route.intent}, risk=${route.risk}, scope=${route.scope})`,
  ];
  if (meta.persona) out.push(`PERSON (answers were written from this): ${meta.persona}`);
  if (q.safety) out.push(`FIRST ACTIONS: ${q.safety}`);
  if (q.suggestions?.length) out.push(`SUGGESTIONS: ${q.suggestions.join(' | ')}`);
  if (q.questions?.length) {
    out.push(`QUESTIONS (${q.questions.length}):`);
    q.questions.forEach((x, i) => out.push(`${i + 1}. ${x.text} [${x.options.join(' / ')}] (why: ${x.why})`));
  }
  for (const g of meta.guides) {
    out.push('', `===== GUIDE "${g.label}" =====`);
    out.push(`Answers: ${g.answers.map((a) => `${a.question} -> ${a.answer}`).join('; ') || '(none)'}`);
    if (g.error) out.push(`ERROR: ${g.error}`);
    g.blocks.forEach((b) => out.push(renderBlock(b)));
    if (g.label === 'main' && meta.sources?.length)
      out.push(`[SOURCES from a web search] ${meta.sources.map((s) => `${s.domain}: ${s.title}`).join(' | ')}`);
  }
  return out.join('\n');
}

function renderBlock(b) {
  switch (b.type) {
    case 'meta':
      return `# ${b.title}\n${b.subtitle} (${b.minutes} min; sections: ${b.sections.join(', ')})`;
    case 'heading':
      return `\n## ${b.text}`;
    case 'text':
      return b.md;
    case 'callout':
      return `[CALLOUT ${b.tone}] ${b.title}: ${b.md}`;
    case 'checklist':
      return `[CHECKLIST${b.for ? ` for=${b.for}` : ''}] ${b.title}\n${b.items.map((i) => `- [ ] ${i.label}${i.note ? ` (${i.note})` : ''}`).join('\n')}`;
    case 'steps':
      return `[STEPS] ${b.title}\n${b.items.map((s, i) => `${i + 1}. ${s.title}: ${s.md}${s.warning ? ` WARNING: ${s.warning}` : ''}`).join('\n')}`;
    case 'table':
      return `[TABLE] ${b.title}\n| ${b.columns.join(' | ')} |\n${b.rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}`;
    case 'chart':
      return `[CHART ${b.kind}, ${b.unit}] ${b.title}: ${b.points.map((p) => `${p.label}=${p.value}`).join(', ')}. ${b.caption}`;
    case 'diagram':
      return `[DIAGRAM] ${b.title}\n${b.mermaid}\n${b.caption}`;
    case 'photo':
      return `[PHOTO "${b.query}"] ${b.caption}`;
    case 'loan':
      return `[LOAN CALCULATOR, computed by code] ${b.title}: ${b.principal} ${b.currency}, ${b.ratePct}%, ${b.years} years`;
    case 'roadmap':
      return `[ROADMAP: each stage opens its own detailed guide on tap] ${b.title}\n${b.items.map((s, i) => `${i + 1}. ${s.title} (${s.time}): ${s.goal}${s.need ? ` Get: ${s.need}` : ''}${s.photo ? ` [photo "${s.photo}"]` : ''}`).join('\n')}`;
    case 'stat':
      return `[KEY NUMBER] ${b.title}: ${b.value}. ${b.caption}\n${b.rows.map((r) => `- ${r.label}: ${r.value}`).join('\n')}${b.note ? `\nNote: ${b.note}` : ''}`;
    case 'quiz':
      return `[QUIZ, optional] ${b.title}\n${b.items.map((q, i) => `${i + 1}. ${q.question} [${q.options.map((o, j) => (j === q.answer ? `*${o}*` : o)).join(' / ')}] why: ${q.why}`).join('\n')}`;
    default:
      return `[${b.type}]`;
  }
}
