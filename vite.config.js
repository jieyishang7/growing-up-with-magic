import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
// Pages: the pop-up storybook (index.html, the home page), the original evidence atlas (evidence.html), the Eight Islands map (islands.html),
// the 3D miniature world (islands3d.html), and popup.html, which only redirects old links to the home page.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        evidence: fileURLToPath(new URL('./evidence.html', import.meta.url)),
        islands: fileURLToPath(new URL('./islands.html', import.meta.url)),
        islands3d: fileURLToPath(new URL('./islands3d.html', import.meta.url)),
        popup: fileURLToPath(new URL('./popup.html', import.meta.url)),
      },
    },
  },
});
