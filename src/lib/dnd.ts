import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element';
import { attachClosestEdge, type Edge, extractClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import {
  draggable,
  dropTargetForElements,
  monitorForElements,
} from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { type BoardState, cardsIn, moveCard, moveColumn } from './board-state';
import { dropIndex } from './ordering';

export type { Edge };

const sideOf = (data: Record<string | symbol, unknown>) => {
  const edge = extractClosestEdge(data);
  return edge === 'top' || edge === 'left' ? 'before' : 'after';
};

interface CardOptions {
  id: string;
  /** The whole slot, including the gap around the card, so there are no dead spots between cards. */
  slot: HTMLElement;
  card: HTMLElement;
  canDrag: () => boolean;
  onDragging: (dragging: boolean) => void;
  onEdge: (edge: Edge | null) => void;
}

export const setupCard = ({ id, slot, card, canDrag, onDragging, onEdge }: CardOptions) =>
  combine(
    draggable({
      element: card,
      canDrag,
      getInitialData: () => ({ type: 'card', id }),
      onDragStart: () => onDragging(true),
      onDrop: () => onDragging(false),
    }),
    dropTargetForElements({
      element: slot,
      canDrop: ({ source }) => source.data.type === 'card',
      getData: ({ input, element }) =>
        attachClosestEdge({ type: 'card', id }, { input, element, allowedEdges: ['top', 'bottom'] }),
      onDrag: ({ self, source }) => onEdge(source.data.id === id ? null : extractClosestEdge(self.data)),
      onDragLeave: () => onEdge(null),
      onDrop: () => onEdge(null),
    }),
  );

interface ColumnOptions {
  id: string;
  slot: HTMLElement;
  column: HTMLElement;
  handle: HTMLElement;
  list: HTMLElement;
  canDrag: () => boolean;
  onDragging: (dragging: boolean) => void;
  onEdge: (edge: Edge | null) => void;
  /** A card is over the column but not over another card, so it would land at the end. */
  onCardAtEnd: (atEnd: boolean) => void;
}

export const setupColumn = (options: ColumnOptions) => {
  const { id, slot, column, handle, list, canDrag, onDragging, onEdge, onCardAtEnd } = options;
  const clear = () => {
    onEdge(null);
    onCardAtEnd(false);
  };
  return combine(
    draggable({
      element: column,
      dragHandle: handle,
      canDrag,
      getInitialData: () => ({ type: 'column', id }),
      onDragStart: () => onDragging(true),
      onDrop: () => onDragging(false),
    }),
    dropTargetForElements({
      element: slot,
      canDrop: ({ source }) => source.data.type === 'card' || source.data.type === 'column',
      getData: ({ input, element, source }) =>
        source.data.type === 'column'
          ? attachClosestEdge({ type: 'column', id }, { input, element, allowedEdges: ['left', 'right'] })
          : { type: 'column', id },
      onDrag: ({ self, source, location }) => {
        if (source.data.type === 'column') {
          onEdge(source.data.id === id ? null : extractClosestEdge(self.data));
        } else {
          onCardAtEnd(location.current.dropTargets[0]?.element === slot);
        }
      },
      onDragLeave: clear,
      onDrop: clear,
    }),
    autoScrollForElements({ element: list, canScroll: ({ source }) => source.data.type === 'card' }),
  );
};

export const setupBoard = (state: BoardState, scroller: HTMLElement) =>
  combine(
    autoScrollForElements({ element: scroller }),
    monitorForElements({
      onDragStart: () => {
        state.dragging = true;
      },
      onDrop: ({ source, location }) => {
        state.dragging = false;
        const target = location.current.dropTargets[0];
        if (!target) return;
        const id = source.data.id as string;
        const targetId = target.data.id as string;

        if (source.data.type === 'column') {
          void moveColumn(state, id, dropIndex(id, state.columns, targetId, sideOf(target.data)), true);
        } else if (target.data.type === 'column') {
          const others = cardsIn(state, targetId).filter((card) => card.id !== id);
          void moveCard(state, id, targetId, others.length, true);
        } else {
          const columnId = state.cards.find((card) => card.id === targetId)?.columnId;
          if (!columnId) return;
          const index = dropIndex(id, cardsIn(state, columnId), targetId, sideOf(target.data));
          void moveCard(state, id, columnId, index, true);
        }
      },
    }),
  );
