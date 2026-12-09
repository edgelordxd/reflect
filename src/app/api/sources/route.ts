import { isMock } from '@/lib/model';
import { limited, readAnswers } from '@/lib/limit';
import { cleanProfile } from '@/lib/profile';
import { readDevice } from '@/lib/device';
import { MAX_REQUEST } from '@/lib/constants';
import { MOCK_SOURCES } from '@/lib/constants/sources';
import { cleanSources } from '@/lib/sources';
import { searchFacts } from '@/lib/search';
import { MAX_TITLE, SOURCES_PER_HOUR, SOURCES_TIMEOUT_MS } from './constants';

export const maxDuration = 30;

/** POST { request, title, answers, profile, device } -> { sources }: real pages from a web search for a finished guide with a
 *  key number. Specialist guides get theirs before writing, from the guide route itself. [] when none. */
export async function POST(httpRequest: Request) {
  const body = await httpRequest.json().catch(() => null);
  const request = typeof body?.request === 'string' ? body.request.trim().slice(0, MAX_REQUEST) : '';
  const title = typeof body?.title === 'string' ? body.title.trim().slice(0, MAX_TITLE) : '';
  if (!request) return Response.json({ sources: [] }, { status: 400 });
  if (limited(httpRequest, SOURCES_PER_HOUR)) return Response.json({ sources: [] }, { status: 429 });

  if (isMock()) return Response.json({ sources: cleanSources(MOCK_SOURCES) });

  const { sources } = await searchFacts({
    request,
    title,
    answers: readAnswers(body?.answers),
    profile: cleanProfile(body?.profile),
    device: readDevice(body?.device, httpRequest.headers),
    signal: AbortSignal.any([httpRequest.signal, AbortSignal.timeout(SOURCES_TIMEOUT_MS)]),
  });
  return Response.json({ sources });
}
