import { defineConfig } from 'vite';

export default defineConfig({
  // Göreli yollar: derlenen oyun herhangi bir alt klasörden / statik sunucudan açılabilsin.
  base: './',
  server: { host: true },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
  },
});
