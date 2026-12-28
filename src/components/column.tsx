import { component$, useContext, useSignal, useVisibleTask$ } from '@qwik.dev/core';
import type { Column } from '~/data/types';
import { addCard, BoardContext, cardsIn, deleteColumn, moveColumn, renameColumn } from '~/lib/board-state';
import { columnHex } from '~/lib/colors';
import { type Edge, setupColumn } from '~/lib/dnd';
import { focusSoon, menuButtonId } from '~/lib/focus';
import { AddForm } from './add-form';
import { CardItem } from './card';
import { InlineEdit } from './inline-edit';
import { MoveMenu } from './move-menu';

export const ColumnItem = component$<{ column: Column; index: number }>(({ column, index }) => {
  const state = useContext(BoardContext);
  const slot = useSignal<HTMLElement>();
  const box = useSignal<HTMLElement>();
  const handle = useSignal<HTMLElement>();
  const list = useSignal<HTMLElement>();
  const editing = useSignal(false);
  const dragging = useSignal(false);
  const edge = useSignal<Edge | null>(null);
  const cardAtEnd = useSignal(false);
  const cards = cardsIn(state, column.id);

  useVisibleTask$(({ cleanup }) => {
    cleanup(
      setupColumn({
        id: column.id,
        slot: slot.value!,
        column: box.value!,
        handle: handle.value!,
        list: list.value!,
        canDrag: () => !editing.value,
        onDragging: (value) => (dragging.value = value),
        onEdge: (value) => (edge.value = value),
        onCardAtEnd: (value) => (cardAtEnd.value = value),
      }),
    );
  });

  return (
    <li
      ref={slot}
      data-column={column.id}
      class="relative flex h-full w-[85vw] max-w-80 shrink-0 snap-center flex-col px-3 sm:w-84 sm:max-w-none"
    >
      {edge.value && (
        <span
          aria-hidden="true"
          class={[
            'pointer-events-none absolute top-0 bottom-2 z-10 w-2 bg-text',
            edge.value === 'left' ? '-left-1' : '-right-1',
          ]}
        />
      )}
      <section
        ref={box}
        aria-labelledby={`column-${column.id}`}
        class={[
          'on-color flex max-h-[calc(100%-0.5rem)] min-h-0 flex-col border-4 border-ink p-3 pr-2 shadow-hard-lg transition-opacity',
          dragging.value && 'opacity-40',
        ]}
        style={{ backgroundColor: columnHex(state.board!.color, state.columns, column.id) }}
      >
        <header ref={handle} class="flex cursor-grab items-center gap-1.5 pb-1 pl-1">
          {editing.value ? (
            <InlineEdit
              value={column.name}
              label="Column name"
              maxLength={80}
              returnFocusTo={menuButtonId(column.id)}
              onSave$={(name) => renameColumn(state, column.id, name)}
              onClose$={() => (editing.value = false)}
            />
          ) : (
            <h2
              id={`column-${column.id}`}
              class="min-w-0 flex-1 truncate py-1 font-display text-2xl"
              onClick$={() => (editing.value = true)}
            >
              {column.name}
            </h2>
          )}
          <span class="surface grid h-9 min-w-9 place-items-center rounded-full border-3 border-ink px-1.5 font-bold">
            {cards.length}
            <span class="sr-only"> {cards.length === 1 ? 'card' : 'cards'}</span>
          </span>
          <MoveMenu id={column.id} label={`Actions for column: ${column.name}`}>
            <button type="button" class="menu-item" onClick$={() => (editing.value = true)}>
              Rename
            </button>
            <button
              type="button"
              class="menu-item"
              disabled={index === 0}
              onClick$={async () => {
                await moveColumn(state, column.id, index - 1);
                focusSoon(menuButtonId(column.id));
              }}
            >
              Move left
            </button>
            <button
              type="button"
              class="menu-item"
              disabled={index === state.columns.length - 1}
              onClick$={async () => {
                await moveColumn(state, column.id, index + 1);
                focusSoon(menuButtonId(column.id));
              }}
            >
              Move right
            </button>
            <button
              type="button"
              class="menu-item text-danger"
              onClick$={async () => {
                const count = cardsIn(state, column.id).length;
                const cardsText = count === 1 ? 'its card' : `its ${count} cards`;
                if (count && !confirm(`Delete "${column.name}" and ${cardsText}? This can't be undone.`)) return;
                await deleteColumn(state, column.id);
                focusSoon('add-column');
              }}
            >
              Delete
            </button>
          </MoveMenu>
        </header>
        <ol ref={list} class="relative min-h-3 flex-1 overflow-y-auto overscroll-contain">
          {cards.map((card, cardIndex) => (
            <CardItem key={card.id} card={card} index={cardIndex} count={cards.length} />
          ))}
          {cardAtEnd.value && <li key="end-line" aria-hidden="true" class="mr-1 h-1.5 bg-ink" />}
        </ol>
        <div class="pt-1">
          <AddForm
            id={column.id}
            openLabel="Add a card"
            fieldLabel="Card text"
            submitLabel="Add card"
            maxLength={2000}
            multiline
            buttonClass="btn btn-quiet w-full justify-start px-1"
            onAdd$={async (text) => {
              const added = await addCard(state, column.id, text);
              requestAnimationFrame(() =>
                requestAnimationFrame(() => list.value?.scrollTo({ top: list.value.scrollHeight })),
              );
              return added;
            }}
          />
        </div>
      </section>
    </li>
  );
});
