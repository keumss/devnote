import tailwindcss from '@tailwindcss/vite';
import mdx from 'fumadocs-mdx/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
import {searchIndexPlugin} from './scripts/search-index-plugin';

export default defineConfig({
  base: './',
  plugins: [mdx(), searchIndexPlugin(), react(), tailwindcss()],
  build: {
    manifest: true,
  },
});
