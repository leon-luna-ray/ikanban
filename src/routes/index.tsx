import { component$, useSignal, useVisibleTask$ } from '@qwik.dev/core';
import type { DocumentHead } from '@qwik.dev/router';
import { BoardTile } from '~/components/board-tile';
import { Footer } from '~/components/footer';
import { NewBoardDialog } from '~/components/new-board-dialog';
import { TopBar } from '~/components/top-bar';
import { getRepository } from '~/data';
import type { Board } from '~/data/types';

const URL = 'https://ikanban.rayluna.app/';
const TITLE = 'ikanban | Kanban boards saved in your browser';
const DESCRIPTION =
  'Make colorful kanban boards and organize your work in columns and cards. No account needed: everything is saved in your browser.';

export default component$(() => {
  const boards = useSignal<Board[]>();
  const failed = useSignal(false);
  const dialogOpen = useSignal(false);

  // Boards live in the browser, so they can't load on the server
  useVisibleTask$(
    async () => {
      // Board pages set the title by hand, so the router no longer resets it
      document.title = TITLE;
      try {
        boards.value = await getRepository().listBoards();
      } catch (error) {
        console.error(error);
        failed.value = true;
      }
    },
    { strategy: 'document-ready' },
  );

  return (
    <div class="flex min-h-dvh flex-col">
      <TopBar boards={[]} dialogOpen={dialogOpen} />
      <main class="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
        {failed.value ? (
          <p role="alert" class="text-lg font-medium">
            Your boards could not be opened. This browser may be blocking storage, which can happen in private windows.
          </p>
        ) : !boards.value ? (
          <p class="appear-late text-lg font-medium">Loading your boards…</p>
        ) : boards.value.length === 0 ? (
          <section class="appear surface border-4 border-ink p-6 shadow-hard-lg sm:p-12">
            <h1 class="font-display text-4xl leading-none tracking-tight sm:text-7xl">Make your first board</h1>
            <p class="mt-5 mb-8 max-w-lg text-lg font-medium">
              Name it, pick a color, then add columns and cards. Everything is saved in this browser.
            </p>
            <button type="button" class="btn btn-box on-color press bg-brand" onClick$={() => (dialogOpen.value = true)}>
              Create a board
            </button>
          </section>
        ) : (
          <>
            <h1 class="mb-8 font-display text-4xl tracking-tight sm:text-6xl">Your boards</h1>
            <ul class="appear grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {boards.value.map((board) => (
                <li key={board.id} class="grid">
                  <BoardTile board={board} />
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
      <Footer />
      <NewBoardDialog open={dialogOpen} />
    </div>
  );
});

export const head: DocumentHead = {
  title: TITLE,
  links: [{ rel: 'canonical', href: URL }],
  meta: [
    { name: 'description', content: DESCRIPTION },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'ikanban' },
    { property: 'og:url', content: URL },
    { property: 'og:title', content: TITLE },
    { property: 'og:description', content: DESCRIPTION },
    { property: 'og:image', content: `${URL}images/share.png` },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: 'ikanban: a colorful board with columns of cards' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
};
