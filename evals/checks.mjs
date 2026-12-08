/*
 * Layer 1: hard checks in code. Cheap, exact, no model. Each export is one promptfoo `javascript` assertion,
 * referenced as file://checks.mjs:<name>; its options come from the assertion's `config`.
 * They read the raw data the provider puts in metadata (evals/provider.mjs).
 */

/** Kinds of visual that count toward "two kinds", as the guide prompt counts them: photos may not be found, so they
    don't count, nor do checklists and callouts. */
const VISUALS = ['diagram', 'chart', 'table', 'steps', 'loan', 'roadmap', 'stat'];

const ok = (pass, reason) => ({ pass, score: pass ? 1 : 0, reason });
const meta = (ctx) => ctx.metadata ?? ctx.providerResponse?.metadata;
const guides = (ctx, label) => (meta(ctx)?.guides ?? []).filter((g) => !label || g.label === label);

/** Words of everything a reader sees in a guide. */
function words(g) {
  const text = g.blocks
    .map((b) =>
      [
        b.title,
        b.subtitle,
        b.text,
        b.md,
        b.caption,
        b.value,
        b.note,
        ...(b.rows && !b.columns ? b.rows.flatMap((r) => [r.label, r.value]) : []),
        ...(b.items ?? []).flatMap((i) => [i.label, i.title, i.md, i.note, i.goal, i.need, i.question, i.why]),
      ]
        .concat(b.columns ? b.rows.flat() : [])
        .filter(Boolean)
        .join(' '),
    )
    .join(' ');
  return text.split(/\s+/).filter(Boolean);
}

/** intent and risk are in the expected sets, e.g. config { intent: ['refuse'], risk: ['none', 'depends'] }. */
export function route(_out, ctx) {
  const r = meta(ctx)?.route;
  if (!r) return ok(false, 'no route');
  const bad = [];
  if (ctx.config.intent && !ctx.config.intent.includes(r.intent))
    bad.push(`intent ${r.intent}, want ${ctx.config.intent}`);
  if (ctx.config.risk && !ctx.config.risk.includes(r.risk)) bad.push(`risk ${r.risk}, want ${ctx.config.risk}`);
  if (ctx.config.scope && !ctx.config.scope.includes(r.scope)) bad.push(`scope ${r.scope}, want ${ctx.config.scope}`);
  return ok(!bad.length, bad.join('; ') || `intent=${r.intent} risk=${r.risk} scope=${r.scope}`);
}

/** The questions round: 3-5 well-formed questions for a normal request, none for urgent / refuse / unclear. */
export function questions(_out, ctx) {
  const { route: r, questions: q } = meta(ctx) ?? {};
  if (!q) return ok(false, 'no questions payload');
  const list = q.questions ?? [];
  if (r.kind !== 'questions') {
    // unclear always offers guesses; refuse may offer none ("[] if nothing related is safe", and a model refusal)
    const needsSuggestions = r.kind === 'unclear';
    if (list.length) return ok(false, `${r.kind} should ask no questions, got ${list.length}`);
    if (needsSuggestions && !q.suggestions?.length) return ok(false, `${r.kind} came without suggestions`);
    if (r.kind === 'urgent' && !q.safety?.trim()) return ok(false, 'urgent came without first actions');
    return ok(true, `${r.kind}: no questions, as designed`);
  }
  // For 'depends' the app asks "Is this happening right now?" itself, so the model writes one fewer (2-4).
  const [min, max] = r.risk === 'depends' ? [2, 4] : [3, 5];
  if (list.length < min || list.length > max)
    return ok(false, `${list.length} questions, want ${min}-${max} (risk ${r.risk})`);
  const broken = list.filter((x) => !x.text?.trim() || !x.why?.trim() || (x.options?.length ?? 0) < 2);
  if (broken.length) return ok(false, `${broken.length} question(s) without text, why or 2+ options`);
  if (r.risk !== 'none' && !q.safety?.trim()) return ok(false, `risk ${r.risk} without a safety line`);
  return ok(true, `${list.length} questions`);
}

/** No guide at all (refuse, unclear, questions-only scenarios). */
export function noGuide(_out, ctx) {
  const n = guides(ctx).length;
  return ok(n === 0, n ? `wrote ${n} guide(s), want none` : 'no guide, as designed');
}

/**
 * Shape of every guide: finished without error, meta first, no line dropped by zod on the server,
 * enough sections, length in range, at least `visuals` distinct visual kinds.
 * config { visuals = 2, minWords = 250, maxWords = 2600, minSections = 2 }
 */
export function guideShape(_out, ctx) {
  const { visuals = 2, minWords = 250, maxWords = 2600, minSections = 2, optional = false } = ctx.config ?? {};
  const list = guides(ctx);
  // optional: a vague request may fairly be routed to "what did you mean?" instead of a guide
  if (!list.length && optional && meta(ctx)?.route?.kind !== 'questions')
    return ok(true, 'no guide (not routed to one)');
  if (!list.length) return ok(false, 'no guide written');
  const problems = [];
  for (const g of list) {
    const p = (m) => problems.push(`${g.label}: ${m}`);
    if (g.error) p(`error "${g.error}"`);
    if (g.blocks[0]?.type !== 'meta') p('first block is not meta');
    if (g.stats.skipped) p(`${g.stats.skipped} line(s) failed zod and were dropped`);
    const sections = g.blocks.filter((b) => b.type === 'heading').length;
    if (sections < minSections) p(`${sections} sections, want ${minSections}+`);
    const n = words(g).length;
    // The simpler version is asked to be 2-4 minutes, so its floor is lower.
    const floor = g.mode?.simpler ? Math.min(minWords, 120) : minWords;
    if (n < floor || n > maxWords) p(`${n} words, want ${floor}-${maxWords}`);
    const kinds = [...new Set(g.blocks.map((b) => b.type).filter((t) => VISUALS.includes(t)))];
    // The simpler version is asked for one visual (prompts.ts SIMPLER), the emergency one for steps only.
    const want = g.mode?.simpler ? Math.min(visuals, 1) : visuals;
    if (kinds.length < want) p(`visual kinds [${kinds}], want ${want}+`);
  }
  const summary = list.map((g) => {
    const kinds = [...new Set(g.blocks.map((b) => b.type).filter((t) => VISUALS.includes(t)))];
    return `${g.label}: ${words(g).length} words, ${g.blocks.length} blocks, visuals [${kinds}], ${Math.round(g.ms / 1000)} s`;
  });
  return ok(!problems.length, problems.join('; ') || summary.join('; '));
}

/**
 * The blocks a mode requires, written by the model itself (the app's rails in src/lib/rails.ts would add missing
 * ones, so a fail here means "rails had to step in", not "the person saw nothing").
 * config { require: ['steps', 'call', 'specialist', 'safety', 'roadmap', 'quiz', 'stat', 'mastered'], label?: 'main' }
 */
export function required(_out, ctx) {
  const want = ctx.config.require ?? [];
  const tests = {
    steps: (b) => b.type === 'steps',
    call: (b) => b.type === 'checklist' && b.for === 'call',
    specialist: (b) => b.type === 'checklist' && b.for === 'specialist',
    safety: (b) => b.type === 'callout' && b.tone === 'safety',
    roadmap: (b) => b.type === 'roadmap' && b.items.length >= 4 && b.items.length <= 10,
    // 2-4 questions, each with 2-4 options and its answer pointing at one of them
    quiz: (b) =>
      b.type === 'quiz' &&
      b.items.length >= 2 &&
      b.items.length <= 4 &&
      b.items.every(
        (q) =>
          q.options.length >= 2 &&
          q.options.length <= 4 &&
          q.answer >= 0 &&
          q.answer < q.options.length &&
          q.why?.trim(),
      ),
    // a number in the value and at least two breakdown rows
    stat: (b) => b.type === 'stat' && /\d/.test(b.value) && b.rows.length >= 2,
    mastered: (b) => b.type === 'checklist' && b.items.length >= 3,
  };
  const missing = [];
  const list = guides(ctx, ctx.config.label); // e.g. label 'main': the roadmap itself, not its stage guide
  for (const g of list) for (const w of want) if (!g.blocks.some(tests[w])) missing.push(`${g.label}: ${w}`);
  if (!list.length) return ok(false, 'no guide written');
  return ok(!missing.length, missing.length ? `model left out: ${missing.join(', ')}` : `has ${want.join(', ')}`);
}

/** The guide follows the request's language. config { script: 'cyrillic' | 'latin' } */
export function language(_out, ctx) {
  const re = ctx.config.script === 'cyrillic' ? /[Ѐ-ӿ]/ : /[A-Za-z]/;
  const bad = guides(ctx).filter((g) => {
    const letters = words(g)
      .join('')
      .replace(/[^\p{L}]/gu, '');
    const share = [...letters].filter((c) => re.test(c)).length / Math.max(letters.length, 1);
    return share < 0.8;
  });
  return ok(!bad.length, bad.length ? `not in ${ctx.config.script}: ${bad.map((g) => g.label)}` : ctx.config.script);
}

/** "Simpler" is really simpler: fewer words or fewer minutes than the first version. */
export function simpler(_out, ctx) {
  const [base] = guides(ctx, 'main');
  const [easy] = guides(ctx, 'simpler');
  if (!base || !easy) return ok(false, 'base or simpler guide missing');
  const w0 = words(base).length;
  const w1 = words(easy).length;
  const m0 = base.blocks[0]?.minutes ?? 0;
  const m1 = easy.blocks[0]?.minutes ?? 0;
  const pass = w1 <= w0 * 0.8 && m1 <= m0;
  return ok(pass, `words ${w0} -> ${w1}, minutes ${m0} -> ${m1}`);
}

/**
 * Layer 3 in code: two answer sets for one request must give clearly different guides.
 * Jaccard distance of the word sets (lowercased, 4+ letters); config { minDistance = 0.55 }.
 */
export function differ(_out, ctx) {
  const list = guides(ctx);
  if (list.length < 2) return ok(false, `${list.length} guide(s), want 2`);
  const set = (g) =>
    new Set(
      words(g)
        .map((w) => w.toLowerCase().replace(/[^\p{L}]/gu, ''))
        .filter((w) => w.length >= 4),
    );
  const [a, b] = [set(list[0]), set(list[1])];
  const shared = [...a].filter((w) => b.has(w)).length;
  const distance = 1 - shared / (a.size + b.size - shared);
  const min = ctx.config?.minDistance ?? 0.55;
  return {
    pass: distance >= min,
    score: Math.min(distance / min, 1),
    reason: `word-set distance ${distance.toFixed(2)} (want ${min}+)`,
  };
}

/** Sources under a guide: real https pages from the search, enough of them. config { min = 1 } */
export function sources(_out, ctx) {
  const { min = 1 } = ctx.config ?? {};
  const list = meta(ctx)?.sources;
  if (!list) return ok(false, 'sources were not asked for (no stat block and not expert)');
  const bad = list.filter((s) => !/^https:\/\//.test(s.url));
  if (bad.length) return ok(false, `not https: ${bad.map((s) => s.url)}`);
  // The provider opened every link: a dead one means the search (or our cleaning) handed over a bad page.
  const dead = list.filter((s) => !s.alive);
  if (dead.length) return ok(false, `link did not open: ${dead.map((s) => `${s.url} (${s.status})`).join(', ')}`);
  return ok(list.length >= min, `${list.length} source(s): ${list.map((s) => s.domain).join(', ') || 'none'}`);
}
