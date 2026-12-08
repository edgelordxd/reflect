import { findPhoto } from '@/lib/photo';
import { limited } from '@/lib/limit';

/** GET /api/photo?q=lug+wrench -> { photo } or { photo: null }. Answers are cached by the CDN, so a saved guide
 *  reopened later, or the same object in another guide, costs no new search. */
export async function GET(httpRequest: Request) {
  const query = (new URL(httpRequest.url).searchParams.get('q') ?? '').trim().slice(0, 60);
  if (query.length < 2) return Response.json({ photo: null }, { status: 400 });
  if (limited(httpRequest, 120)) return Response.json({ photo: null }, { status: 429 });
  const started = Date.now();
  const photo = await findPhoto(query);
  console.log('[photo]', JSON.stringify(query), photo ? 'found' : 'none', `${Date.now() - started}ms`);
  // A miss is cached for a day only: the sources grow.
  const maxAge = photo ? 7 * 86400 : 86400;
  return Response.json(
    { photo },
    { headers: { 'Cache-Control': `public, s-maxage=${maxAge}, stale-while-revalidate=86400` } },
  );
}
