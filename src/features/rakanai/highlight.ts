let activeHighlightTimer: number | null = null;
let activeElement: HTMLElement | null = null;

function clearCurrentHighlight(): void {
  if (activeHighlightTimer !== null) {
    window.clearTimeout(activeHighlightTimer);
    activeHighlightTimer = null;
  }
  if (activeElement) {
    activeElement.classList.remove('rakanai-help-highlight');
    activeElement = null;
  }
}

/**
 * Scrolls to an element matching `[data-help-id="<helpId>"]` and highlights it
 * with a pulsing primary green ring for ~2.5s (fades cleanly under reduced motion).
 */
export function highlightHelpTarget(helpId: string, durationMs = 2600): boolean {
  clearCurrentHighlight();

  const selector = `[data-help-id="${CSS.escape(helpId)}"]`;
  const target = document.querySelector<HTMLElement>(selector);
  if (!target) {
    return false;
  }

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  target.scrollIntoView({
    behavior: prefersReduced ? 'auto' : 'smooth',
    block: 'center',
    inline: 'nearest',
  });

  // Trigger highlight slightly after scroll begins so the user sees it arrive
  requestAnimationFrame(() => {
    target.classList.add('rakanai-help-highlight');
    activeElement = target;
  });

  activeHighlightTimer = window.setTimeout(() => {
    clearCurrentHighlight();
  }, durationMs);

  return true;
}
