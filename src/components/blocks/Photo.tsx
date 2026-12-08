'use client';
import { useEffect, useState } from 'react';
import type { BlockOf } from '@/lib/schema';
import { loadPhoto } from '@/lib/client';
import { useT } from '@/lib/i18n';
import type { Photo as Found } from '@/types/guide';

/** A real photo found by the model's query. Nothing is drawn until it has loaded; if none is found it never appears,
 *  because the text around it never depends on it. */
export function Photo({ b }: { b: BlockOf<'photo'> }) {
  const tr = useT();
  const [photo, setPhoto] = useState<Found | null>(null);

  useEffect(() => {
    let alive = true;
    void loadPhoto(b.query).then((p) => alive && setPhoto(p));
    return () => {
      alive = false;
    };
  }, [b.query]);

  if (!photo) return null;
  return (
    <figure className="panel vis photo m-fade">
      {/* eslint-disable-next-line @next/next/no-img-element -- remote files from open libraries, already sized */}
      <img
        src={photo.src}
        alt={b.alt}
        width={photo.width}
        height={photo.height}
        referrerPolicy="no-referrer"
        decoding="async"
      />
      <figcaption className="vis-cap">{b.caption}</figcaption>
      <a className="photo-credit" href={photo.link} target="_blank" rel="noopener noreferrer">
        {tr.photo}: {[photo.credit, photo.license].filter(Boolean).join(' · ')}
      </a>
    </figure>
  );
}
