import { component$ } from '@qwik.dev/core';

/** An "i" made of outlines: a card dropping onto a column. public/favicon.svg is a bolder version. */
export const Logo = component$<{ class?: string }>((props) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5" class={props.class} aria-hidden="true">
    <path d="M12.4 2.6 21.6 4.6 19.9 11.6 10.7 9.6Z" stroke-linejoin="round" />
    <path d="M8.5 15.5h15v14h-15zM8.5 22.5h15" stroke-linejoin="round" />
  </svg>
));
