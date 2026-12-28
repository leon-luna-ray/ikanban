import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';

interface Positioned {
  id: string;
  position: string;
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export const sortByPosition = <T extends Positioned>(items: T[]): T[] =>
  [...items].sort((a, b) => compare(a.position, b.position) || compare(a.id, b.id));

/**
 * New positions, by id, that put `id` at `index` among its siblings.
 * Normally only the moved item changes. If two neighbours share a position there is
 * no room between them, so the whole list gets new ones.
 */
export const positionsFor = (id: string, siblings: Positioned[], index: number): Map<string, string> => {
  const others = sortByPosition(siblings.filter((item) => item.id !== id));
  const at = Math.max(0, Math.min(index, others.length));
  const before = others[at - 1]?.position ?? null;
  const after = others[at]?.position ?? null;

  if (before !== null && before === after) {
    const ids = others.map((item) => item.id);
    ids.splice(at, 0, id);
    const keys = generateNKeysBetween(null, null, ids.length);
    return new Map(ids.map((itemId, i) => [itemId, keys[i]!]));
  }
  return new Map([[id, generateKeyBetween(before, after)]]);
};

/** Where an item lands when dropped on one side of `targetId`. */
export const dropIndex = (id: string, sorted: { id: string }[], targetId: string, side: 'before' | 'after'): number => {
  const others = sorted.filter((item) => item.id !== id);
  const at = others.findIndex((item) => item.id === targetId);
  if (at === -1) return sorted.findIndex((item) => item.id === id);
  return side === 'after' ? at + 1 : at;
};
