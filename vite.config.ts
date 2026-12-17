// Modified in the Korean localization fork: relative paths for project Pages.
import { defineConfig } from 'vite';

export default defineConfig({
  base: "./",
  server: {
    port: 5173,
    proxy: {
      '/static-assets': 'http://127.0.0.1:4173',
      '/assets': 'http://127.0.0.1:4173',
      '/report': 'http://127.0.0.1:4173',
    },
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: true,
  },
});
