import { describe, expect, it } from 'vitest';
import { COLOR_KEYS, COLORS, colorHex, columnHex, textOn } from '~/lib/colors';
import { dropIndex, positionsFor, sortByPosition } from '~/lib/ordering';

const list = [
  { id: 'a', position: 'a0' },
  { id: 'b', position: 'a1' },
  { id: 'c', position: 'a2' },
];

const orderAfter = (id: string, index: number, items = list) => {
  const positions = positionsFor(id, items, index);
  const all = items.some((item) => item.id === id) ? items : [...items, { id, position: '' }];
  return sortByPosition(all.map((item) => ({ ...item, position: positions.get(item.id) ?? item.position })))
    .map((item) => item.id)
    .join('');
};

describe('positionsFor', () => {
  it('places an item first, in the middle, last and past the end', () => {
    expect(orderAfter('c', 0)).toBe('cab');
    expect(orderAfter('a', 1)).toBe('bac');
    expect(orderAfter('a', 2)).toBe('bca');
    expect(orderAfter('a', 99)).toBe('bca');
    expect(orderAfter('new', 1)).toBe('anewbc');
    expect(orderAfter('new', 0, [])).toBe('new');
  });

  it('only changes the moved item', () => {
    expect([...positionsFor('a', list, 1).keys()]).toEqual(['a']);
  });

  it('makes room between neighbours that share a position', () => {
    const tied = [{ id: 'a', position: 'a0' }, { id: 'b', position: 'a0' }, { id: 'c', position: 'a1' }];
    expect(orderAfter('c', 1, tied)).toBe('acb');
  });
});

describe('dropIndex', () => {
  it('ignores the dragged item when counting', () => {
    expect(dropIndex('a', list, 'c', 'before')).toBe(1);
    expect(dropIndex('a', list, 'c', 'after')).toBe(2);
    expect(dropIndex('c', list, 'a', 'before')).toBe(0);
    expect(dropIndex('new', list, 'b', 'after')).toBe(2);
  });

  it('keeps its place when dropped on itself', () => {
    expect(dropIndex('b', list, 'b', 'after')).toBe(1);
  });
});

describe('board colors', () => {
  it('keeps each column its color when columns move, and never uses the board color', () => {
    const made = ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({ id, createdAt: `2026-01-0${i + 1}` }));
    const colors = made.map(({ id }) => columnHex('ocean', made, id));
    expect(made.map(({ id }) => columnHex('ocean', [...made].reverse(), id))).toEqual(colors);
    expect(colors).not.toContain(COLORS.ocean.hex);
    expect(new Set(colors.slice(0, 4)).size).toBe(4);
  });

  const channel = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  const luminance = (hex: string) =>
    [0.2126, 0.7152, 0.0722].reduce(
      (sum, weight, i) => sum + weight * channel(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255),
      0,
    );

  it.each(COLOR_KEYS)('%s keeps black text readable', (key) => {
    expect((luminance(COLORS[key].hex) + 0.05) / (luminance('#111111') + 0.05)).toBeGreaterThanOrEqual(4.5);
  });

  it('uses a custom color as it is, with text that can be read on it', () => {
    expect(colorHex('#143d59')).toBe('#143d59');
    expect(textOn('#143d59')).toBe('#fff');
    expect(textOn('#ffe0d0')).toBe('#111');
  });
});
