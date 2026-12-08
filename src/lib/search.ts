/* Server only: one web search for the facts behind a guide on laws, taxes, money or health. The guide route runs it
   before writing (the found facts go into the prompt), and /api/sources runs it after, for guides with a key number. */
import { generateText } from 'ai';
import { sourcesModel } from './model';
import { SOURCES_MAX_TOKENS } from './constants/model';
import { LOG_PREVIEW } from './constants';
import { MAX_FACTS } from './constants/sources';
import { cleanSources } from './sources';
import { profilePrompt } from './profile';
import { SOURCES_PROMPT } from './prompts';
import type { Answer, Source } from '@/types/guide';
import type { Profile } from '@/types/profile';

type Search = { request: string; title?: string; answers: Answer[]; profile: Profile; signal: AbortSignal };

/** Pages the search really returned (never links the model writes) and the facts it read on them; empty on failure. */
export async function searchFacts({ request, title, answers, profile, signal }: Search) {
  const empty = { sources: [] as Source[], facts: '' };
  const model = sourcesModel();
  if (!model) return empty;

  const lines = answers.filter((item) => item.answer.trim()).map((item) => `- ${item.question} → ${item.answer}`);
  const today = new Date().toISOString().slice(0, 10);
  const prompt = `Today: ${today}\nRequest: ${JSON.stringify(request)}${title ? `\nGuide: ${JSON.stringify(title)}` : ''}${
    lines.length ? `\nTheir answers:\n${lines.join('\n')}` : ''
  }${profilePrompt(profile)}`;

  const started = Date.now();
  try {
    const result = await generateText({
      model,
      system: SOURCES_PROMPT,
      prompt,
      abortSignal: signal,
      maxRetries: 0,
      maxOutputTokens: SOURCES_MAX_TOKENS,
    });

    const found = result.sources.flatMap((source) =>
      source.sourceType === 'url' ? [{ url: source.url, title: source.title }] : [],
    );
    const sources = cleanSources(found);
    // No pages, no facts: text without a search behind it is the model's memory, which is what this avoids.
    const facts = sources.length ? result.text.trim().slice(0, MAX_FACTS) : '';
    console.info('[search]', {
      found: found.length,
      kept: sources.length,
      facts: facts.length,
      ms: Date.now() - started,
    });
    return { sources, facts };
  } catch (error) {
    console.warn('[search] none, search failed', String(error).slice(0, LOG_PREVIEW));
    return empty;
  }
}
