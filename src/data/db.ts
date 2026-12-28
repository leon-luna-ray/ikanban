import Dexie, { type EntityTable } from 'dexie';
import type { Board, Card, Column, User } from './types';

export const DB_NAME = 'ikanban';

export type IkanbanDb = Dexie & {
  users: EntityTable<User, 'id'>;
  boards: EntityTable<Board, 'id'>;
  columns: EntityTable<Column, 'id'>;
  cards: EntityTable<Card, 'id'>;
};

export const createDb = (name = DB_NAME): IkanbanDb => {
  const db = new Dexie(name) as IkanbanDb;
  db.version(1).stores({
    users: 'id',
    boards: 'id, ownerId',
    columns: 'id, boardId',
    cards: 'id, boardId, columnId',
  });
  // Yellow was removed from the palette
  db.version(2).upgrade((tx) => tx.table('boards').filter((board) => board.color === 'amber').modify({ color: 'teal' }));
  return db;
};
