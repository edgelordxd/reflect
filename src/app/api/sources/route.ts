import { generateText } from 'ai';
import { isMock, sourcesModel } from '@/lib/model';
import { SOURCES_MAX_TOKENS } from '@/lib/constants/model';
import { limited, readAnswers } from '@/lib/limit';
import { cleanProfile, profilePrompt } from '@/lib/profile';
import { LOG_PREVIEW, MAX_REQUEST } from '@/lib/constants';
import { cleanSources } from '@/lib/sources';
import { SOURCES_PROMPT } from '@/lib/prompts';
import { MAX_TITLE, MOCK_SOURCES, SOURCES_PER_HOUR, SOURCES_TIMEOUT_MS } from './constants';

export const maxDuration = 30;

/** POST { request, title } -> { sources }: real pages from a web search, picked for the guide; [] when none. */
export async function POST(httpRequest: Request) {
  const body = await httpRequest.json().catch(() => null);
  const request = typeof body?.request === 'string' ? body.request.trim().slice(0, MAX_REQUEST) : '';
  const title = typeof body?.title === 'string' ? body.title.trim().slice(0, MAX_TITLE) : '';
  if (!request) return Response.json({ sources: [] }, { status: 400 });
  if (limited(httpRequest, SOURCES_PER_HOUR)) return Response.json({ sources: [] }, { status: 429 });

  const answers = readAnswers(body?.answers)
    .filter((item) => item.answer.trim())
    .map((item) => `- ${item.question} → ${item.answer}`);
  const context = `${answers.length ? `\nTheir answers:\n${answers.join('\n')}` : ''}${profilePrompt(cleanProfile(body?.profile))}`;

  if (isMock()) return Response.json({ sources: cleanSources(MOCK_SOURCES) });

  const model = sourcesModel();
  if (!model) return Response.json({ sources: [] });

  const started = Date.now();
  try {
    const result = await generateText({
      model,
      system: SOURCES_PROMPT,
      prompt: `Request: ${JSON.stringify(request)}${title ? `\nGuide: ${JSON.stringify(title)}` : ''}${context}`,
      abortSignal: AbortSignal.any([httpRequest.signal, AbortSignal.timeout(SOURCES_TIMEOUT_MS)]),
      maxRetries: 0,
      maxOutputTokens: SOURCES_MAX_TOKENS,
    });

    // Only the pages the search returned: the model's own text is ignored, so it cannot invent a link.
    const found = result.sources.flatMap((source) =>
      source.sourceType === 'url' ? [{ url: source.url, title: source.title }] : [],
    );
    const sources = cleanSources(found);
    console.info('[sources]', { found: found.length, kept: sources.length, ms: Date.now() - started });
    return Response.json({ sources });
  } catch (error) {
    console.warn('[sources] none, search failed', String(error).slice(0, LOG_PREVIEW));
    return Response.json({ sources: [] });
  }
}
