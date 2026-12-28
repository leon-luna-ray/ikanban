// Saved boards store the key, so keep the keys when changing shades or labels
export const COLORS = {
  teal: { label: 'Teal', hex: '#35d9cb' },
  terracotta: { label: 'Coral', hex: '#ff7d5c' },
  rose: { label: 'Pink', hex: '#ff9fbe' },
  ocean: { label: 'Sky', hex: '#73c7ff' },
  cobalt: { label: 'Blue', hex: '#6b9bff' },
  forest: { label: 'Mint', hex: '#6fe3a8' },
  moss: { label: 'Lime', hex: '#c6e04b' },
  slate: { label: 'Gray', hex: '#cdd6dd' },
} as const;

export type ColorKey = keyof typeof COLORS;

export const COLOR_KEYS = Object.keys(COLORS) as ColorKey[];
export const DEFAULT_COLOR: ColorKey = 'teal';

export const colorHex = (key: ColorKey): string => (COLORS[key] ?? COLORS[DEFAULT_COLOR]).hex;

const COLUMN_COLORS: ColorKey[] = ['terracotta', 'ocean', 'rose', 'forest', 'cobalt'];

/** Colors follow the order columns were made in, so they stay put when columns move. */
export const columnHex = (board: ColorKey, columns: { id: string; createdAt: string }[], id: string): string => {
  const palette = COLUMN_COLORS.filter((key) => key !== board);
  const made = [...columns].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
  return colorHex(palette[Math.max(0, made.findIndex((column) => column.id === id)) % palette.length]!);
};
