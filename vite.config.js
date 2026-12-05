import { defineConfig } from 'vite';

export default defineConfig({
  // Göreli yollar: derlenen oyun herhangi bir alt klasörden / statik sunucudan açılabilsin.
  base: './',
  server: { host: true },
  build: {
    rollupOptions: {
      // admin.html: hediye/yönetici kodu üretme sayfası. Gizli anahtar içermez (anahtar yalnızca
      // yöneticinin tarayıcısında durur), bu yüzden oyunla birlikte yayınlanması güvenlidir.
      input: { main: 'index.html', admin: 'admin.html' },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
  },
});
