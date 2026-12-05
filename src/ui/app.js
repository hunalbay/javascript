import { createNavigation } from '../core/navigation.js';
import { createGame } from '../core/game.js';
import { createGameLoop } from '../core/gameLoop.js';
import { formatMoney, formatRate } from '../economy/numbers.js';
import { startAutosave } from '../systems/autosave.js';
import { tr } from '../i18n/tr.js';
import { h } from './dom.js';
import { createHud } from './components/hud.js';
import { createBottomNav } from './components/bottomNav.js';
import { openModal } from './components/modal.js';
import { showOfflineModal } from './components/offlineModal.js';
import { createScreenHost } from './screens/index.js';
import { createFactoryScreen } from './screens/factory.js';
import { createMoreScreen } from './screens/more.js';
import { createQuestsScreen } from './screens/quests.js';
import { createUpgradesScreen } from './screens/upgrades.js';
import { showAdDialog } from './components/adDialog.js';
import { affordableUpgradeCount } from '../economy/upgrades.js';

/**
 * Arayüzü kök elemana bağlar, oyun döngüsünü ve otomatik kaydı başlatır.
 * @param {HTMLElement} root
 * @param {object} opts
 *   game       createGame() sonucu (bootGame ile kayıttan yüklenmiş olabilir)
 *   saveStore  createSaveStore() sonucu; yoksa kayıt yapılmaz
 *   offline    bootGame'in çevrimdışı kazanç sonucu (pencere için)
 *   load       bootGame'in yükleme sonucu (hata bildirimi için)
 *   autoStart  false: döngü ve otomatik kayıt başlamaz (testler için)
 */
export function createApp(
  root,
  { game = createGame(), saveStore = null, offline = null, load = null, autoStart = true, now = () => Date.now(), loopOptions = {} } = {},
) {
  const navigation = createNavigation();
  const hud = createHud();
  let lastSavedAt = load?.state ? load.state.lastSeen : null;

  const factory = createFactoryScreen({
    game,
    stageId: 'koy',
    onBuy: (unitId) => {
      const result = game.buy(unitId);
      if (result.ok) loop.renderNow();
      return result;
    },
    onProduce: () => {
      const amount = game.click();
      loop.renderNow();
      return amount > 0 ? formatMoney(amount) : null;
    },
    onClaimQuest: (id) => claimQuest(id),
    onOpenQuests: () => navigation.go('quests'),
    onAd: () =>
      showAdDialog(root, game.config, () => {
        game.watchAd();
        saveNow();
        loop.renderNow();
      }),
  });

  function claimQuest(id) {
    const result = game.claimQuest(id);
    if (result.ok) loop.renderNow();
    return result;
  }

  const quests = createQuestsScreen({ game, onClaim: claimQuest });
  const upgrades = createUpgradesScreen({
    game,
    onBuy: (id) => {
      const result = game.buyUpgrade(id);
      if (result.ok) loop.renderNow();
      return result;
    },
  });

  const saveNow = () => {
    if (!saveStore) return { ok: false, error: 'no-store' };
    const result = saveStore.save(game.state, now());
    if (result.ok) lastSavedAt = result.savedAt;
    return result;
  };

  const more = createMoreScreen({
    game,
    now,
    saveNow,
    lastSavedAt: () => lastSavedAt,
    modalHost: root,
    replaceState: (state) => {
      game.replaceState(state);
      factory.toggle.sync(game.buyMode);
      saveNow();
      loop.renderNow();
    },
  });

  const host = createScreenHost(navigation, {
    factory: factory.nodes,
    upgrades: upgrades.nodes,
    quests: quests.nodes,
    more: more.nodes,
  });
  const nav = createBottomNav(navigation);

  // Ekranı oyun durumundan yeniden çizer; yalnızca değişen metinler güncellenir.
  function render() {
    const { state } = game;
    hud.update({ money: formatMoney(state.money), perSecond: formatRate(game.incomePerSecond()) });
    factory.produce.setValue(formatMoney(game.clickValue()));
    factory.update();
    quests.update();
    upgrades.update();
    more.update();
    nav.setBadge('quests', game.activeQuests().filter((q) => q.complete).length);
    nav.setBadge('upgrades', affordableUpgradeCount(state));
  }

  const loop = createGameLoop({
    update: (dt) => game.tick(dt),
    render,
    renderIntervalMs: game.config.loop.renderIntervalMs,
    ...loopOptions,
  });

  root.replaceChildren(hud.el, host.el, nav.el);
  render();

  let autosave = null;
  if (autoStart) {
    loop.start();
    if (saveStore) {
      autosave = startAutosave({
        game,
        saveStore,
        intervalMs: game.config.save.autosaveMs,
        now,
        onSave: (r) => {
          if (r.ok) lastSavedAt = r.savedAt;
        },
      });
    }
  }

  // Açılış bildirimleri: kayıt sorunu, ardından çevrimdışı kazanç
  if (load?.error) {
    const text = load.source === 'backup' ? tr.load.recoveredFromBackup : tr.load.failed;
    openModal(root, {
      title: tr.screens.more.saveSection,
      body: [h('p', { class: 'modal__text', text })],
      actions: [{ label: tr.dialog.close }],
      onClose: () => offline?.notify && showOfflineModal(root, offline, game.config),
    });
  } else if (offline?.notify) {
    showOfflineModal(root, offline, game.config);
  }

  return { navigation, game, loop, hud, host, nav, factory, quests, upgrades, more, render, saveNow, autosave };
}
