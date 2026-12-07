import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
// Pages: the pop-up storybook (index.html, the home page), the original evidence atlas (evidence.html), and the Eight Islands map (islands.html).
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        evidence: fileURLToPath(new URL('./evidence.html', import.meta.url)),
        islands: fileURLToPath(new URL('./islands.html', import.meta.url)),
      },
    },
  },
});
