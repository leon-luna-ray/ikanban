import { component$, useContextProvider, useSignal, useStore, useVisibleTask$ } from '@qwik.dev/core';
import { type DocumentHead, Link, useLocation } from '@qwik.dev/router';
import { AddForm } from '~/components/add-form';
import { BoardHeader } from '~/components/board-header';
import { ColumnItem } from '~/components/column';
import { Footer } from '~/components/footer';
import { Loading } from '~/components/loading';
import { NewBoardDialog } from '~/components/new-board-dialog';
import { TopBar } from '~/components/top-bar';
import { addColumn, BoardContext, type BoardState, emptyBoardState, loadBoard } from '~/lib/board-state';
import { boardStyle } from '~/lib/colors';
import { setupBoard } from '~/lib/dnd';

export default component$(() => {
  const location = useLocation();
  const state = useStore<BoardState>(emptyBoardState());
  const scroller = useSignal<HTMLElement>();
  const newBoardOpen = useSignal(false);
  useContextProvider(BoardContext, state);

  // Boards live in the browser, so they can't load on the server
  useVisibleTask$(
    async ({ track }) => {
      const id = track(() => location.params.id);
      if (id) await loadBoard(state, id);
    },
    { strategy: 'document-ready' },
  );

  useVisibleTask$(
    ({ track }) => {
      const name = track(() => state.board?.name);
      document.title = name ? `${name} | ikanban` : 'ikanban';
    },
    { strategy: 'document-ready' },
  );

  useVisibleTask$(
    ({ track, cleanup }) => {
      const element = track(scroller);
      if (element) cleanup(setupBoard(state, element));
    },
    { strategy: 'document-ready' },
  );

  if (state.status !== 'ready' || !state.board) {
    return (
      <main class="grid min-h-dvh place-content-center gap-4 px-5 text-center">
        {state.status === 'loading' ? (
          <Loading text="Opening your board…" />
        ) : (
          <>
            <h1 class="font-display text-2xl">
              {state.status === 'missing' ? 'This board isn’t in this browser' : 'This board could not be opened'}
            </h1>
            <p class="max-w-md text-lg">
              {state.status === 'missing'
                ? 'It may have been deleted, or made in a different browser.'
                : 'This browser may be blocking storage, which can happen in private windows.'}
            </p>
            <Link href="/" prefetch={false} class="btn btn-ink justify-self-center">
              See your boards
            </Link>
          </>
        )}
      </main>
    );
  }

  const { board } = state;

  return (
    <div class="flex h-dvh flex-col" style={boardStyle(board.color)}>
      <TopBar
        boards={state.boards.map(({ id, name }) => ({ id, name: id === board.id ? board.name : name }))}
        currentId={board.id}
        dialogOpen={newBoardOpen}
      />
      <main class="flex min-h-0 flex-1 flex-col">
        <BoardHeader />
        <ol
          ref={scroller}
          class={[
            'appear flex min-h-0 flex-1 items-start overflow-x-auto px-2 pt-5 pb-4 sm:px-7',
            !state.dragging && 'max-sm:snap-x max-sm:snap-mandatory',
          ]}
        >
          {state.columns.map((column, index) => (
            <ColumnItem key={column.id} column={column} index={index} />
          ))}
          <li key="add-column" data-column="add" class="w-[85vw] max-w-80 shrink-0 snap-center px-3 sm:w-84 sm:max-w-none">
            <AddForm
              id="column"
              openLabel="Add a column"
              fieldLabel="Column name"
              submitLabel="Add column"
              maxLength={80}
              buttonClass="btn w-full justify-start border-4 border-dashed border-edge hover:bg-surface"
              formClass="surface border-4 border-ink p-3 shadow-hard-lg"
              onAdd$={(name) => addColumn(state, name)}
            />
          </li>
        </ol>
        <p role="status" class="sr-only">
          {state.announcement}
        </p>
        {state.error && (
          <div
            role="alert"
            class="appear surface fixed inset-x-4 bottom-16 mx-auto flex max-w-md items-center gap-3 border-3 border-ink py-2 pr-2 pl-4 font-medium shadow-hard"
          >
            <span class="flex-1">{state.error}</span>
            <button type="button" class="btn btn-quiet px-3" onClick$={() => (state.error = '')}>
              Dismiss
            </button>
          </div>
        )}
      </main>
      <Footer />
      <NewBoardDialog open={newBoardOpen} />
    </div>
  );
});

export const head: DocumentHead = {
  title: 'Board | ikanban',
  meta: [{ name: 'robots', content: 'noindex' }],
};
