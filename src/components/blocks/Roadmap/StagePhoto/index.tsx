'use client';
import { useLogic } from '../../Photo/useLogic';
import type { StagePhotoProps } from './types';

/** A small photo of the stage's key object beside its title; nothing at all until one is found. */
export function StagePhoto({ query, alt }: StagePhotoProps) {
  const { photo } = useLogic(query);
  if (!photo) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote files from open libraries
    <img
      className="road-photo m-fade"
      src={photo.src}
      alt={alt}
      title={[photo.credit, photo.license].filter(Boolean).join(' · ')}
      referrerPolicy="no-referrer"
      decoding="async"
    />
  );
}
