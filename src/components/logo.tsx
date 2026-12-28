import { component$ } from '@qwik.dev/core';

/** A board seen from far away: three outlined columns. public/favicon.svg is a version that stays sharp at 16px. */
export const Logo = component$<{ class?: string }>((props) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5" class={props.class} aria-hidden="true">
    <path d="M3.5 4h5v24h-5zM13.5 4h5v13h-5zM23.5 4h5v18.5h-5z" stroke-linejoin="round" />
  </svg>
));
