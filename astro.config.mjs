import { defineConfig } from 'astro/config';

// Pages are fully prerendered; /api is implemented with Vercel Functions.
export default defineConfig({
  output: 'static',
  trailingSlash: 'never',
  // The CSP in vercel.json allows only external scripts, so Vite must never inline them.
  vite: {
    build: {
      cssMinify: 'esbuild',
      assetsInlineLimit: 0,
      rollupOptions: {
        output: {
          // Fixed stylesheet name, so adding a page does not change the HTML of the others.
          assetFileNames: (asset) =>
            (asset.names?.[0] ?? asset.name ?? '').endsWith('.css')
              ? '_astro/_slug_.[hash][extname]'
              : '_astro/[name].[hash][extname]',
        },
      },
    },
  },
});
