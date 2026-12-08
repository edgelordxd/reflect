'use client';
import { useLogic } from './useLogic';

/** Thin reading progress line at the very top: on a phone it tells how much of a long guide is left. */
export function ReadProgress() {
  const { bar } = useLogic();

  return (
    <div className="readbar m-bar" ref={bar} aria-hidden="true">
      <i />
    </div>
  );
}
