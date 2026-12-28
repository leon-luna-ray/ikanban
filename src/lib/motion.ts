const TIMING = { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' };

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Applies a change to the board, then slides every card (or column) from its old place to its new one.
 * New items, and the one named in `landed`, pop in where they are instead.
 */
export const glide = (kind: 'card' | 'column', change: () => void, landed?: string) => {
  if (reduced()) return change();

  const items = () => [...document.querySelectorAll<HTMLElement>(`[data-${kind}]`)];
  const idOf = (item: HTMLElement) => item.dataset[kind]!;
  const before = new Map(items().map((item) => [idOf(item), item.getBoundingClientRect()]));
  let running: Animation[] = [];

  // Runs after the new order is on the page and before it is painted
  const observer = new MutationObserver(() => {
    for (const animation of running) animation.cancel();
    running = [];
    const moves = items().map((item) => ({ item, from: before.get(idOf(item)), to: item.getBoundingClientRect() }));
    for (const { item, from, to } of moves) {
      if (!from || idOf(item) === landed) {
        running.push(item.animate([{ opacity: 0, scale: 0.94 }, {}], TIMING));
        continue;
      }
      const x = from.left - to.left;
      const y = from.top - to.top;
      if (!x && !y) continue;
      running.push(item.animate([{ translate: `${x}px ${y}px` }, {}], TIMING));
      // A short card list would clip its sliding cards or flash a scrollbar
      const list = item.parentElement!;
      if (kind === 'card' && list.scrollHeight <= list.clientHeight) {
        running.push(list.animate({ overflow: ['visible', 'visible'] }, TIMING));
      }
    }
  });
  observer.observe(document.querySelector('main')!, { childList: true, subtree: true });
  setTimeout(() => observer.disconnect(), 100);
  change();
};

/** Cross-fades the whole page, for changes that recolor everything. */
export const crossfade = (change: () => void) => {
  if (reduced() || !document.startViewTransition) return change();
  document.startViewTransition(change);
};
