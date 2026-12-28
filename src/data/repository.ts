import type { Board, BoardDetail, Card, Column, Snapshot } from './types';

export type BoardInput = Pick<Board, 'name' | 'color'>;

/** The UI only talks to this interface, so a cloud version can replace the local one. */
export interface BoardRepository {
  listBoards(): Promise<Board[]>;
  getBoard(id: string): Promise<BoardDetail | undefined>;
  createBoard(input: BoardInput): Promise<Board>;
  updateBoard(id: string, input: Partial<BoardInput>): Promise<void>;
  deleteBoard(id: string): Promise<void>;

  createColumn(boardId: string, name: string): Promise<Column>;
  renameColumn(id: string, name: string): Promise<void>;
  /** `index` is the place in the list once the column itself is taken out. */
  moveColumn(id: string, index: number): Promise<void>;
  deleteColumn(id: string): Promise<void>;

  createCard(columnId: string, text: string): Promise<Card>;
  updateCard(id: string, text: string): Promise<void>;
  /** `index` is the place in the target column once the card itself is taken out. */
  moveCard(id: string, columnId: string, index: number): Promise<void>;
  deleteCard(id: string): Promise<void>;

  /** Everything the user owns, ready to upload when they sign up. */
  exportAll(): Promise<Snapshot>;
}
