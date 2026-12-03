import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
// Four pages: the original evidence atlas (index.html), the Eight Islands map (islands.html), the 3D miniature world (islands3d.html) and the pop-up book (popup.html).
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        islands: fileURLToPath(new URL('./islands.html', import.meta.url)),
        islands3d: fileURLToPath(new URL('./islands3d.html', import.meta.url)),
        popup: fileURLToPath(new URL('./popup.html', import.meta.url)),
      },
    },
  },
});
