import { component$, useContext, useSignal } from '@qwik.dev/core';
import { useNavigate } from '@qwik.dev/router';
import { getRepository } from '~/data';
import { BoardContext, editBoard } from '~/lib/board-state';
import { BoardDialog } from './board-dialog';

export const BoardHeader = component$(() => {
  const state = useContext(BoardContext);
  const settingsOpen = useSignal(false);
  const nav = useNavigate();
  const board = state.board!;

  return (
    <div class="on-board flex items-center gap-4 border-b-3 border-ink px-5 py-4 transition-colors duration-200 sm:px-10 sm:py-5">
      <h1 class="min-w-0 flex-1 truncate pb-1 font-display text-3xl tracking-tight sm:text-5xl lg:text-6xl">
        {board.name}
      </h1>
      <button type="button" class="btn btn-box press shrink-0" onClick$={() => (settingsOpen.value = true)}>
        Edit board
      </button>
      <BoardDialog
        id="edit-board"
        open={settingsOpen}
        title="Edit board"
        submitLabel="Save"
        initial={{ name: board.name, color: board.color }}
        onSave$={(input) => editBoard(state, input)}
        onDelete$={async () => {
          if (!confirm(`Delete "${state.board!.name}" with all its columns and cards? This can't be undone.`)) return;
          try {
            await getRepository().deleteBoard(state.board!.id);
            await nav('/');
          } catch (error) {
            console.error(error);
            settingsOpen.value = false;
            state.error = 'The board could not be deleted. Please try again.';
          }
        }}
      />
    </div>
  );
});
