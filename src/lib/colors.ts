// Saved boards store the key, so keep the keys when changing shades or labels
export const COLORS = {
  moss: { label: 'Lime', hex: '#c6e04b' },
  teal: { label: 'Teal', hex: '#35d9cb' },
  terracotta: { label: 'Coral', hex: '#ff7d5c' },
  rose: { label: 'Pink', hex: '#ff9fbe' },
  ocean: { label: 'Sky', hex: '#73c7ff' },
  cobalt: { label: 'Blue', hex: '#6b9bff' },
  forest: { label: 'Mint', hex: '#6fe3a8' },
  slate: { label: 'Gray', hex: '#cdd6dd' },
  orange: { label: 'Orange', hex: '#ffa24d' },
  red: { label: 'Red', hex: '#ff6b74' },
  purple: { label: 'Purple', hex: '#b48cff' },
} as const;

export type ColorKey = keyof typeof COLORS;

/** A preset key, or a color the user picked. */
export type BoardColor = ColorKey | `#${string}`;

export const COLOR_KEYS = Object.keys(COLORS) as ColorKey[];
export const DEFAULT_COLOR: ColorKey = 'moss';

export const isCustom = (color: BoardColor): color is `#${string}` => color.startsWith('#');

export const colorHex = (color: BoardColor): string =>
  isCustom(color) ? color : (COLORS[color] ?? COLORS[DEFAULT_COLOR]).hex;

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

/** Black or white, whichever is easier to read on the color. */
export const textOn = (hex: string) => {
  const light = luminance(hex) + 0.05;
  return light / (luminance('#111111') + 0.05) >= 1.05 / light ? '#111' : '#fff';
};

/** Styles for a block filled with the board color. Pair with the "on-board" class. */
export const boardStyle = (color: BoardColor) => {
  const hex = colorHex(color);
  return { '--board': hex, '--on-board': textOn(hex) };
};

const COLUMN_COLORS: ColorKey[] = ['terracotta', 'ocean', 'rose', 'forest', 'cobalt'];

/** Colors follow the order columns were made in, so they stay put when columns move. */
export const columnHex = (board: BoardColor, columns: { id: string; createdAt: string }[], id: string): string => {
  const palette = COLUMN_COLORS.filter((key) => key !== board);
  const made = [...columns].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
  return colorHex(palette[Math.max(0, made.findIndex((column) => column.id === id)) % palette.length]!);
};
