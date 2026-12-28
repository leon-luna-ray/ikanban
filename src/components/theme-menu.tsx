import { component$, useSignal, useVisibleTask$ } from '@qwik.dev/core';
import { crossfade } from '~/lib/motion';
import { currentTheme, setTheme, type Theme } from '~/lib/theme';

const OPTIONS: { value: Theme; label: string; icon: string }[] = [
  {
    value: 'light',
    label: 'Light',
    icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  },
  { value: 'dark', label: 'Dark', icon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z' },
  { value: 'system', label: 'System', icon: 'M3 4h18v12H3zM8 20h8M12 16v4' },
];

const Icon = component$<{ path: string }>(({ path }) => (
  <svg viewBox="0 0 24 24" class="size-6 fill-none stroke-current stroke-2" stroke-linejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
));

export const ThemeMenu = component$(() => {
  const theme = useSignal<Theme>('system');
  const selected = OPTIONS.find(({ value }) => value === theme.value)!;

  useVisibleTask$(
    () => {
      theme.value = currentTheme();
    },
    { strategy: 'document-ready' },
  );

  return (
    <>
      <button
        type="button"
        popovertarget="theme-menu"
        aria-label={`Theme: ${selected.label}`}
        class="grid w-14 shrink-0 place-items-center border-l-3 border-ink hover:bg-current/10 focus-visible:-outline-offset-6 sm:ml-auto sm:w-16"
      >
        <Icon path={selected.icon} />
      </button>
      <div
        id="theme-menu"
        popover="auto"
        role="group"
        aria-label="Theme"
        class="surface fixed top-17 right-2 left-auto m-0 w-44 border-3 border-ink p-1 shadow-hard"
      >
        {OPTIONS.map(({ value, label, icon }) => (
          <button
            key={value}
            type="button"
            popovertarget="theme-menu"
            popovertargetaction="hide"
            aria-pressed={theme.value === value}
            class={['menu-item flex items-center gap-3', theme.value === value && 'bg-brand on-color font-bold']}
            onClick$={() => {
              crossfade(() => setTheme(value));
              theme.value = value;
            }}
          >
            <Icon path={icon} />
            {label}
          </button>
        ))}
      </div>
    </>
  );
});
