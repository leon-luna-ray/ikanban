import { cloudflarePagesAdapter } from '@qwik.dev/router/adapters/cloudflare-pages/vite';
import { extendConfig } from '@qwik.dev/router/vite';
import baseConfig from '../../vite.config.ts';

// Qwik names this adapter after Pages, but its output also runs as a Worker (see wrangler.jsonc)
export default extendConfig(baseConfig, () => ({
  build: {
    ssr: true,
    rolldownOptions: { input: ['src/entry.cloudflare-pages.tsx'] },
  },
  plugins: [cloudflarePagesAdapter({ ssg: null })],
}));
