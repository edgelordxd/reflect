/*
 * npm run eval: checks the app is up, runs promptfoo on evals/promptfooconfig.yaml, then prints the report table.
 * Extra arguments go to promptfoo, e.g. npm run eval -- --filter-pattern "Pair" or -- --grader anthropic:messages:<model>.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROMPTFOO = 'promptfoo@0.127.0'; // pinned: the config and results format are checked against this version
const here = dirname(fileURLToPath(import.meta.url));
const envFile = join(here, '../.env.local');
const base = (process.env.EVAL_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

try {
  // The first request makes `next dev` compile the page: give it time.
  await fetch(base, { signal: AbortSignal.timeout(60_000) });
} catch {
  console.error(`The app is not answering at ${base}. In another terminal run:\n  RATE_LIMIT=off npm run dev`);
  process.exit(1);
}
if (!existsSync(envFile) && !process.env.ANTHROPIC_API_KEY)
  console.warn('No .env.local and no ANTHROPIC_API_KEY: the judge (llm-rubric) checks will fail.');

const args = ['-y', PROMPTFOO, 'eval', '-c', 'promptfooconfig.yaml', '--no-cache', '--no-table'];
// Through a Windows shell, an argument with spaces or | (a --filter-pattern) must be quoted to arrive whole.
const quote = (arg) => (process.platform === 'win32' && /[\s|&<>^]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg);
if (existsSync(envFile)) args.push('--env-file', quote(envFile));
args.push(...process.argv.slice(2).map(quote));
// On Windows npx is npx.cmd, which only starts through a shell.
const run = spawnSync('npx', args, {
  cwd: here,
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { PROMPTFOO_DISABLE_TELEMETRY: '1', ...process.env },
});
// promptfoo exits non-zero when any test fails; the report still matters then.
if (existsSync(join(here, 'out/results.json'))) spawnSync('node', ['report.mjs'], { cwd: here, stdio: 'inherit' });
process.exit(run.status ?? 1);
