import { component$ } from '@qwik.dev/core';

/** The reload link is shown by CSS alone, so it still appears when the page's scripts fail to load. */
export const Loading = component$<{ text: string }>(({ text }) => (
  <div class="text-lg font-medium">
    <p class="appear-late">{text}</p>
    <p class="appear-stuck mt-2">
      This is taking longer than it should.{' '}
      <a href="" class="font-bold underline underline-offset-4">
        Reload the page
      </a>
    </p>
  </div>
));
