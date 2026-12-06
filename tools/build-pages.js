// GitHub Pages yayını: `npm run pages` → docs/
// Tek dosyalık oyunu (oyun/FabrikaTycoon.html) docs/index.html olarak kopyalar, telefonda
// "Ana ekrana ekle" için uygulama bilgisi (manifest) ve simgeleri ekler. Yönetici sayfası YAYINLANMAZ.
// Pages ayarı: Settings → Pages → Deploy from a branch → bu dal, klasör /docs.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const src = join(root, 'oyun', 'FabrikaTycoon.html');
const out = join(root, 'docs');
const assets = join(root, 'pages');

const head = [
  '<meta name="description" content="Fabrika Tycoon — köyden dünyaya uzanan bir sanayi imparatorluğu kur." />',
  '<link rel="manifest" href="manifest.webmanifest" />',
  '<link rel="icon" href="icon.svg" type="image/svg+xml" />',
  '<link rel="apple-touch-icon" href="apple-touch-icon.png" />',
  '<meta name="apple-mobile-web-app-capable" content="yes" />',
  '<meta name="mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-title" content="Fabrika" />',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />',
].join('\n');

let html = readFileSync(src, 'utf8');
const anchor = '<title>Fabrika Tycoon</title>';
if (!html.includes(anchor)) throw new Error('Başlık bulunamadı: önce `npm run oyun` çalışmalı');
html = html.replace(anchor, `${anchor}\n${head}`);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), html);
for (const f of readdirSync(assets)) copyFileSync(join(assets, f), join(out, f));
writeFileSync(join(out, '.nojekyll'), ''); // Pages dosyaları olduğu gibi sunsun
console.log(`Hazır: ${out} (index.html ${Math.round(html.length / 1024)} KB + ${readdirSync(assets).length} dosya)`);
