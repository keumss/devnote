import react from '@vitejs/plugin-react';
import mdx from 'fumadocs-mdx/vite';
import { defineConfig } from 'vitest/config';
import { searchIndexPlugin } from './scripts/search-index-plugin';

export default defineConfig({
  plugins: [mdx(), searchIndexPlugin(), react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
