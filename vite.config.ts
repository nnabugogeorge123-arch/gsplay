import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Root-relative so the alias works in dev and in the production build without
    // needing Node types in this config's tsconfig project.
    alias: { '@': '/src' },
  },
  server: {
    port: 5178,
    host: true,
  },
  preview: {
    port: 4178,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
