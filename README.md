# reflect

**Learn it your way.** Write what you want to learn, answer 3–5 questions about your situation, and get a short illustrated guide written for you: steps, checklists, tables, charts and diagrams. Built for the phone first.

Live: https://reflect-kohl.vercel.app

## Run it

```bash
nvm use            # Node 26
npm ci
npm run dev        # http://localhost:3000
```

With no API key the app runs in **mock mode** on fixed sample questions and guides, so a fresh clone works with no setup. For real answers copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY` (or `OPENROUTER_API_KEY`).

```bash
npm run check      # lint, format, typecheck, tests, build (what CI runs)
```

## Evals

`npm run eval` runs 29 real scenarios (tyre at home and on the motorway, a cut finger, a mortgage, sourdough, refused and unclear requests, "Simpler", three personalisation pairs, and 15 fresh ones in five languages, from very short and vague requests to law and electricity) through the running app and checks them with [promptfoo](https://www.promptfoo.dev) in three layers: exact code checks, a judge model scoring each guide 1–5 on the task's criteria, and pairs of answer sets that must give clearly different guides. How to run it and what each scenario proves: [evals/README.md](evals/README.md).

## How it works

One Next.js app, no database. The model classifies and writes; the code decides and draws.

```
Browser                         Server                              Claude Sonnet 5.5
 ask ──POST /api/questions──▶   limit, trim  ──streamText(schema)──▶
     ◀── NDJSON snapshots ────  each question checked by zod  ◀──── partial JSON
 route(): refuse | unclear | urgent | questions   (src/lib/route.ts)
 answers ──POST /api/guide──▶   ──streamText(GUIDE_SYSTEM)────────▶
     ◀── NDJSON blocks ───────  one JSON block per line, zod  ◀──── JSON Lines
 draw blocks, output rails, save to localStorage
```

- **Questions** (`/api/questions`): the model picks 3–5 questions and two classes, `intent` (learn, expert, unclear, refuse) and `risk` (urgent, depends, none). `src/lib/route.ts` alone decides the screen, so the safety branches are predictable and tested.
- **Guide** (`/api/guide`): the model writes one JSON block per line (text, steps, checklist, table, chart, diagram, loan…). Each line is validated on its own: a broken block is dropped, the rest of the guide still arrives.
- **Output rails** (`src/lib/rails.ts`): after an emergency or specialist guide, code adds any required block the model forgot. No second model call.
- **Exact numbers** (loan payments) are computed in code, never by the model.
- Guides, the optional "About you" profile and settings live in `localStorage`.

## Code map

| Path                     | What is there                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| `src/app/api/`           | The route handlers: questions, guide, photo                                                      |
| `src/components/<Name>/` | One folder per component: `index.tsx` draws, `useLogic.ts` holds its logic, `types.ts` its props |
| `src/components/blocks/` | One folder per guide block type, and `BlockView` that picks one                                  |
| `src/lib/`               | Pure logic and its tests: schemas, prompts, routing, rails, the JSONL parser, storage, i18n      |
| `src/types/`             | Types shared by several files: guide, flow, profile                                              |
| `src/styles/`            | Plain CSS from the design system: tokens, glass, motion                                          |
| `scripts/`               | Icon and logo generators                                                                         |

The full write-up of the architecture: https://claude.ai/artifact/Hx7usD7WquoRP8jQPxS5S9
