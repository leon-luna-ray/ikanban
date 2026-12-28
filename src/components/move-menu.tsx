import { component$, Slot, sync$ } from '@qwik.dev/core';
import { menuButtonId } from '~/lib/focus';

/** The "⋯" button and its popover. Any button inside the popover closes it. */
export const MoveMenu = component$<{ id: string; label: string }>(({ id, label }) => (
  <>
    <button
      type="button"
      id={menuButtonId(id)}
      popovertarget={`menu-${id}`}
      aria-label={label}
      class="grid size-9 shrink-0 place-items-center hover:bg-current/15 focus-visible:-outline-offset-2"
    >
      <svg viewBox="0 0 16 16" class="size-5 fill-current" aria-hidden="true">
        <circle cx="3" cy="8" r="1.5" />
        <circle cx="8" cy="8" r="1.5" />
        <circle cx="13" cy="8" r="1.5" />
      </svg>
    </button>
    <div
      id={`menu-${id}`}
      popover="auto"
      role="group"
      aria-label={label}
      onBeforeToggle$={sync$((event: ToggleEvent, menu: HTMLElement) => {
        if (event.newState !== 'open') return;
        const button = document.querySelector(`[popovertarget="${menu.id}"]`)!.getBoundingClientRect();
        const width = 208;
        const left = Math.min(Math.max(8, button.right - width), innerWidth - width - 8);
        const below = button.bottom < innerHeight * 0.6;
        const space = below ? innerHeight - button.bottom : button.top;
        menu.style.cssText = `width:${width}px;left:${left}px;right:auto;max-height:${space - 16}px;${
          below ? `top:${button.bottom + 4}px;bottom:auto` : `top:auto;bottom:${innerHeight - button.top + 4}px`
        }`;
      })}
      onClick$={sync$((event: MouseEvent, menu: HTMLElement) => {
        if ((event.target as HTMLElement).closest('button')) menu.hidePopover();
      })}
      class="surface fixed m-0 overflow-y-auto border-3 border-ink p-1 shadow-hard"
    >
      <Slot />
    </div>
  </>
));
