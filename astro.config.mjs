// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Public URL of the site (custom domain on Cloudflare).
const SITE = process.env.SITE_URL ?? 'https://filippovicentini.dev';

export default defineConfig({
  site: SITE,
  integrations: [mdx(), sitemap()],
  // Emit /projects/slug.html so the URLs of the previous site keep working.
  build: { format: 'file' },
  trailingSlash: 'never',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // three.js (~130 kB gzip) is lazy-loaded after first paint, so a large chunk is expected.
  vite: { build: { chunkSizeWarningLimit: 600 } },
});
