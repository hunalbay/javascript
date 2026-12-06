import { h } from '../dom.js';
import { STAGES } from '../../data/stages/index.js';
import { getUnitViews } from '../../core/selectors.js';
import { createProduceButton } from '../components/produceButton.js';
import { createBuyModeToggle } from '../components/buyModeToggle.js';
import { createUnitRow } from '../components/unitRow.js';
import { createQuestCard } from '../components/questCard.js';
import { createAdButton } from '../components/adButton.js';
import { createStageScene } from '../components/stageScene.js';
import { createStageInfo } from '../components/stageInfo.js';
import { createPestLayer } from '../components/pestLayer.js';
import { createActiveEffects } from '../components/activeEffects.js';
import { createOfferLayer } from '../components/offerLayer.js';

/**
 * Fabrika ekranı: görev kartı + reklam düğmesi, aşama sahnesi, Üretim Yap,
 * ve görüntülenen aşamaya göre birim listesi (veya kilit/yakında kartı).
 * "Üretim Yap" hangi aşama görüntülenirse görüntülensin çalışır.
 */
export function createFactoryScreen({ game, onProduce, onBuy, onClaimQuest, onOpenQuests, onAd, onStage, onPest, onIncident, onOffer }) {
  const produce = createProduceButton({ onProduce });
  const questCard = createQuestCard({ onClaim: onClaimQuest, onOpen: onOpenQuests });
  const adButton = createAdButton({ minutes: game.config.adBoost.durationSeconds / 60, onPress: onAd });
  const scene = createStageScene({ onNavigate: onStage });
  const stageInfo = createStageInfo();
  const pests = createPestLayer({ onHit: (id) => onPest?.(id), escapeSeconds: game.config.pests.escapeSeconds });
  // Haşereler sahne görselinin ve etiketin üstünde, okların altında durur
  scene.el.insertBefore(pests.el, scene.el.querySelector('.scene__arrow'));
  const offer = createOfferLayer({ onTake: () => onOffer?.() });
  scene.el.insertBefore(offer.el, scene.el.querySelector('.scene__arrow'));
  const effects = createActiveEffects();
  scene.el.insertBefore(effects.el, scene.el.querySelector('.scene__arrow'));

  const toggle = createBuyModeToggle({
    modes: game.config.buyModes,
    current: game.buyMode,
    onChange: (mode) => {
      game.setBuyMode(mode);
      toggle.sync(game.buyMode);
      update();
    },
  });

  // Her oynanabilir aşamanın kendi birim listesi (bir kez kurulur)
  const rows = new Map();
  const lists = new Map();
  for (const stage of STAGES) {
    const stageRows = getUnitViews(game, stage.id).map((view) => {
      const row = createUnitRow(view, {
        onBuy: (unitId) => {
          const result = onBuy(unitId);
          if (!result?.ok) return;
          rows.get(unitId).pulse();
          if (result.newStars > 0) rows.get(unitId).starBurst();
        },
        onIncident: () => onIncident?.(),
      });
      rows.set(view.id, row);
      return row;
    });
    lists.set(stage.id, h('div', { class: 'unit-list', dataset: { stage: stage.id } }, stageRows.map((r) => r.el)));
  }

  const topStrip = h('div', { class: 'top-strip' }, [questCard.el, adButton.el]);
  const nodes = [topStrip, scene.el, produce.el, ...lists.values(), stageInfo.el];

  function update() {
    const statuses = game.stageStatuses();
    const currentId = game.currentStage;
    const status = statuses.find((s) => s.stage.id === currentId) ?? statuses[0];

    const viewed = status.stage.id;
    scene.update(statuses, viewed, game.state.units, game.stageAlerts());
    // Her aşamanın haşeresi ve habercisi yalnızca o aşamanın sahnesinde görünür
    pests.update(game.pests.filter((p) => (p.stage ?? viewed) === viewed), game.pestIncomeMultiplier(), status.playable);
    const o = game.offer;
    offer.update(o && (o.stage ?? viewed) === viewed ? o : null, status.playable);
    effects.update((key) => game.shopRemaining(key));

    const playable = status.playable;
    toggle.setEnabled(playable);
    stageInfo.el.hidden = playable;
    for (const [id, list] of lists) list.hidden = id !== status.stage.id;

    if (playable) {
      for (const view of getUnitViews(game, status.stage.id)) rows.get(view.id).update(view);
    } else {
      stageInfo.update(status, game.state);
    }

    questCard.update(game.activeQuests());
    adButton.update({ remaining: game.boostRemainingSeconds(), canExtend: game.canWatchAd(), mult: game.adMultiplier() });
  }

  return { nodes, produce, toggle, rows, questCard, adButton, scene, stageInfo, pests, offer, effects, update };
}
