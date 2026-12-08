import { z } from 'zod';

/* ---------- Clarifying questions ---------- */

/** How dangerous the request may be for the person; see src/lib/risk.ts for what each one changes. */
export const RISKS = ['urgent', 'depends', 'none'] as const;
export type Risk = (typeof RISKS)[number];
/** What kind of request it is; see src/lib/route.ts. */
export const INTENTS = ['learn', 'expert', 'unclear', 'refuse'] as const;
export type Intent = (typeof INTENTS)[number];

export const QuestionSchema = z.object({
  id: z.string().describe('short slug, e.g. "situation"'),
  text: z.string().describe('the question, one short sentence, in the user language'),
  why: z.string().describe('one short line: what changes in the guide depending on the answer'),
  options: z.array(z.string()).min(2).max(4).describe('2-4 tap-to-pick answers, each under 40 characters'),
});

export const QuestionsSchema = z.object({
  /* What kind of request it is; the app decides what each one shows (src/lib/route.ts). */
  intent: z
    .enum(INTENTS)
    .describe(
      'learn: something to learn. expert: to learn, but the real answer needs a doctor, lawyer or financial adviser (health, a legal case, a mortgage, taxes). unclear: cannot be understood (random letters, gibberish, a lone word). refuse: not about learning or harmful (write my essay, hack an account)',
    ),
  suggestions: z
    .array(z.string())
    .max(3)
    .describe(
      'unclear: up to 3 guesses of what they might want to learn; refuse: up to 3 related things they could learn instead; else []. In their language',
    ),
  topic: z.string().describe('the request restated as a 2-5 word topic, in the user language'),
  /* The model only classifies; the app decides what the person sees for each class (src/lib/risk.ts). */
  risk: z
    .enum(RISKS)
    .describe(
      'urgent: an injury, poisoning, burn or other harm happening to them now. depends: risky only in some situations (a car on a road, gas, electricity, heights). none: no physical risk (baking, a mortgage, a language)',
    ),
  safety: z
    .string()
    .nullable()
    .describe(
      'urgent or depends: one or two sentences of what to do first if it is happening now, with the emergency number; none: null',
    ),
  count: z
    .number()
    .int()
    .min(0)
    .max(5)
    .describe('how many questions you will ask (decide before writing them); 0 when unclear or refuse'),
  questions: z
    .array(QuestionSchema)
    .max(5)
    .describe('3 for a simple everyday topic, 5 for a complex one, 4 in between; none only for harmful requests'),
});

/** Follow-up round after the first guide: the model decides how many (1-3) by what the first answers left open. */
export const FollowUpsSchema = QuestionsSchema.omit({ risk: true, intent: true }).extend({
  count: z.number().int().min(1).max(3).describe('how many follow-up questions you will ask (decide first)'),
  questions: z
    .array(QuestionSchema)
    .min(1)
    .max(3)
    .describe('1 if little is left open, 3 if the topic is complex and much is still open'),
});

export type Question = z.infer<typeof QuestionSchema>;
/** count is the model's plan, known before the questions arrive; fixtures and fallbacks may leave it out.
    risk and intent are only in the first round; missing ones count as 'depends' and 'learn' (src/lib/route.ts). */
export type Questions = Omit<z.infer<typeof QuestionsSchema>, 'count' | 'risk' | 'intent'> & {
  count?: number;
  risk?: Risk;
  intent?: Intent;
};

export type Answer = { question: string; answer: string };

/** /api/questions streams NDJSON: a snapshot with every question complete so far, then one with done: true. */
export type QuestionsEvent = { data: Questions; done: boolean };

/* ---------- Guide blocks ----------
   The model writes one JSON block per line (JSONL). Each line is validated on the server on its own,
   so one broken block is dropped and the rest of the guide still arrives. */

const text = z.string().min(1);

export const BlockSchema = z.discriminatedUnion('type', [
  /* Lenient on purpose: a dropped meta line leaves a finished guide without a title. Extra items are cut, an odd
     reading time becomes a sane one, a missing subtitle is empty. */
  z.object({
    type: z.literal('meta'),
    title: text,
    subtitle: z.string().catch(''),
    forYou: z
      .array(z.string())
      .catch([])
      .transform((a) => a.filter(Boolean).slice(0, 4)),
    minutes: z
      .number()
      .catch(5)
      .transform((m) => Math.min(120, Math.max(1, Math.round(m)))),
    sections: z
      .array(z.string())
      .catch([])
      .transform((a) => a.slice(0, 8)),
  }),
  z.object({ type: z.literal('heading'), text, tab: z.string().max(24).optional() }),
  z.object({ type: z.literal('text'), md: text }),
  z.object({
    type: z.literal('callout'),
    tone: z.enum(['safety', 'tip', 'note']),
    title: text,
    md: text,
  }),
  z.object({
    type: z.literal('checklist'),
    title: text,
    /** Marks a block the app requires in some modes (src/lib/rails.ts): 'call' = when to call for help (urgent),
        'specialist' = questions for the specialist (expert). */
    for: z.enum(['call', 'specialist']).optional(),
    items: z
      .array(z.object({ label: text, note: z.string().optional() }))
      .min(1)
      .max(14),
  }),
  z.object({
    type: z.literal('steps'),
    title: text,
    items: z
      .array(
        z.object({
          title: text,
          md: text,
          minutes: z.number().positive().optional(),
          warning: z.string().optional(),
        }),
      )
      .min(1)
      .max(14),
  }),
  z.object({
    type: z.literal('table'),
    title: text,
    columns: z.array(text).min(2).max(5),
    rows: z.array(z.array(z.string())).min(1).max(12),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal('chart'),
    title: text,
    kind: z.enum(['bar', 'line']),
    unit: z.string(),
    points: z
      .array(z.object({ label: text, value: z.number() }))
      .min(2)
      .max(16),
    caption: text,
  }),
  z.object({
    type: z.literal('diagram'),
    title: text,
    mermaid: text,
    caption: text,
  }),
  z.object({
    type: z.literal('photo'),
    /** Short English search words for one physical thing; the server finds an openly licensed photo (src/lib/photo.ts). */
    query: z.string().min(2).max(60),
    alt: text,
    caption: text,
  }),
  z.object({
    type: z.literal('loan'),
    title: text,
    principal: z.number().positive(),
    ratePct: z.number().min(0).max(40),
    years: z.number().int().min(1).max(40),
    currency: z.string().max(4),
    caption: text,
  }),
]);

export type Block = z.infer<typeof BlockSchema>;
export type BlockOf<T extends Block['type']> = Extract<Block, { type: T }>;

/** What the guide endpoint streams to the browser, one JSON object per line. */
export type GuideEvent =
  | { kind: 'block'; block: Block }
  | { kind: 'error'; message: string }
  | { kind: 'done'; stats?: Record<string, number | undefined> };
