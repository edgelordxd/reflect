'use client';
import type { PhotoProps } from './types';
import { useLogic } from './useLogic';

/** A real photo found by the model's query. Nothing is drawn until it has loaded; if none is found it never appears,
 *  because the text around it never depends on it. */
export function Photo({ block }: PhotoProps) {
  const { strings, photo } = useLogic(block.query);

  if (!photo) return null;

  const credit = [photo.credit, photo.license].filter(Boolean).join(' · ');

  return (
    <figure className="panel vis photo m-fade">
      {/* eslint-disable-next-line @next/next/no-img-element -- remote files from open libraries, already sized */}
      <img
        src={photo.src}
        alt={block.alt}
        width={photo.width}
        height={photo.height}
        referrerPolicy="no-referrer"
        decoding="async"
      />
      <figcaption className="vis-cap">{block.caption}</figcaption>
      <a className="photo-credit" href={photo.link} target="_blank" rel="noopener noreferrer">
        {strings.photo}: {credit}
      </a>
    </figure>
  );
}
