import { component$ } from '@qwik.dev/core';

export const Footer = component$(() => (
  <footer class="surface flex shrink-0 items-center justify-between border-t-3 border-ink px-5 py-2 text-sm font-medium sm:px-8">
    <a href="https://www.rayluna.dev/" class="py-1 font-bold underline-offset-4 hover:underline">
      rayluna.dev
    </a>
    <span>© {new Date().getFullYear()}</span>
  </footer>
));
