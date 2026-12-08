/**
 * Sizes each .rb halo to the text itself, not to its block: a wrapped heading's box is as wide as the column, but
 * the halo should end where the longest line ends. Writes --rb-x/--rb-w/--rb-y/--rb-h (px) on each .rb; app.css sizes
 * the halo from them. Re-measures when the DOM or the viewport changes. Returns a cleanup function.
 */
export function watchTextHalos(): () => void {
  let animationFrameId = 0;

  const measure = () => {
    for (const element of document.querySelectorAll<HTMLElement>('.rb, .rb-kids > *')) {
      // The boxes of the text's lines, not of the element.
      const range = document.createRange();
      range.selectNodeContents(element);
      const lineBoxes = Array.from(range.getClientRects()).filter((box) => box.width > 0);
      if (!lineBoxes.length) continue;

      const left = Math.min(...lineBoxes.map((box) => box.left));
      const right = Math.max(...lineBoxes.map((box) => box.right));
      const top = Math.min(...lineBoxes.map((box) => box.top));
      const bottom = Math.max(...lineBoxes.map((box) => box.bottom));
      const elementBox = element.getBoundingClientRect();

      element.style.setProperty('--rb-x', `${Math.round(left - elementBox.left)}px`);
      element.style.setProperty('--rb-w', `${Math.ceil(right - left)}px`);
      element.style.setProperty('--rb-y', `${Math.round(top - elementBox.top)}px`);
      element.style.setProperty('--rb-h', `${Math.ceil(bottom - top)}px`);
    }
  };

  // At most one measurement per frame, however many changes arrive.
  const scheduleMeasure = () => {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(measure);
  };

  const domObserver = new MutationObserver(scheduleMeasure);
  domObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', scheduleMeasure);
  document.fonts?.ready
    .then(scheduleMeasure)
    .catch((error: unknown) => console.error('[halos] fonts wait failed', error));
  scheduleMeasure();

  return () => {
    cancelAnimationFrame(animationFrameId);
    domObserver.disconnect();
    removeEventListener('resize', scheduleMeasure);
  };
}
