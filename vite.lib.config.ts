import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'StudyCardPack',
      formats: ['es', 'umd'],
      fileName: (format) =>
        format === 'es' ? 'study-card-pack.es.js' : 'study-card-pack.umd.cjs',
      cssFileName: 'style',
    },
  },
});
