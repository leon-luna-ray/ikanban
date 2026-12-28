import { component$, type Signal, useSignal } from '@qwik.dev/core';
import { type BoardColor, boardStyle, COLOR_KEYS, COLORS, colorHex, isCustom } from '~/lib/colors';

const SWATCH =
  'relative flex h-14 cursor-pointer items-end border-3 p-1.5 text-sm font-bold transition-[translate,box-shadow] duration-100 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-text';
const CHOSEN = '-translate-0.5 shadow-hard';

const Check = component$(() => (
  <svg viewBox="0 0 16 16" class="mb-0.5 size-4 fill-none stroke-current stroke-3" aria-hidden="true">
    <path d="m2 8 4 4 8-9" />
  </svg>
));

export const ColorPicker = component$<{ value: Signal<BoardColor> }>(({ value }) => {
  const custom = isCustom(value.value);
  // Kept while a preset is chosen, so going back to the custom color doesn't lose it
  const picked = useSignal<`#${string}`>();

  return (
    <fieldset>
      <legend class="mb-2 font-bold">Color</legend>
      <div class="grid grid-cols-4 gap-3">
        {COLOR_KEYS.map((key) => (
          <label
            key={key}
            class={[SWATCH, 'on-color border-ink', value.value === key && CHOSEN]}
            style={{ backgroundColor: COLORS[key].hex }}
          >
            <input
              type="radio"
              name="color"
              value={key}
              checked={value.value === key}
              onChange$={() => (value.value = key)}
              class="sr-only"
            />
            <span class="flex-1">{COLORS[key].label}</span>
            {value.value === key && <Check />}
          </label>
        ))}
        <label
          key="custom"
          class={[SWATCH, custom ? `on-board border-ink ${CHOSEN}` : 'surface border-dashed border-edge']}
          style={boardStyle(value.value)}
        >
          <input
            type="color"
            value={custom ? value.value : (picked.value ?? colorHex(value.value))}
            aria-label={custom ? 'Custom color, selected' : 'Custom color'}
            // Opening the picker selects the color it starts on
            onClick$={(_, input) => (value.value = picked.value = input.value as `#${string}`)}
            onInput$={(_, input) => (value.value = picked.value = input.value as `#${string}`)}
            class="absolute inset-0 size-full cursor-pointer opacity-0"
          />
          <span class="flex-1">Custom</span>
          {custom && <Check />}
        </label>
      </div>
    </fieldset>
  );
});
