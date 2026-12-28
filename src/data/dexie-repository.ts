import { positionsFor, sortByPosition } from '~/lib/ordering';
import { createDb, type IkanbanDb } from './db';
import type { BoardInput, BoardRepository } from './repository';
import type { Board, BoardDetail, Card, Column, Snapshot, User } from './types';

const newRow = () => {
  const now = new Date().toISOString();
  return { id: crypto.randomUUID() as string, createdAt: now, updatedAt: now };
};

const found = <T>(row: T | undefined, kind: string): T => {
  if (!row) throw new Error(`This ${kind} no longer exists`);
  return row;
};

export class DexieBoardRepository implements BoardRepository {
  constructor(private db: IkanbanDb = createDb()) { }

  private getUser(): Promise<User> {
    return this.db.transaction('rw', this.db.users, async () => {
      const existing = await this.db.users.toCollection().first();
      if (existing) return existing;
      const user: User = { ...newRow(), isRegistered: false };
      await this.db.users.add(user);
      return user;
    });
  }

  async listBoards(): Promise<Board[]> {
    const user = await this.getUser();
    return sortByPosition(await this.db.boards.where({ ownerId: user.id }).toArray());
  }

  getBoard(id: string): Promise<BoardDetail | undefined> {
    const { boards, columns, cards } = this.db;
    return this.db.transaction('r', boards, columns, cards, async () => {
      const board = await boards.get(id);
      if (!board) return undefined;
      return {
        board,
        columns: sortByPosition(await columns.where({ boardId: id }).toArray()),
        cards: sortByPosition(await cards.where({ boardId: id }).toArray()),
      };
    });
  }

  async createBoard({ name, color }: BoardInput): Promise<Board> {
    const { id: ownerId } = await this.getUser();
    return this.db.transaction('rw', this.db.boards, async () => {
      const siblings = await this.db.boards.where({ ownerId }).toArray();
      const board: Board = { ...newRow(), ownerId, name, color, position: '' };
      board.position = await this.place(this.db.boards, board.id, siblings, siblings.length);
      await this.db.boards.add(board);
      return board;
    });
  }

  updateBoard(id: string, input: Partial<BoardInput>): Promise<void> {
    return this.patch(this.db.boards, 'board', id, input);
  }

  deleteBoard(id: string): Promise<void> {
    const { boards, columns, cards } = this.db;
    return this.db.transaction('rw', boards, columns, cards, async () => {
      await cards.where({ boardId: id }).delete();
      await columns.where({ boardId: id }).delete();
      await boards.delete(id);
    });
  }

  createColumn(boardId: string, name: string): Promise<Column> {
    const { boards, columns } = this.db;
    return this.db.transaction('rw', boards, columns, async () => {
      found(await boards.get(boardId), 'board');
      const siblings = await columns.where({ boardId }).toArray();
      const column: Column = { ...newRow(), boardId, name, position: '' };
      column.position = await this.place(columns, column.id, siblings, siblings.length);
      await columns.add(column);
      return column;
    });
  }

  renameColumn(id: string, name: string): Promise<void> {
    return this.patch(this.db.columns, 'column', id, { name });
  }

  moveColumn(id: string, index: number): Promise<void> {
    const { columns } = this.db;
    return this.db.transaction('rw', columns, async () => {
      const { boardId } = found(await columns.get(id), 'column');
      const siblings = await columns.where({ boardId }).toArray();
      const position = await this.place(columns, id, siblings, index);
      await this.patch(columns, 'column', id, { position });
    });
  }

  deleteColumn(id: string): Promise<void> {
    const { columns, cards } = this.db;
    return this.db.transaction('rw', columns, cards, async () => {
      await cards.where({ columnId: id }).delete();
      await columns.delete(id);
    });
  }

  createCard(columnId: string, text: string): Promise<Card> {
    const { columns, cards } = this.db;
    return this.db.transaction('rw', columns, cards, async () => {
      const { boardId } = found(await columns.get(columnId), 'column');
      const siblings = await cards.where({ columnId }).toArray();
      const card: Card = { ...newRow(), boardId, columnId, text, position: '' };
      card.position = await this.place(cards, card.id, siblings, siblings.length);
      await cards.add(card);
      return card;
    });
  }

  updateCard(id: string, text: string): Promise<void> {
    return this.patch(this.db.cards, 'card', id, { text });
  }

  moveCard(id: string, columnId: string, index: number): Promise<void> {
    const { columns, cards } = this.db;
    return this.db.transaction('rw', columns, cards, async () => {
      const card = found(await cards.get(id), 'card');
      const column = found(await columns.get(columnId), 'column');
      if (column.boardId !== card.boardId) throw new Error('Cards can only move within their board');
      const siblings = await cards.where({ columnId }).toArray();
      const position = await this.place(cards, id, siblings, index);
      await this.patch(cards, 'card', id, { columnId, position });
    });
  }

  async deleteCard(id: string): Promise<void> {
    await this.db.cards.delete(id);
  }

  async exportAll(): Promise<Snapshot> {
    const user = await this.getUser();
    const { boards, columns, cards } = this.db;
    return this.db.transaction('r', boards, columns, cards, async () => {
      const owned = await boards.where({ ownerId: user.id }).toArray();
      const ids = owned.map((board) => board.id);
      return {
        user,
        boards: owned,
        columns: await columns.where('boardId').anyOf(ids).toArray(),
        cards: await cards.where('boardId').anyOf(ids).toArray(),
      };
    });
  }

  /** Returns the position for `id`, first saving any siblings that had to shift. */
  private async place(
    table: IkanbanDb['boards'] | IkanbanDb['columns'] | IkanbanDb['cards'],
    id: string,
    siblings: { id: string; position: string }[],
    index: number,
  ): Promise<string> {
    const positions = positionsFor(id, siblings, index);
    const updatedAt = new Date().toISOString();
    for (const [siblingId, position] of positions) {
      if (siblingId !== id) await (table as IkanbanDb['cards']).update(siblingId, { position, updatedAt });
    }
    return positions.get(id)!;
  }

  private async patch(
    table: IkanbanDb['boards'] | IkanbanDb['columns'] | IkanbanDb['cards'],
    kind: string,
    id: string,
    changes: object,
  ): Promise<void> {
    const count = await (table as IkanbanDb['cards']).update(id, { ...changes, updatedAt: new Date().toISOString() });
    if (!count) throw new Error(`This ${kind} no longer exists`);
  }
}
