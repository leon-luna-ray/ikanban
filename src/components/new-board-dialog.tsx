import { component$, type Signal } from '@qwik.dev/core';
import { useNavigate } from '@qwik.dev/router';
import { getRepository } from '~/data';
import { BoardDialog } from './board-dialog';

export const NewBoardDialog = component$<{ open: Signal<boolean> }>(({ open }) => {
  const nav = useNavigate();
  return (
    <BoardDialog
      id="new-board"
      open={open}
      title="New board"
      submitLabel="Create board"
      onSave$={async (input) => {
        const board = await getRepository().createBoard(input);
        await nav(`/boards/${board.id}/`);
      }}
    />
  );
});
