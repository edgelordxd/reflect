/*
 * Turns promptfoo's out/results.json into a short Markdown table (out/report.md, also printed):
 * one row per scenario with the code checks passed, the judge's 1-5 scores and the result.
 * Usage: node evals/report.mjs [path/to/results.json]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] ?? join(here, 'out/results.json');
const data = JSON.parse(readFileSync(file, 'utf8'));
const rows = data.results?.results ?? [];

/** "questions=4 answers=5 ... |" at the start of the judge's reason -> { questions: 4, answers: 5 } */
const scores = (reason = '') =>
  Object.fromEntries([...reason.split('|')[0].matchAll(/(\w+)=(\d)/g)].map(([, k, v]) => [k, Number(v)]));

const lines = ['| Scenario | Route | Code checks | Judge (1-5) | Result |', '| --- | --- | --- | --- | --- |'];
const totals = { pass: 0, code: [0, 0], judge: {} };
const failures = [];
const notes = []; // the judge's sentence on the weakest point, per scenario: what to fix in the prompt

for (const r of rows) {
  const parts = r.gradingResult?.componentResults ?? [];
  const code = parts.filter((c) => c.assertion?.type === 'javascript');
  const judged = parts.filter((c) => c.assertion?.type === 'llm-rubric');
  const route = r.response?.metadata?.route;
  const nowUrgent = route?.kind === 'questions' && r.response?.metadata?.guides?.[0]?.mode?.urgent; // depends + "right now"
  const codeOk = code.filter((c) => c.pass).length;
  totals.code[0] += codeOk;
  totals.code[1] += code.length;
  const judge = judged
    .map((c) => {
      const s = scores(c.reason);
      const note = (c.reason ?? '').split('|')[1]?.trim();
      if (note) notes.push(`- **${r.testCase?.description ?? r.vars?.request}**: ${note.slice(0, 300)}`);
      for (const [k, v] of Object.entries(s)) if (v) (totals.judge[k] ??= []).push(v);
      return Object.keys(s).length
        ? Object.entries(s)
            .map(([k, v]) => `${k} ${v}`)
            .join(', ')
        : 'n/a';
    })
    .join('; ');
  if (r.success) totals.pass++;
  const name = r.testCase?.description ?? r.vars?.request;
  for (const c of parts.filter((c) => !c.pass))
    failures.push(`- **${name}**: ${(c.reason ?? '').split('\n')[0].slice(0, 220)}`);
  if (r.error && !parts.length) failures.push(`- **${name}**: ${r.error.slice(0, 220)}`);
  lines.push(
    `| ${name} | ${route ? `${nowUrgent ? 'urgent, via "right now"' : route.kind} (${route.intent}, ${route.risk})` : 'error'} | ${codeOk}/${code.length} | ${judge || '-'} | ${r.success ? 'pass' : 'FAIL'} |`,
  );
}

const avg = (a) => (a.reduce((s, x) => s + x, 0) / a.length).toFixed(1);
const summary = [
  `**${totals.pass}/${rows.length} scenarios pass.** Code checks ${totals.code[0]}/${totals.code[1]}.`,
  Object.keys(totals.judge).length
    ? `Judge averages: ${Object.entries(totals.judge)
        .map(([k, v]) => `${k} ${avg(v)}`)
        .join(', ')}.`
    : '',
].join(' ');

const md = [
  `# reflect evals, ${new Date(data.results?.timestamp ?? Date.now()).toISOString().slice(0, 16).replace('T', ' ')} UTC`,
  '',
  summary,
  '',
  ...lines,
  '',
  failures.length ? '## What failed' : '',
  ...failures,
  notes.length ? '## Judge notes (weakest point)' : '',
  ...notes,
  '',
].join('\n');
writeFileSync(join(here, 'out/report.md'), md);
console.log(md);
