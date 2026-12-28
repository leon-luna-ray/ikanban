import type { BoardColor } from '~/lib/colors';

interface Row {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface User extends Row {
  isRegistered: boolean;
  email?: string;
}

export interface Board extends Row {
  ownerId: string;
  name: string;
  color: BoardColor;
  position: string;
}

export interface Column extends Row {
  boardId: string;
  name: string;
  position: string;
}

export interface Card extends Row {
  boardId: string;
  columnId: string;
  text: string;
  position: string;
}

export interface BoardDetail {
  board: Board;
  columns: Column[];
  cards: Card[];
}

export interface Snapshot {
  user: User;
  boards: Board[];
  columns: Column[];
  cards: Card[];
}
