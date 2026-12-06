import { h } from '../dom.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatClock, formatNumber, formatRate } from '../../economy/numbers.js';
import { openModal } from './modal.js';

// Bereket Çarkı penceresi: çark, aktif çarpan, kalan süre; "Süreyi uzat" ve "Yeniden çevir" (ikisi de reklamla).
// spinFrom/spinTo verilirse çark spinFrom dilimden spinTo dilime döner, sonuç dönüş bitince görünür.

const COLORS = { 1.5: '#5b8def', 2: '#4cc38a', 3: '#ff8a3d' };
const multText = (m) => `×${formatNumber(m)}`;

function wheelSvg(slices) {
  const n = slices.length;
  const r = 92;
  const paths = slices
    .map((m, i) => {
      // Dilim i, tepeden saat yönünde i·(360/n) derece merkezli
      const a0 = ((i - 0.5) * 2 * Math.PI) / n - Math.PI / 2;
      const a1 = ((i + 0.5) * 2 * Math.PI) / n - Math.PI / 2;
      const p = (a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
      const mid = (i * 360) / n;
      return `<path d="M0 0L${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}z" fill="${COLORS[m] ?? '#9aa3b5'}" stroke="#1b2440" stroke-width="2"/>
        <text transform="rotate(${mid}) translate(0 -62)" text-anchor="middle" dominant-baseline="middle" font-size="19" font-weight="900" fill="#fff" stroke="#1b2440" stroke-width="3" paint-order="stroke">${multText(m)}</text>`;
    })
    .join('');
  return `<svg viewBox="-110 -110 220 220" aria-hidden="true" focusable="false">
    <circle r="104" fill="#2a3350" stroke="#1b2440" stroke-width="3"/>
    <g class="wheel__disc">${paths}</g>
    <circle r="18" fill="#ffd13d" stroke="#1b2440" stroke-width="3"/>
    <path d="M0 -94l-11 -16h22z" fill="#e2302d" stroke="#1b2440" stroke-width="2.5" stroke-linejoin="round"/>
  </svg>`;
}

/**
 * @param game       oyun nesnesi (çarpan, kalan süre, haklar)
 * @param spin       { from, to } dilim indeksleri; yoksa çark mevcut sonuçta durur
 * @param onExtend   "Süreyi uzat" (reklam penceresini açar)
 * @param onRespin   "Yeniden çevir" (reklam penceresini açar)
 */
export function showWheelDialog(host, { game, spin = null, onExtend, onRespin, onSpinEnd }) {
  const slices = game.config.adBoost.wheel;
  const n = slices.length;
  const wheel = h('div', { class: 'wheel', html: wheelSvg(slices) });
  const disc = wheel.querySelector('.wheel__disc');
  const multValue = h('strong', { class: 'wheel__mult' });
  const timeValue = h('strong', { class: 'wheel__time' });
  const result = h('div', { class: 'wheel__result' }, [
    h('div', { class: 'wheel__cell' }, [h('span', { text: tr.wheel.multiplier }), multValue]),
    h('div', { class: 'wheel__cell' }, [h('span', { text: tr.wheel.remaining }), timeValue]),
  ]);
  // Etkinin kanıtı: çarksız ve çarkla saniyelik gelir (dönüş bitince görünür)
  const gain = h('p', { class: 'wheel__gain' });
  result.append(gain);

  const angleOf = (i) => -(i * 360) / n;
  const current = game.wheelIndex() ?? 0;
  let timer = null;

  function refresh() {
    multValue.textContent = multText(game.adMultiplier());
    timeValue.textContent = formatClock(game.boostRemainingSeconds());
    const now = game.incomePerSecond();
    const without = now / game.adMultiplier();
    gain.textContent = game.boostRemainingSeconds() > 0 ? fill(tr.wheel.gain, { from: formatRate(without), to: formatRate(now) }) : '';
  }

  const actions = [];
  if (game.canRespin()) actions.push({ label: tr.wheel.respin, variant: 'danger', onClick: () => onRespin?.() });
  if (game.canWatchAd()) actions.push({ label: fill(tr.wheel.extend, { minutes: game.config.adBoost.durationSeconds / 60 }), variant: 'primary', onClick: () => onExtend?.() });
  actions.push({ label: tr.wheel.ok, variant: 'ghost' });

  const modal = openModal(host, {
    title: tr.wheel.title,
    body: [
      wheel,
      result,
      h('p', { class: 'modal__note', text: fill(tr.wheel.note, { respins: game.respinLimit() }) }),
    ],
    actions,
    onClose: () => {
      clearInterval(timer);
      if (spin) onSpinEnd?.();
    },
  });
  modal.el.classList.add('modal-backdrop--wheel');

  refresh();
  timer = setInterval(refresh, 1000);

  if (spin) {
    // Önce eski dilimde dur, sonra 4 tam tur + hedef dilime dön
    disc.style.transform = `rotate(${angleOf(spin.from ?? 0)}deg)`;
    result.classList.add('is-spinning');
    const target = angleOf(spin.to) - 360 * 4;
    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      result.classList.remove('is-spinning');
      result.classList.add('is-revealed');
      onSpinEnd?.();
    };
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        disc.classList.add('is-spinning');
        disc.style.transform = `rotate(${target}deg)`;
      }),
    );
    disc.addEventListener('transitionend', reveal, { once: true });
    setTimeout(reveal, 3200); // geçiş olayı gelmezse (azaltılmış hareket, test ortamı)
  } else {
    disc.style.transform = `rotate(${angleOf(current)}deg)`;
  }
  return modal;
}
