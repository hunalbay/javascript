// Tek dosyalık oyun: `npm run oyun` → oyun/FabrikaTycoon.html
// Bütün JS ve CSS tek bir HTML'e gömülür; dosya çift tıklanınca sunucusuz ve internetsiz açılır.
// Telefon bağlantısı (Artifact) için de aynı dosyanın içeriği kullanılır.
import { build } from 'vite';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const tmp = mkdtempSync(join(tmpdir(), 'fabrika-'));

await build({
  root,
  base: './',
  configFile: false,
  logLevel: 'warn',
  build: {
    outDir: tmp,
    emptyOutDir: true,
    cssCodeSplit: false,
    modulePreload: false,
    assetsInlineLimit: Infinity,
    rollupOptions: { input: join(root, 'index.html'), output: { inlineDynamicImports: true } },
  },
});

const assets = join(tmp, 'assets');
const read = (ext) => readdirSync(assets).filter((f) => f.endsWith(ext)).map((f) => readFileSync(join(assets, f), 'utf8')).join('\n');
const js = read('.js').replaceAll('</script', '<\\/script');
const css = read('.css').replaceAll('</style', '<\\/style');

const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#1b2440" />
<title>Fabrika Tycoon</title>
<style>${css}</style>
</head>
<body>
<div class="app-shell"><div id="app" class="phone" aria-live="off"></div></div>
<noscript>Fabrika Tycoon'u oynamak için JavaScript'i etkinleştirin.</noscript>
<script type="module">${js}</script>
</body>
</html>
`;

const outDir = join(root, 'oyun');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'FabrikaTycoon.html'), html);
rmSync(tmp, { recursive: true, force: true });
console.log(`Hazır: ${join(outDir, 'FabrikaTycoon.html')} (${Math.round(html.length / 1024)} KB)`);
