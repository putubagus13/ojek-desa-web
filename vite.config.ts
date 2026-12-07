import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  server: { port: 5000, strictPort: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Test halaman merender seluruh aplikasi; batas bawaan 5 dtk terlampaui saat mesin sibuk, dan
    // harus lebih longgar daripada satu `findBy` (lihat setup) agar pesan gagalnya terbaca.
    testTimeout: 20_000,
  },
});
