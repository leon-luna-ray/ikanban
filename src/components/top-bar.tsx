import { component$, type Signal } from '@qwik.dev/core';
import { Link } from '@qwik.dev/router';
import type { Board } from '~/data/types';
import { Logo } from './logo';
import { ThemeMenu } from './theme-menu';

interface TopBarProps {
  boards: Pick<Board, 'id' | 'name'>[];
  currentId?: string;
  dialogOpen: Signal<boolean>;
}

export const TopBar = component$<TopBarProps>(({ boards, currentId, dialogOpen }) => (
  <header class="surface flex h-16 shrink-0 border-b-3 border-ink">
    <Link
      href="/"
      prefetch={false}
      aria-label="ikanban, all boards"
      class="flex shrink-0 items-center bg-ink px-4 font-display text-xl text-white focus-visible:outline-white focus-visible:-outline-offset-8 sm:px-8"
    >
      <Logo class="mr-2 size-8" />
      ikanban
    </Link>
    <nav aria-label="Boards" class="min-w-0 overflow-x-auto max-sm:flex-1">
      <ul class="flex h-full">
        {boards.map((board) => (
          <li key={board.id} class="flex shrink-0 border-r-3 border-ink">
            <Link
              href={`/boards/${board.id}/`}
              prefetch={false}
              aria-current={board.id === currentId ? 'page' : undefined}
              class={[
                'flex items-center px-5 focus-visible:-outline-offset-6',
                board.id === currentId ? 'on-color bg-(--board) font-bold' : 'font-medium hover:bg-current/10',
              ]}
            >
              <span class="max-w-48 truncate">{board.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
    <button
      type="button"
      class="shrink-0 border-r-3 border-ink px-4 font-bold whitespace-nowrap hover:bg-current/10 focus-visible:-outline-offset-6 max-sm:border-r-0 max-sm:border-l-3 sm:px-5"
      onClick$={() => (dialogOpen.value = true)}
    >
      <span aria-hidden="true" class="max-sm:text-2xl">
        +{' '}
      </span>
      <span class="max-sm:sr-only">New board</span>
    </button>
    <ThemeMenu />
  </header>
));
