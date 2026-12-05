// Henüz açılmamış (veya içeriği gelmemiş) aşamalar için silüet sahne.
// Aşama ilerledikçe silüet daha kalabalık ve daha yüksek binalardan oluşur.
// Gerçek aşama sahnesi geldiğinde assets/scenes/index.js içinde bu yuvanın yerini alır.

function skyline(level) {
  // Deterministik "rastgele" bina dizisi (her aşama hep aynı görünür)
  let seed = 17 + level * 31;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const parts = [];
  let x = -10;
  while (x < 410) {
    const w = 18 + rnd() * (26 - level * 2);
    const h = 20 + rnd() * (20 + level * 22);
    parts.push(`<rect x="${x.toFixed(1)}" y="${(170 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`);
    if (level >= 2 && rnd() > 0.7) {
      parts.push(`<rect x="${(x + w / 2 - 2).toFixed(1)}" y="${(170 - h - 14).toFixed(1)}" width="4" height="14"/>`);
    }
    x += w + 2 + rnd() * 6;
  }
  return parts.join('');
}

export function lockedScene(level = 1) {
  return `
<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="locked-sky-${level}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d2747"/><stop offset="1" stop-color="#3a4a78"/>
    </linearGradient>
  </defs>
  <rect width="400" height="200" fill="url(#locked-sky-${level})"/>
  <g fill="#ffffff" opacity=".5">
    <circle cx="40" cy="30" r="1.2"/><circle cx="120" cy="18" r="1"/><circle cx="210" cy="40" r="1.3"/>
    <circle cx="300" cy="22" r="1"/><circle cx="360" cy="48" r="1.2"/><circle cx="170" cy="62" r=".9"/>
  </g>
  <circle cx="330" cy="40" r="14" fill="#e8ecf7" opacity=".85"/>
  <g fill="#2a375e" opacity=".9">${skyline(level + 1)}</g>
  <g fill="#141c35">${skyline(level)}</g>
  <rect y="168" width="400" height="32" fill="#141c35"/>
</svg>`;
}
