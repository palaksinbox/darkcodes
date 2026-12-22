import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 5173 },
  preview: { port: 4173 },
  build: {
    target: 'es2022',
    // lightningcss (Vite's CSS minifier) is a native binary that some Windows machines block.
    cssMinify: false,
  },
});
