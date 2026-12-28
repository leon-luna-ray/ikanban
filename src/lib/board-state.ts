import { createContextId } from '@qwik.dev/core';
import { getRepository } from '~/data';
import type { BoardInput } from '~/data/repository';
import type { Board, BoardDetail, Card, Column } from '~/data/types';
import { glide } from './motion';
import { positionsFor, sortByPosition } from './ordering';

export interface BoardState {
  status: 'loading' | 'ready' | 'missing' | 'failed';
  board: Board | null;
  /** Every board, for the tabs. */
  boards: Board[];
  columns: Column[];
  cards: Card[];
  dragging: boolean;
  error: string;
  announcement: string;
}

export const BoardContext = createContextId<BoardState>('ikanban.board');

export const emptyBoardState = (): BoardState => ({
  status: 'loading',
  board: null,
  boards: [],
  columns: [],
  cards: [],
  dragging: false,
  error: '',
  announcement: '',
});

export const cardsIn = (state: BoardState, columnId: string) =>
  state.cards.filter((card) => card.columnId === columnId);

const show = (state: BoardState, detail: BoardDetail) => {
  state.board = detail.board;
  state.columns = detail.columns;
  state.cards = detail.cards;
};

export const loadBoard = async (state: BoardState, id: string) => {
  Object.assign(state, emptyBoardState());
  try {
    const [detail, boards] = await Promise.all([getRepository().getBoard(id), getRepository().listBoards()]);
    state.boards = boards;
    if (detail) show(state, detail);
    state.status = detail ? 'ready' : 'missing';
  } catch (error) {
    console.error(error);
    state.status = 'failed';
  }
};

/** Shows a change at once, saves it, and goes back to what is stored if saving fails. */
const save = async (state: BoardState, apply: () => void, persist: () => Promise<unknown>) => {
  const before: BoardDetail = {
    board: { ...state.board! },
    columns: state.columns.map((column) => ({ ...column })),
    cards: state.cards.map((card) => ({ ...card })),
  };
  state.error = '';
  apply();
  try {
    await persist();
  } catch (error) {
    console.error(error);
    const stored = await getRepository().getBoard(before.board.id).catch(() => undefined);
    show(state, stored ?? before);
    state.error = 'That change could not be saved, so it was undone.';
  }
};

/** Adds wait for the saved row, because it brings its id and position. Returns false if saving failed. */
const add = async (state: BoardState, persist: () => Promise<void>) => {
  state.error = '';
  try {
    await persist();
    return true;
  } catch (error) {
    console.error(error);
    state.error = 'That could not be saved. Please try again.';
    return false;
  }
};

const withPositions = <T extends { id: string; position: string }>(items: T[], positions: Map<string, string>): T[] =>
  sortByPosition(items.map((item) => ({ ...item, position: positions.get(item.id) ?? item.position })));

export const editBoard = (state: BoardState, input: BoardInput) =>
  save(
    state,
    () => (state.board = { ...state.board!, ...input }),
    () => getRepository().updateBoard(state.board!.id, input),
  );

export const addColumn = (state: BoardState, name: string) =>
  add(state, async () => {
    const column = await getRepository().createColumn(state.board!.id, name);
    glide('column', () => (state.columns = [...state.columns, column]));
  });

export const renameColumn = (state: BoardState, id: string, name: string) =>
  save(
    state,
    () => (state.columns = state.columns.map((column) => (column.id === id ? { ...column, name } : column))),
    () => getRepository().renameColumn(id, name),
  );

export const moveColumn = (state: BoardState, id: string, index: number, dropped = false) => {
  const from = state.columns.findIndex((column) => column.id === id);
  if (from === -1 || from === index) return;
  state.announcement = `${state.columns[from]!.name} moved to position ${index + 1} of ${state.columns.length}`;
  return save(
    state,
    () =>
      glide(
        'column',
        () => (state.columns = withPositions(state.columns, positionsFor(id, state.columns, index))),
        dropped ? id : undefined,
      ),
    () => getRepository().moveColumn(id, index),
  );
};

export const deleteColumn = (state: BoardState, id: string) =>
  save(
    state,
    () =>
      glide('column', () => {
        state.columns = state.columns.filter((column) => column.id !== id);
        state.cards = state.cards.filter((card) => card.columnId !== id);
      }),
    () => getRepository().deleteColumn(id),
  );

export const addCard = (state: BoardState, columnId: string, text: string) =>
  add(state, async () => {
    const card = await getRepository().createCard(columnId, text);
    glide('card', () => (state.cards = [...state.cards, card]));
  });

export const editCard = (state: BoardState, id: string, text: string) =>
  save(
    state,
    () => (state.cards = state.cards.map((card) => (card.id === id ? { ...card, text } : card))),
    () => getRepository().updateCard(id, text),
  );

export const moveCard = (state: BoardState, id: string, columnId: string, index: number, dropped = false) => {
  const card = state.cards.find((item) => item.id === id);
  const column = state.columns.find((item) => item.id === columnId);
  if (!card || !column) return;
  const siblings = cardsIn(state, columnId);
  if (card.columnId === columnId && siblings.findIndex((item) => item.id === id) === index) return;
  state.announcement = `Card moved to ${column.name}, position ${index + 1}`;
  return save(
    state,
    () =>
      glide(
        'card',
        () => {
          const moved = state.cards.map((item) => (item.id === id ? { ...item, columnId } : item));
          state.cards = withPositions(moved, positionsFor(id, siblings, index));
        },
        dropped || card.columnId !== columnId ? id : undefined,
      ),
    () => getRepository().moveCard(id, columnId, index),
  );
};

export const deleteCard = (state: BoardState, id: string) =>
  save(
    state,
    () => glide('card', () => (state.cards = state.cards.filter((card) => card.id !== id))),
    () => getRepository().deleteCard(id),
  );
