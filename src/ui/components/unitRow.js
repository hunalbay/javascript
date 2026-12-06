import { h } from '../dom.js';
import { icons } from '../../assets/icons/index.js';
import { tr } from '../../i18n/tr.js';
import { fill } from '../../i18n/format.js';
import { formatMoney, formatRate, formatNumber } from '../../economy/numbers.js';
import { conditionText } from '../conditionText.js';
import { incidentArt } from '../../assets/incidents/index.js';
import { roomArt } from '../../assets/rooms/index.js';

const STAR_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z" fill="#ffd13d" stroke="#1b2440" stroke-width="1.8" stroke-linejoin="round"/></svg>';

const pct = (ratio) => formatNumber(ratio * 100, { smallDecimals: 0 });

// Metni yalnızca değiştiyse yazar (saniyede 10 yenilemede gereksiz DOM işini önler).
function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

// Döngü süresi: 10 sn altı tek ondalık (1,5), üstü tam sayı
const secsText = (s) => (s < 10 ? (Math.round(s * 10) / 10).toLocaleString('tr-TR') : String(Math.round(s)));

const unlockText = (view) => conditionText(view.unlock, 'unlock');

/**
 * Tek bir üretim birimi satırı.
 * Durumlar (row üzerinde sınıf olarak):
 *   is-locked      kilitli: portre silik, kilit koşulu ve ilerleme çubuğu görünür
 *   is-affordable  satın alınabilir: turuncu düğme
 *   is-poor        para yetmiyor: düğme soluk, fiyat görünür
 *   is-owned       en az 1 seviye sahip
 *   is-incident    olay var: satır kırmızı yanıp söner, üstünde dokunma düğmesi çıkar
 */
export function createUnitRow(view, { onBuy, onIncident = () => null }) {
  const { unit } = view;

  const name = h('h3', { class: 'unit__name', text: unit.name });
  // Yıldız rozeti: ulaşılan dönüm noktası sayısı (her biri geliri ×2 yapar)
  const starCount = h('span', { class: 'unit__stars-count' });
  const stars = h('span', { class: 'unit__stars', hidden: true }, [h('span', { class: 'unit__star', html: STAR_SVG }), starCount]);
  const nextLabel = h('span', { class: 'unit__milestone-label' });
  const desc = h('p', { class: 'unit__desc', text: unit.desc });
  const level = h('span', { class: 'unit__level' });
  const income = h('span', { class: 'unit__income' });
  const effect = h('span', { class: 'unit__effect' });

  const buyCount = h('span', { class: 'unit__buy-count' });
  const buyCost = h('span', { class: 'unit__buy-cost' });
  const buyBtn = h('button', { class: 'unit__buy', type: 'button', onClick: () => onBuy(unit.id) }, [
    buyCount,
    h('span', { class: 'unit__buy-price' }, [h('span', { class: 'unit__coin', html: icons.coin }), buyCost]),
  ]);

  const lockFill = h('span', { class: 'unit__lock-fill' });
  const lockBox = h('div', { class: 'unit__lock' }, [
    h('span', { class: 'unit__lock-icon', html: icons.lock }),
    h('span', { class: 'unit__lock-bar' }, [lockFill]),
  ]);

  // Gelirli birimde alttaki sarı çubuk üretim döngüsüdür; gelirsiz birimde dönüm noktası ilerlemesi
  const milestoneFill = h('span', { class: 'unit__milestone-fill' });
  const milestone = h('div', { class: 'unit__milestone' }, [milestoneFill]);
  const cycleFill = h('span', { class: 'unit__cycle-fill' });
  const cycleBar = h('div', { class: 'unit__cycle', role: 'progressbar' }, [cycleFill]);
  const usesCycle = unit.baseIncome > 0;
  let lastProgress = 0;

  // Olay katmanı: satırın tamamını kaplayan büyük dokunma düğmesi
  const incTitle = h('strong', { class: 'incident__title' });
  const incHint = h('span', { class: 'incident__hint' });
  const incFill = h('span', { class: 'incident__fill' });
  const incFx = h('span', { class: 'incident__fx' });
  const incident = h('button', { class: 'incident', type: 'button', hidden: true }, [
    incFx,
    h('span', { class: 'incident__text' }, [h('span', { class: 'incident__stopped', text: tr.incidents.stopped }), incTitle, incHint]),
    h('span', { class: 'incident__bar' }, [incFill]),
  ]);
  incident.addEventListener('click', () => {
    const r = onIncident(unit.id);
    if (!r?.ok) return;
    incident.classList.remove('is-tapped');
    void incident.offsetWidth;
    incident.classList.add('is-tapped');
    if (r.resolved) {
      el.classList.remove('is-fixed');
      void el.offsetWidth;
      el.classList.add('is-fixed');
    }
  });

  // Atölye paneli varsa: üstte hareketli sahne + ad etiketi; yoksa portreli satır
  const room = roomArt[unit.id];
  if (!room) milestone.append(nextLabel);
  const el = room
    ? h('article', { class: 'unit unit--room', dataset: { unit: unit.id } }, [
        h('div', { class: 'unit__room', html: room }, [h('div', { class: 'unit__tag' }, [stars, name, level]), nextLabel, desc]),
        h('div', { class: 'unit__stats' }, [income, effect]),
        buyBtn,
        lockBox,
        usesCycle ? cycleBar : milestone,
        incident,
      ])
    : h('article', { class: 'unit', dataset: { unit: unit.id } }, [
        h('div', { class: 'unit__portrait', html: icons[unit.icon] ?? icons.factory }, [stars]),
        h('div', { class: 'unit__info' }, [name, desc]),
        h('div', { class: 'unit__stats' }, [level, income, effect]),
        buyBtn,
        lockBox,
        usesCycle ? cycleBar : milestone,
        incident,
      ]);
  let incidentEffect = null;

  function updateIncident(inc) {
    el.classList.toggle('is-incident', !!inc);
    incident.hidden = !inc;
    if (!inc) return;
    if (incidentEffect !== inc.effect) {
      incidentEffect = inc.effect;
      incident.className = `incident incident--${inc.effect}`;
      incFx.innerHTML = incidentArt[inc.effect] ?? incidentArt.fight;
    }
    setText(incTitle, inc.title);
    setText(incHint, fill(tr.incidents.progress, { action: inc.action, taps: inc.taps, required: inc.required }));
    incFill.style.width = `${Math.round((inc.taps / inc.required) * 100)}%`;
    incident.setAttribute('aria-label', fill(tr.incidents.aria, inc));
  }

  function update(v) {
    updateIncident(v.locked ? null : v.incident);
    el.classList.toggle('is-locked', v.locked);
    el.classList.toggle('is-owned', v.level > 0);
    el.classList.toggle('is-affordable', !v.locked && v.quote.affordable);
    el.classList.toggle('is-poor', !v.locked && !v.quote.affordable);

    if (v.locked) {
      setText(desc, unlockText(v));
      lockFill.style.width = `${Math.round(v.unlockProgress * 100)}%`;
      buyBtn.disabled = true;
      return;
    }

    setText(desc, unit.desc);
    setText(level, `${tr.units.levelShort} ${formatNumber(v.level, { smallDecimals: 0 })}`);
    setText(income, incomeText(v));
    if (usesCycle) updateCycle(v);

    // Bonus etkisi: seviye varsa toplam bonus, yoksa seviye başına kazanılacak bonus
    const fx = v.effects[0];
    effect.hidden = !fx;
    if (fx) {
      const owned = v.level > 0;
      const text = fill(tr.units.effects[fx.type], {
        value: pct(owned ? fx.value : (fx.base ?? fx.perLevel)),
        target: fx.targetName,
      });
      let suffix = owned ? '' : fx.base != null ? fill(tr.units.thenPerLevelSuffix, { value: pct(fx.perLevel) }) : tr.units.perLevelSuffix;
      if (fx.capped) suffix = tr.units.clickCappedSuffix;
      setText(effect, text + suffix);
      effect.classList.toggle('is-capped', !!fx.capped);
      effect.title = fx.capped ? tr.units.clickCappedHint : '';
    }

    setText(buyCount, `x${formatNumber(v.quote.count, { smallDecimals: 0 })}`);
    setText(buyCost, formatMoney(v.quote.cost));
    buyBtn.disabled = !v.quote.affordable;
    buyBtn.setAttribute(
      'aria-label',
      `${unit.name}: ${tr.units.buy} x${v.quote.count}, ${formatMoney(v.quote.cost)}${v.quote.affordable ? '' : ` (${tr.units.notEnough})`}`,
    );

    stars.hidden = !v.stars;
    if (v.stars) {
      setText(starCount, String(v.stars));
      const multStars = v.support ? v.supportMultiplier : 2 ** v.stars;
      stars.setAttribute('aria-label', fill(v.support ? tr.units.starsAriaSupport : tr.units.starsAria, { stars: v.stars, mult: formatNumber(multStars, { smallDecimals: 0 }) }));
    }

    nextLabel.hidden = !v.milestone; // son yıldızdan sonra boş etiket kalmasın
    if (v.milestone) {
      milestone.hidden = false;
      milestoneFill.style.width = `${Math.round(v.milestone.progress * 100)}%`;
      milestone.title = fill(v.support ? tr.units.nextSupport : tr.units.nextMilestone, { level: v.milestone.level, mult: v.milestone.multiplier });
      setText(nextLabel, fill(tr.units.nextMilestoneShort, { level: v.milestone.level, mult: v.milestone.multiplier }));
    } else {
      milestone.hidden = true;
    }
  }

  function incomeText(v) {
    if (!v.producesIncome) return tr.units.noIncome;
    if (!v.cycle || v.cycle.fast) return `+${formatRate(v.income)} ${tr.hud.perSecond}`;
    return fill(tr.units.cycleIncome, { money: formatMoney(v.income * v.cycle.seconds), secs: secsText(v.cycle.seconds) });
  }

  // Döngü çubuğu: dolar, dolunca para düşer ve başa döner; tam hızda dolu ve çizgili akar
  function updateCycle(v) {
    const c = v.cycle;
    const fast = !!c?.fast;
    cycleBar.classList.toggle('is-fast', fast);
    cycleBar.classList.toggle('is-paused', !!v.incident);
    const p = fast ? 1 : (c?.progress ?? 0);
    if (p + 0.001 < lastProgress) {
      // Döngü tamamlandı: geri sarmayı animasyonsuz yap, kısa parlama
      cycleFill.style.transition = 'none';
      cycleFill.style.transform = `scaleX(${p})`;
      void cycleFill.offsetWidth;
      cycleFill.style.transition = '';
      cycleBar.classList.remove('is-paid');
      void cycleBar.offsetWidth;
      cycleBar.classList.add('is-paid');
    } else {
      cycleFill.style.transform = `scaleX(${p})`;
    }
    lastProgress = p;
    const money = formatMoney(c ? v.income * c.seconds : 0);
    cycleBar.setAttribute('aria-label', fast ? tr.units.cycleFastAria : fill(tr.units.cycleAria, { secs: secsText(c?.seconds ?? 0), money }));
    cycleBar.setAttribute('aria-valuenow', String(Math.round(p * 100)));
  }

  // Dönüm noktasına ulaşınca yıldız parlar
  function starBurst() {
    stars.classList.remove('is-new');
    void stars.offsetWidth;
    stars.classList.add('is-new');
  }

  // Satın alma sonrası kısa görsel geri bildirim
  function pulse() {
    el.classList.remove('is-bought');
    void el.offsetWidth; // animasyonu yeniden başlat
    el.classList.add('is-bought');
  }

  update(view);
  return { el, update, pulse, starBurst };
}
