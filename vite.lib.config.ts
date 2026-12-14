import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'HoloCardPack',
      formats: ['es', 'umd'],
      fileName: (format) =>
        format === 'es' ? 'holo-card-pack.es.js' : 'holo-card-pack.umd.cjs',
      cssFileName: 'style',
    },
  },
});
