import { $, component$, type QRL, type Signal, useSignal, useVisibleTask$ } from '@qwik.dev/core';
import type { BoardInput } from '~/data/repository';
import { type BoardColor, DEFAULT_COLOR } from '~/lib/colors';
import { ColorPicker } from './color-picker';

interface BoardDialogProps {
  /** Unique on the page, since a page can hold two of these. */
  id: string;
  open: Signal<boolean>;
  title: string;
  submitLabel: string;
  initial?: BoardInput;
  onSave$: QRL<(input: BoardInput) => unknown>;
  onDelete$?: QRL<() => unknown>;
}

export const BoardDialog = component$<BoardDialogProps>((props) => {
  const dialog = useSignal<HTMLDialogElement>();
  const name = useSignal('');
  const color = useSignal<BoardColor>(DEFAULT_COLOR);
  const error = useSignal('');

  // A closed dialog is never "visible", so the default strategy would not run this
  useVisibleTask$(
    ({ track }) => {
      const open = track(() => props.open.value);
      if (open && !dialog.value?.open) {
        name.value = props.initial?.name ?? '';
        color.value = props.initial?.color ?? DEFAULT_COLOR;
        error.value = '';
        dialog.value?.showModal();
      } else if (!open) {
        dialog.value?.close();
      }
    },
    { strategy: 'document-ready' },
  );

  const submit = $(async () => {
    const trimmed = name.value.trim();
    if (!trimmed) {
      error.value = 'Give your board a name.';
      return;
    }
    try {
      await props.onSave$({ name: trimmed, color: color.value });
      props.open.value = false;
    } catch (cause) {
      console.error(cause);
      error.value = 'The board could not be saved in this browser. Please try again.';
    }
  });

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${props.id}-title`}
      onClose$={() => (props.open.value = false)}
      class="surface m-auto w-[min(30rem,calc(100vw-2.5rem))] border-4 border-ink p-5 shadow-hard-lg backdrop:bg-ink/60 sm:p-6"
    >
      <form preventdefault:submit onSubmit$={submit} noValidate class="grid gap-5">
        <h2 id={`${props.id}-title`} class="font-display text-3xl">
          {props.title}
        </h2>
        <div>
          <label for={`${props.id}-name`} class="mb-2 block font-bold">
            Name
          </label>
          <input
            id={`${props.id}-name`}
            class="field"
            autoFocus
            autoComplete="off"
            maxLength={80}
            bind:value={name}
            onInput$={() => (error.value = '')}
            aria-invalid={error.value ? 'true' : undefined}
            aria-describedby={`${props.id}-error`}
          />
          <p id={`${props.id}-error`} role="alert" class="mt-2 font-medium text-danger empty:hidden">
            {error.value}
          </p>
        </div>
        <ColorPicker value={color} />
        <div class="flex flex-wrap items-center gap-2">
          {props.onDelete$ && (
            <button type="button" class="btn btn-quiet -ml-4 text-danger" onClick$={() => props.onDelete$?.()}>
              Delete board
            </button>
          )}
          <button type="button" class="btn btn-quiet ml-auto" onClick$={() => (props.open.value = false)}>
            Cancel
          </button>
          <button type="submit" class="btn btn-ink">
            {props.submitLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
});
