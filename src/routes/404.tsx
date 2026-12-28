import { component$ } from '@qwik.dev/core';
import { type DocumentHead, Link } from '@qwik.dev/router';
import { Footer } from '~/components/footer';

export default component$(() => (
  <div class="flex min-h-dvh flex-col">
    <main class="grid flex-1 place-content-center justify-items-center gap-4 px-5 text-center">
      <h1 class="font-display text-4xl sm:text-6xl">Page not found</h1>
      <p class="text-lg font-medium">There’s nothing at this address.</p>
      <Link href="/" prefetch={false} class="btn btn-ink">
        See your boards
      </Link>
    </main>
    <Footer />
  </div>
));

export const head: DocumentHead = {
  title: 'Page not found | ikanban',
  meta: [{ name: 'robots', content: 'noindex' }],
};
