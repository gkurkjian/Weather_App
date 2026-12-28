import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '') } },
  // The project keeps JSX in .js files, as Next.js allows.
  esbuild: { loader: 'jsx', include: /\.js$/, exclude: /node_modules/, jsx: 'automatic' },
  test: { include: ['tests/**/*.test.js'], restoreMocks: true, unstubGlobals: true, unstubEnvs: true },
});
