import { h } from '../dom.js';
import { getStage } from '../../data/stages/index.js';
import { getUnitViews } from '../../core/selectors.js';
import { createProduceButton } from '../components/produceButton.js';
import { createBuyModeToggle } from '../components/buyModeToggle.js';
import { createUnitRow } from '../components/unitRow.js';
import { createQuestCard } from '../components/questCard.js';
import { createAdButton } from '../components/adButton.js';
import { screenHeader } from './index.js';

// Fabrika ekranı: aşama başlığı, Üretim Yap, satın alma miktarı ve birim listesi.
export function createFactoryScreen({ game, stageId, onProduce, onBuy, onClaimQuest, onOpenQuests, onAd }) {
  const stage = getStage(stageId);
  const produce = createProduceButton({ onProduce });
  const questCard = createQuestCard({ onClaim: onClaimQuest, onOpen: onOpenQuests });
  const adButton = createAdButton({ minutes: game.config.adBoost.durationSeconds / 60, onPress: onAd });
  const topStrip = h('div', { class: 'top-strip' }, [questCard.el, adButton.el]);

  const toggle = createBuyModeToggle({
    modes: game.config.buyModes,
    current: game.buyMode,
    onChange: (mode) => {
      game.setBuyMode(mode);
      toggle.sync(game.buyMode);
      update();
    },
  });

  const rows = new Map();
  for (const view of getUnitViews(game, stageId)) {
    rows.set(
      view.id,
      createUnitRow(view, {
        onBuy: (unitId) => {
          const result = onBuy(unitId);
          if (result?.ok) rows.get(unitId).pulse();
        },
      }),
    );
  }

  const list = h('div', { class: 'unit-list' }, [...rows.values()].map((r) => r.el));

  const nodes = [topStrip, screenHeader(stage.name, stage.subtitle), produce.el, toggle.el, list];

  function update() {
    for (const view of getUnitViews(game, stageId)) rows.get(view.id).update(view);
    questCard.update(game.activeQuests());
    adButton.update({ remaining: game.boostRemainingSeconds(), canExtend: game.canWatchAd() });
  }

  return { nodes, produce, toggle, rows, questCard, adButton, update };
}
