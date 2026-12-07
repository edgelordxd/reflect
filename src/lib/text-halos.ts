/**
 * Sizes each .rb halo to the text itself, not to its block: a wrapped heading's box is as wide as the column, but
 * the halo should end where the longest line ends. Writes --rb-w (px) on each .rb; app.css uses it for the halo width.
 * Re-measures when the DOM or the viewport changes. Returns a cleanup function.
 */
export function watchTextHalos(): () => void {
  let raf = 0;
  const measure = () => {
    for (const el of document.querySelectorAll<HTMLElement>('.rb')) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
      if (!rects.length) continue;
      const left = Math.min(...rects.map((r) => r.left));
      const right = Math.max(...rects.map((r) => r.right));
      const box = el.getBoundingClientRect();
      el.style.setProperty('--rb-x', `${Math.round(left - box.left)}px`);
      el.style.setProperty('--rb-w', `${Math.ceil(right - left)}px`);
    }
  };
  const schedule = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(measure);
  };
  const mo = new MutationObserver(schedule);
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', schedule);
  document.fonts?.ready.then(schedule).catch((err: unknown) => console.error('[halos] fonts wait failed', err));
  schedule();
  return () => {
    cancelAnimationFrame(raf);
    mo.disconnect();
    removeEventListener('resize', schedule);
  };
}
