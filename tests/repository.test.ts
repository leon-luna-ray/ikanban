import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDb, type IkanbanDb } from '~/data/db';
import { DexieBoardRepository } from '~/data/dexie-repository';

let db: IkanbanDb;
let repo: DexieBoardRepository;

beforeEach(() => {
  db = createDb('test');
  repo = new DexieBoardRepository(db);
});
afterEach(() => db.delete());

const setup = async () => {
  const board = await repo.createBoard({ name: 'Trip', color: 'teal' });
  const todo = await repo.createColumn(board.id, 'To do');
  const done = await repo.createColumn(board.id, 'Done');
  const [a, b, c] = [
    await repo.createCard(todo.id, 'a'),
    await repo.createCard(todo.id, 'b'),
    await repo.createCard(todo.id, 'c'),
  ];
  const texts = async (columnId: string, from = repo) =>
    (await from.getBoard(board.id))!.cards.filter((card) => card.columnId === columnId).map((card) => card.text).join('');
  return { board, todo, done, a, b, c, texts };
};

it('turns saved yellow boards teal', async () => {
  const old = new Dexie('test');
  old.version(1).stores({ users: 'id', boards: 'id, ownerId', columns: 'id, boardId', cards: 'id, boardId, columnId' });
  await old.table('boards').bulkAdd([{ id: '1', color: 'amber' }, { id: '2', color: 'rose' }]);
  old.close();
  expect((await db.boards.toArray()).map((board) => board.color)).toEqual(['teal', 'rose']);
});

describe('boards', () => {
  it('creates one local user, even when first calls overlap', async () => {
    await Promise.all([repo.listBoards(), repo.createBoard({ name: 'A', color: 'teal' }), repo.listBoards()]);
    const users = await db.users.toArray();
    expect(users).toHaveLength(1);
    expect(users[0]!.isRegistered).toBe(false);
    expect((await repo.listBoards())[0]!.ownerId).toBe(users[0]!.id);
  });

  it('lists boards in the order they were made, and edits them', async () => {
    const first = await repo.createBoard({ name: 'First', color: 'teal' });
    await repo.createBoard({ name: 'Second', color: 'rose' });
    await repo.updateBoard(first.id, { name: 'Renamed', color: 'ocean' });
    expect((await repo.listBoards()).map(({ name, color }) => [name, color])).toEqual([
      ['Renamed', 'ocean'],
      ['Second', 'rose'],
    ]);
  });

  it('deletes a board with its columns and cards, and leaves other boards alone', async () => {
    const { board } = await setup();
    const other = await repo.createBoard({ name: 'Other', color: 'moss' });
    const column = await repo.createColumn(other.id, 'Keep');
    await repo.createCard(column.id, 'keep');
    await repo.deleteBoard(board.id);
    expect(await repo.getBoard(board.id)).toBeUndefined();
    expect([await db.boards.count(), await db.columns.count(), await db.cards.count()]).toEqual([1, 1, 1]);
  });
});

describe('columns', () => {
  it('renames, reorders and deletes with cards', async () => {
    const { board, todo, done } = await setup();
    await repo.renameColumn(done.id, 'Finished');
    await repo.moveColumn(done.id, 0);
    expect((await repo.getBoard(board.id))!.columns.map((column) => column.name)).toEqual(['Finished', 'To do']);
    await repo.deleteColumn(todo.id);
    expect(await db.cards.count()).toBe(0);
  });

  it('rejects changes to things that are gone', async () => {
    await expect(repo.renameColumn('nope', 'x')).rejects.toThrow('no longer exists');
    await expect(repo.createColumn('nope', 'x')).rejects.toThrow('no longer exists');
    await expect(repo.createCard('nope', 'x')).rejects.toThrow('no longer exists');
  });
});

describe('cards', () => {
  it('reorders within a column', async () => {
    const { todo, a, c, texts } = await setup();
    await repo.moveCard(c.id, todo.id, 0);
    expect(await texts(todo.id)).toBe('cab');
    await repo.moveCard(a.id, todo.id, 2);
    expect(await texts(todo.id)).toBe('cba');
  });

  it('moves into an empty column, then above and below a card there', async () => {
    const { todo, done, a, b, c, texts } = await setup();
    await repo.moveCard(b.id, done.id, 0);
    await repo.moveCard(a.id, done.id, 0);
    await repo.moveCard(c.id, done.id, 2);
    expect(await texts(todo.id)).toBe('');
    expect(await texts(done.id)).toBe('abc');
  });

  it('refuses to move a card to another board', async () => {
    const { a } = await setup();
    const other = await repo.createBoard({ name: 'Other', color: 'moss' });
    const column = await repo.createColumn(other.id, 'X');
    await expect(repo.moveCard(a.id, column.id, 0)).rejects.toThrow('within their board');
  });

  it('edits, deletes, and keeps the order after reopening', async () => {
    const { todo, a, b, c, texts } = await setup();
    await repo.updateCard(a.id, 'A');
    await repo.moveCard(c.id, todo.id, 0);
    await repo.deleteCard(b.id);
    db.close();
    db = createDb('test');
    expect(await texts(todo.id, new DexieBoardRepository(db))).toBe('cA');
  });
});

it('exports everything the user owns', async () => {
  await setup();
  const snapshot = await repo.exportAll();
  expect(snapshot.boards).toHaveLength(1);
  expect(snapshot.columns).toHaveLength(2);
  expect(snapshot.cards).toHaveLength(3);
  expect(snapshot.boards[0]!.ownerId).toBe(snapshot.user.id);
  expect(structuredClone(snapshot)).toEqual(JSON.parse(JSON.stringify(snapshot)));
});
