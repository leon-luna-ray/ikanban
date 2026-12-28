import { component$ } from '@qwik.dev/core';
import { Link } from '@qwik.dev/router';
import type { Board } from '~/data/types';
import { colorHex } from '~/lib/colors';

export const BoardTile = component$<{ board: Board }>(({ board }) => (
  <Link
    href={`/boards/${board.id}/`}
    prefetch={false}
    class="on-color press flex h-40 items-end border-4 border-ink p-4 font-display text-2xl leading-tight shadow-hard-lg hover:shadow-[10px_10px_0_var(--color-ink)]"
    style={{ backgroundColor: colorHex(board.color) }}
  >
    <span class="line-clamp-3 wrap-anywhere">{board.name}</span>
  </Link>
));
