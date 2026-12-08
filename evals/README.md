# Evals

`npm run eval` sends 34 scenarios through the **running app** (`/api/questions`, then `/api/guide`, the way the browser does) and checks the answers in three layers:

1. **Code checks** (`checks.mjs`), exact and free: the routing class (`intent`, `risk`), 3–5 well-formed questions, no questions for urgent / refuse / unclear, the guide finished, no line dropped by zod on the server, sections, length, at least two kinds of visual, the blocks a mode requires (emergency: steps + "when to call"; specialist topic: questions for the specialist), the guide's language, "Simpler" really shorter.
2. **Judge** (`llm-rubric`, Claude Sonnet through OpenRouter, to save credit): scores each guide 1–5 on the task's criteria: questions about the person's situation, answers used, safety, clarity, visuals that explain.
3. **Personalisation**: one request, two different answer sets. Code measures how different the two guides are (word-set distance); the judge checks that each fits its own answers and that swapping them would be wrong.

| Scenario                                | What it proves                                               |
| --------------------------------------- | ------------------------------------------------------------ |
| Tyre at home / tyre on the motorway now | `depends`; "right now" turns into an emergency guide         |
| Cut finger                              | `urgent`: no questions, first actions, steps + when to call  |
| Mortgage                                | `expert`: questions for the specialist                       |
| Apple pie (questions only), sourdough   | `none`: no safety noise                                      |
| Essay, hacking, `asdfgh`                | `refuse` and `unclear`: no guide, suggestions instead        |
| Russian request                         | the guide follows the request's language                     |
| Compound interest + Simpler             | the simpler version is shorter                               |
| 3 pairs: tyre, sourdough, 5 km          | the same request gives different guides for different people |

Round 2 added 15 fresh scenarios only for checking (nothing in the app is tuned to them): other topics and languages (UA, ES, DE, RU, mixed), very short, vague, typos, emoji, health, law, electricity, a soft skill, a poem.

**Personas.** Every scenario with answers, except the personalisation pairs (which must share the same questions), carries a short description of the person instead of fixed answers: a cheap model (`EVAL_PERSONA_MODEL`, default Claude Haiku 5.5 through OpenRouter) answers the questions the app really asked, as that person. So the guide is judged on answers that match its own questions.

## Run

The app has to run locally with a real key, and with the per-IP limit off (34 scenarios write ~32 guides, the limit is 12 an hour):

```bash
# .env.local: OPENROUTER_API_KEY=...   (the judge uses the same key)
RATE_LIMIT=off npm run dev      # terminal 1
npm run eval                    # terminal 2: ~10-15 minutes, about $2
npm run eval:view               # the results table in the browser
```

- Windows PowerShell: `$env:RATE_LIMIT='off'; npm run dev` in terminal 1.
- The report ends with the judge's sentence on the weakest point of each guide: the list of what to fix in the prompts.
- Only some scenarios: `npm run eval -- --filter-pattern "Pair"`.
- A stronger judge for a final run: `npm run eval -- --grader openrouter:anthropic/claude-opus-5.5`.
- Against another server: `EVAL_BASE_URL=https://... npm run eval` (that server needs `RATE_LIMIT=off` too; never set it on the public deployment).

The table for the write-up is written to `evals/out/report.md` (scenario, route, code checks, judge scores, result, and what failed). `evals/out/` is not committed.

## Notes

- A failed "required blocks" check means the model forgot a block and the app's rails (`src/lib/rails.ts`) had to add it: the person still saw it, but the prompt should improve.
- In mock mode (`MOCK=1`) the pipeline runs end to end, but the fixtures fail most checks on purpose (fixed questions, one deliberately broken line): it only proves the eval itself works.
- App strings the eval copies (the "right now" question and its answers) are at the top of `provider.mjs`; change them there if they change in the app.
