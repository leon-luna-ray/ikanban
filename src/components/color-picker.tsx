import { component$, type Signal } from '@qwik.dev/core';
import { COLOR_KEYS, COLORS, type ColorKey } from '~/lib/colors';

export const ColorPicker = component$<{ value: Signal<ColorKey> }>(({ value }) => (
  <fieldset>
    <legend class="mb-2 font-bold">Color</legend>
    <div class="grid grid-cols-4 gap-3">
      {COLOR_KEYS.map((key) => (
        <label
          key={key}
          class="on-color flex h-14 cursor-pointer items-end border-3 border-ink p-1.5 text-sm font-bold has-checked:-translate-0.5 has-checked:shadow-hard has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-text"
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
          {value.value === key && (
            <svg viewBox="0 0 16 16" class="mb-0.5 size-4 fill-none stroke-ink stroke-3" aria-hidden="true">
              <path d="m2 8 4 4 8-9" />
            </svg>
          )}
        </label>
      ))}
    </div>
  </fieldset>
));
