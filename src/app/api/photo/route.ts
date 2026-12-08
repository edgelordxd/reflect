import { findPhoto } from '@/lib/photo';
import { limited } from '@/lib/limit';
import { DAY_SECONDS, FOUND_MAX_AGE, MAX_QUERY, MIN_QUERY, MISS_MAX_AGE, PHOTOS_PER_HOUR } from './constants';

/** GET /api/photo?q=lug+wrench -> { photo } or { photo: null }. Answers are cached by the CDN, so a saved guide
 *  reopened later, or the same object in another guide, costs no new search. */
export async function GET(httpRequest: Request) {
  const query = (new URL(httpRequest.url).searchParams.get('q') ?? '').trim().slice(0, MAX_QUERY);
  if (query.length < MIN_QUERY) return Response.json({ photo: null }, { status: 400 });
  if (limited(httpRequest, PHOTOS_PER_HOUR)) return Response.json({ photo: null }, { status: 429 });
  const started = Date.now();
  const photo = await findPhoto(query);
  console.log('[photo]', JSON.stringify(query), photo ? 'found' : 'none', `${Date.now() - started}ms`);
  const maxAge = photo ? FOUND_MAX_AGE : MISS_MAX_AGE;
  return Response.json(
    { photo },
    { headers: { 'Cache-Control': `public, s-maxage=${maxAge}, stale-while-revalidate=${DAY_SECONDS}` } },
  );
}
