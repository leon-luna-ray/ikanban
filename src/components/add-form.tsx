import { $, component$, type QRL, sync$, useSignal, useVisibleTask$ } from '@qwik.dev/core';
import { focusSoon } from '~/lib/focus';

interface AddFormProps {
  id: string;
  /** Text of the button that opens the form, e.g. "Add a card". */
  openLabel: string;
  fieldLabel: string;
  submitLabel: string;
  maxLength: number;
  multiline?: boolean;
  buttonClass: string;
  formClass?: string;
  /** Resolves to false when saving failed, so the text is kept. */
  onAdd$: QRL<(value: string) => Promise<boolean>>;
}

/** Stays open after each add, so several can be typed in a row. */
export const AddForm = component$<AddFormProps>((props) => {
  const open = useSignal(false);
  const saving = useSignal(false);
  const field = useSignal<HTMLInputElement | HTMLTextAreaElement>();
  const buttonId = `add-${props.id}`;

  useVisibleTask$(({ track }) => {
    if (track(open)) field.value?.focus();
  });

  const close = $(() => {
    open.value = false;
    focusSoon(buttonId);
  });

  const submit = $(async () => {
    const input = field.value;
    const text = input?.value.trim();
    if (!input || !text || saving.value) return;
    saving.value = true;
    if (await props.onAdd$(text)) input.value = '';
    saving.value = false;
    input.focus();
    requestAnimationFrame(() => input.form?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  });

  if (!open.value) {
    return (
      <button key="open" id={buttonId} type="button" class={props.buttonClass} onClick$={() => (open.value = true)}>
        <span aria-hidden="true" class="mr-1.5">
          +
        </span>
        {props.openLabel}
      </button>
    );
  }

  const shared = {
    'aria-label': props.fieldLabel,
    placeholder: props.fieldLabel,
    maxLength: props.maxLength,
    onKeyDown$: [
      sync$((event: KeyboardEvent, element: HTMLInputElement | HTMLTextAreaElement) => {
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
          event.preventDefault();
          element.form?.requestSubmit();
        }
      }),
      $((event: KeyboardEvent) => {
        if (event.key === 'Escape') return close();
      }),
    ],
  };

  return (
    <form key="form" preventdefault:submit onSubmit$={submit} class={['appear grid gap-2', props.formClass]}>
      {props.multiline ? (
        <textarea ref={field} class="field field-sizing-content min-h-20 resize-none" {...shared} />
      ) : (
        <input ref={field} class="field" autoComplete="off" {...shared} />
      )}
      <div class="flex gap-2">
        <button type="submit" class="btn btn-ink">
          {props.submitLabel}
        </button>
        <button type="button" class="btn btn-quiet" onClick$={close}>
          Cancel
        </button>
      </div>
    </form>
  );
});
