import { z } from 'zod';
import {
  RISKS,
  INTENTS,
  SCOPES,
  ROADMAP_MAX_STAGES,
  ROADMAP_MIN_STAGES,
  QUIZ_MAX_QUESTIONS,
  STAT_MAX_ROWS,
} from './constants/schema';

/* ---------- Clarifying questions ---------- */

export type Risk = (typeof RISKS)[number];
export type Intent = (typeof INTENTS)[number];
export type Scope = (typeof SCOPES)[number];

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
  /* One guide or a roadmap of stages; the app picks the guide's shape from it (src/lib/roadmap.ts). */
  scope: z
    .enum(SCOPES)
    .describe(
      'project: a skill or result built over weeks in stages that depend on each other, usually a hands-on craft with materials to choose (sew shirts, build a bookshelf, learn guitar, renovate a bathroom). single: one task or one topic for one sitting (sew on a button, change a tyre, understand a mortgage)',
    ),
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
export const FollowUpsSchema = QuestionsSchema.omit({ risk: true, intent: true, scope: true }).extend({
  count: z.number().int().min(1).max(3).describe('how many follow-up questions you will ask (decide first)'),
  questions: z
    .array(QuestionSchema)
    .min(1)
    .max(3)
    .describe('1 if little is left open, 3 if the topic is complex and much is still open'),
});

export type Question = z.infer<typeof QuestionSchema>;
/** count is the model's plan, known before the questions arrive; fixtures and fallbacks may leave it out.
    risk, intent and scope are only in the first round; missing ones count as 'depends', 'learn' and 'single'
    (src/lib/route.ts). */
export type Questions = Omit<z.infer<typeof QuestionsSchema>, 'count' | 'risk' | 'intent' | 'scope'> & {
  count?: number;
  risk?: Risk;
  intent?: Intent;
  scope?: Scope;
};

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
      .transform((items) => items.filter(Boolean).slice(0, 4)),
    minutes: z
      .number()
      .catch(5)
      .transform((minutes) => Math.min(120, Math.max(1, Math.round(minutes)))),
    sections: z
      .array(z.string())
      .catch([])
      .transform((sections) => sections.slice(0, 8)),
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
          // 0 = no time given (the page hides it); rejecting it dropped a whole steps block in an eval run
          minutes: z.number().min(0).optional(),
          warning: z.string().optional(),
        }),
      )
      .min(1)
      .max(14),
  }),
  z.object({
    type: z.literal('table'),
    title: text,
    columns: z.array(z.string()).min(2).max(5), // a comparison table may leave the corner cell empty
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
  /* A project's map (roadmap mode): its stages in order; each one opens its own detailed guide on request.
     More than 10 stages are cut rather than the whole block dropped. */
  z.object({
    type: z.literal('roadmap'),
    title: text,
    items: z
      .array(
        z.object({
          title: text,
          /** What they can do once this stage is done. */
          goal: text,
          /** Rough time, in words: "2 evenings", "1 week". */
          time: z.string().catch(''),
          /** What to buy or prepare for this stage, if anything. */
          need: z.string().optional(),
          /** Short English search words for the stage's key physical thing; the card shows its photo if found. */
          photo: z.string().min(2).max(60).optional().catch(undefined),
        }),
      )
      .min(ROADMAP_MIN_STAGES)
      .transform((items) => items.slice(0, ROADMAP_MAX_STAGES)),
  }),
  /* A key number to remember (money, a limit, a rate): big value, caption, breakdown rows, footnote. */
  z.object({
    type: z.literal('stat'),
    title: text,
    value: text,
    caption: z.string().catch(''),
    rows: z
      .array(z.object({ label: text, value: text }))
      .catch([])
      .transform((rows) => rows.slice(0, STAT_MAX_ROWS)),
    note: z.string().optional(),
  }),
  /* "Check yourself": optional multiple-choice questions with the answer shown at once. A question whose answer
     index points past its options is dropped, not the whole block. */
  z.object({
    type: z.literal('quiz'),
    title: text,
    items: z
      .array(
        z.object({
          question: text,
          options: z.array(text).min(2).max(4),
          /** Index of the right option, from 0. */
          answer: z.number().int().min(0),
          why: text,
        }),
      )
      .transform((items) => items.filter((item) => item.answer < item.options.length).slice(0, QUIZ_MAX_QUESTIONS))
      .refine((items) => items.length > 0, 'no valid question'),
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
