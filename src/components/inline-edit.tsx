import { $, component$, type QRL, sync$, useSignal, useVisibleTask$ } from '@qwik.dev/core';
import { focusSoon } from '~/lib/focus';

interface InlineEditProps {
  value: string;
  label: string;
  multiline?: boolean;
  maxLength: number;
  /** Element to focus after Enter or Escape. */
  returnFocusTo: string;
  onSave$: QRL<(value: string) => unknown>;
  onClose$: QRL<() => unknown>;
}

/** Enter or clicking away saves, Escape cancels. */
export const InlineEdit = component$<InlineEditProps>((props) => {
  const field = useSignal<HTMLInputElement | HTMLTextAreaElement>();
  const finished = useSignal(false);

  useVisibleTask$(() => {
    field.value?.focus();
    field.value?.select();
  });

  const finish = $(async (keep: boolean, refocus: boolean) => {
    if (finished.value) return;
    finished.value = true;
    const next = field.value?.value.trim() ?? '';
    if (keep && next && next !== props.value) void props.onSave$(next);
    await props.onClose$();
    if (refocus) focusSoon(props.returnFocusTo);
  });

  const shared = {
    'aria-label': props.label,
    maxLength: props.maxLength,
    onBlur$: $(() => finish(true, false)),
    onKeyDown$: [
      sync$((event: KeyboardEvent, element: HTMLInputElement | HTMLTextAreaElement) => {
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
          event.preventDefault();
          element.form?.requestSubmit();
        }
      }),
      $((event: KeyboardEvent) => {
        if (event.key === 'Escape') return finish(false, true);
      }),
    ],
  };

  return (
    <form preventdefault:submit onSubmit$={() => finish(true, true)} class="min-w-0 flex-1">
      {props.multiline ? (
        <textarea ref={field} class="field field-sizing-content min-h-20 resize-none" value={props.value} {...shared} />
      ) : (
        <input ref={field} class="field font-bold" value={props.value} {...shared} />
      )}
    </form>
  );
});
