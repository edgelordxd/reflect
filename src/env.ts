import * as z from 'zod';

/**
 * Server-only environment, validated once (next.config.ts imports this file, so a bad value fails the build).
 * Only route handlers and src/lib/model.ts read it; nothing here reaches the browser.
 * To add a variable: add it here and to .env.example.
 */
const schema = z.object({
  /** The Anthropic key. Without it the app runs in mock mode (fixtures), so a fresh clone works with no setup. */
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
  /** OpenRouter key: used when there is no Anthropic key (same Claude models, billed through OpenRouter). */
  OPENROUTER_API_KEY: z.string().min(1).optional(),
  /** MOCK=1 forces fixtures even when a key is set (UI work, demos without spending tokens). */
  MOCK: z.enum(['0', '1']).default('0'),
  /** RATE_LIMIT=off turns off the per-IP limit, for a local eval run (`npm run eval`). Never set it on Vercel. */
  RATE_LIMIT: z.enum(['on', 'off']).default('on'),
  QUESTION_MODEL: z.string().min(1).default('claude-sonnet-5-5'),
  GUIDE_MODEL: z.string().min(1).default('claude-sonnet-5-5'),
  OPENROUTER_QUESTION_MODEL: z.string().min(1).default('anthropic/claude-sonnet-5.5'),
  OPENROUTER_GUIDE_MODEL: z.string().min(1).default('anthropic/claude-sonnet-5.5'),
});

/** Treats `KEY=` (empty string) in .env files as "not set", so defaults apply. */
const values = Object.fromEntries(Object.entries(process.env).map(([k, v]) => [k, v === '' ? undefined : v]));

const parsed = schema.safeParse(values);
if (!parsed.success) throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);

export const env = parsed.data;
