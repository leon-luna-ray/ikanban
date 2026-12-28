export type Theme = 'light' | 'dark' | 'system';

const KEY = 'theme';

/** Runs in the head, before anything is painted, so a saved theme never flashes. */
export const THEME_SCRIPT = `try{const t=localStorage.getItem('${KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}`;

export const currentTheme = (): Theme => (document.documentElement.dataset.theme as Theme | undefined) ?? 'system';

export const setTheme = (theme: Theme) => {
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
  try {
    if (theme === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // Storage is blocked, so the choice lasts until the page closes
  }
};
