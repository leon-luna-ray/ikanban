import { component$, useContext, useSignal, useVisibleTask$ } from '@qwik.dev/core';
import type { Card } from '~/data/types';
import { BoardContext, cardsIn, deleteCard, editCard, moveCard } from '~/lib/board-state';
import { type Edge, setupCard } from '~/lib/dnd';
import { focusSoon, menuButtonId } from '~/lib/focus';
import { InlineEdit } from './inline-edit';
import { MoveMenu } from './move-menu';

interface CardProps {
  card: Card;
  index: number;
  count: number;
}

export const CardItem = component$<CardProps>(({ card, index, count }) => {
  const state = useContext(BoardContext);
  const slot = useSignal<HTMLElement>();
  const box = useSignal<HTMLElement>();
  const editing = useSignal(false);
  const dragging = useSignal(false);
  const edge = useSignal<Edge | null>(null);

  useVisibleTask$(({ cleanup }) => {
    cleanup(
      setupCard({
        id: card.id,
        slot: slot.value!,
        card: box.value!,
        canDrag: () => !editing.value,
        onDragging: (value) => (dragging.value = value),
        onEdge: (value) => (edge.value = value),
      }),
    );
  });

  return (
    <li ref={slot} data-card={card.id} class="relative py-1.5 pr-1">
      {edge.value && (
        <span
          aria-hidden="true"
          class={[
            'pointer-events-none absolute inset-x-0 z-10 h-1.5 bg-ink',
            edge.value === 'top' ? '-top-0.5' : '-bottom-1',
          ]}
        />
      )}
      <article
        ref={box}
        class={['surface flex items-start gap-1 border-3 border-ink p-1 shadow-hard transition-opacity', dragging.value && 'opacity-40']}
      >
        {editing.value ? (
          <InlineEdit
            value={card.text}
            label="Card text"
            multiline
            maxLength={2000}
            returnFocusTo={menuButtonId(card.id)}
            onSave$={(text) => editCard(state, card.id, text)}
            onClose$={() => (editing.value = false)}
          />
        ) : (
          <>
            <p
              class="min-w-0 flex-1 cursor-pointer px-2 py-1.5 text-base leading-snug font-medium wrap-anywhere whitespace-pre-wrap"
              onClick$={() => (editing.value = true)}
            >
              {card.text}
            </p>
            <MoveMenu id={card.id} label={`Actions for card: ${card.text.slice(0, 60)}`}>
              <button type="button" class="menu-item" onClick$={() => (editing.value = true)}>
                Edit
              </button>
              <button
                type="button"
                class="menu-item"
                disabled={index === 0}
                onClick$={async () => {
                  await moveCard(state, card.id, card.columnId, index - 1);
                  focusSoon(menuButtonId(card.id));
                }}
              >
                Move up
              </button>
              <button
                type="button"
                class="menu-item"
                disabled={index === count - 1}
                onClick$={async () => {
                  await moveCard(state, card.id, card.columnId, index + 1);
                  focusSoon(menuButtonId(card.id));
                }}
              >
                Move down
              </button>
              {state.columns
                .filter((column) => column.id !== card.columnId)
                .map((column) => (
                  <button
                    key={column.id}
                    type="button"
                    class="menu-item truncate"
                    onClick$={async () => {
                      await moveCard(state, card.id, column.id, cardsIn(state, column.id).length);
                      focusSoon(menuButtonId(card.id));
                    }}
                  >
                    Move to {column.name}
                  </button>
                ))}
              <button
                type="button"
                class="menu-item text-danger"
                onClick$={async () => {
                  const { columnId } = card;
                  await deleteCard(state, card.id);
                  focusSoon(`add-${columnId}`);
                }}
              >
                Delete
              </button>
            </MoveMenu>
          </>
        )}
      </article>
    </li>
  );
});
