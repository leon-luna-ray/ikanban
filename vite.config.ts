import { qwikVite } from '@qwik.dev/core/optimizer';
import { qwikRouter } from '@qwik.dev/router/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig(() => ({
  plugins: [qwikRouter(), qwikVite(), tailwindcss()],
  resolve: { alias: { '~': `${import.meta.dirname}/src` } },
}));
