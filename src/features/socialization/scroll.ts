export function reach(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (el instanceof HTMLDetailsElement) el.open = true;
  const target =
    el instanceof HTMLDetailsElement ? el.querySelector("summary")! : el;
  target.focus({ preventScroll: true });
  el.scrollIntoView({ block: "start", behavior: "instant" });
}

// Keep the tapped choice in view. Only scroll as far as the new feedback requires.
export function showResult(group: Element | null) {
  requestAnimationFrame(() => {
    if (!group?.isConnected) return;
    const { top, bottom } = group.getBoundingClientRect();
    const available = window.visualViewport?.height ?? window.innerHeight;
    const delta = Math.min(bottom + 18 - available, top - 92);
    if (delta > 0) window.scrollBy({ top: delta, behavior: "instant" });
  });
}
