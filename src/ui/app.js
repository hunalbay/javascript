import { createNavigation } from '../core/navigation.js';
import { createGame } from '../core/game.js';
import { createGameLoop } from '../core/gameLoop.js';
import { formatMoney, formatRate, formatGems, formatNumber } from '../economy/numbers.js';
import { unitStars, supportMultiplier } from '../economy/formulas.js';
import { startAutosave } from '../systems/autosave.js';
import { tr } from '../i18n/tr.js';
import { fill } from '../i18n/format.js';
import { redeemGiftCode } from './components/giftPanel.js';
import { verifyGiftCode } from '../systems/giftCodes.js';
import { GIFT_PUBLIC_KEY } from '../data/giftKey.js';
import { h } from './dom.js';
import { createHud } from './components/hud.js';
import { createBottomNav } from './components/bottomNav.js';
import { openModal } from './components/modal.js';
import { icons } from '../assets/icons/index.js';
import { showOfflineModal } from './components/offlineModal.js';
import { createScreenHost } from './screens/index.js';
import { createFactoryScreen } from './screens/factory.js';
import { createMoreScreen } from './screens/more.js';
import { createQuestsScreen } from './screens/quests.js';
import { createUpgradesScreen } from './screens/upgrades.js';
import { createPrestigeScreen } from './screens/prestige.js';
import { showAdDialog } from './components/adDialog.js';
import { showWheelDialog } from './components/wheelDialog.js';
import { affordableUpgradeCount } from '../economy/upgrades.js';
import { isUnlocked } from '../economy/unlocks.js';
import { allUnits, findUnit } from '../data/stages/index.js';
import { findUpgrade } from '../data/upgrades/index.js';
import { createToaster } from './components/toast.js';
import { showStatsDialog } from './components/statsDialog.js';
import { showFinaleDialog } from './components/finaleDialog.js';
import { showDailyDialog } from './components/dailyDialog.js';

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
  {
    game = createGame(),
    saveStore = null,
    offline = null,
    load = null,
    autoStart = true,
    now = () => Date.now(),
    loopOptions = {},
    giftPublicKey = GIFT_PUBLIC_KEY, // testlerde sahte anahtar verilir
    verifyGift = verifyGiftCode,
  } = {},
) {
  const navigation = createNavigation();
  let lastSavedAt = load?.state ? load.state.lastSeen : null;

  const toaster = createToaster();

  const factory = createFactoryScreen({
    game,
    onStage: (id) => {
      if (game.viewStage(id)) loop.renderNow();
    },
    onBuy: (unitId) => {
      const unit = findUnit(unitId).unit;
      const before = unitStars(unit, game.state.units[unitId] ?? 0, game.config);
      const result = game.buy(unitId);
      if (!result.ok) return result;
      const level = game.state.units[unitId];
      const gained = unitStars(unit, level, game.config) - before;
      if (gained > 0) {
        const support = !(unit.baseIncome > 0);
        // Gelirli: bu alışta kazanılan çarpan; destek: ulaşılan toplam bonus çarpanı
        const mult = formatNumber(support ? supportMultiplier(level, game.config.support) : game.config.milestones.multiplier ** gained, { smallDecimals: 0 });
        toaster.show({ icon: unit.icon, title: tr.toasts.milestone, text: fill(support ? tr.toasts.supportText : tr.toasts.milestoneText, { name: unit.name, level, mult }), variant: 'gold' });
      }
      loop.renderNow();
      if (result.completed) {
        saveNow();
        showFinaleDialog(root, game.state);
      }
      return { ...result, newStars: gained };
    },
    onProduce: () => {
      const amount = game.click();
      loop.renderNow();
      return amount > 0 ? formatMoney(amount) : null;
    },
    onClaimQuest: (id) => claimQuest(id),
    onIncident: () => {
      const result = game.tapIncident();
      if (result.resolved) {
        toaster.show({ icon: 'check', title: tr.incidents.resolved, text: findUnit(result.unitId).unit.name, variant: 'success' });
        saveNow();
      }
      loop.renderNow();
      return result;
    },
    onPest: (id) => {
      const result = game.hitPest(id);
      if (!result.ok || !result.killed) return result;
      if (result.gems > 0) {
        toaster.show({ icon: 'gem', title: tr.toasts.gemsFound, text: `+${result.gems}`, variant: 'gold' });
      }
      loop.renderNow();
      return {
        ...result,
        text: result.money > 0 ? `+${formatMoney(result.money)}` : null,
        gemsText: result.gems > 0 ? `+${result.gems}` : null,
      };
    },
    onOpenQuests: () => navigation.go('quests'),
    onAd: () => (game.boostRemainingSeconds() > 0 ? openWheel() : watchAdAndSpin()),
    onOffer: () => {
      const r = game.takeOffer();
      loop.renderNow();
      if (!r.ok) return;
      showAdDialog(
        root,
        game.config,
        () => {
          const c = game.claimOffer();
          if (!c.ok) return;
          toaster.show({ icon: 'coin', title: tr.offer.toast, text: `+${formatMoney(c.amount)}`, variant: 'gold' });
          saveNow();
          loop.renderNow();
        },
        { mode: 'offer', amount: formatMoney(r.amount), offerMinutes: game.offerSeconds() / 60, onCancel: () => game.cancelOffer() },
      );
    },
  });

  // ——— Bereket Çarkı (reklam TEST SİMÜLASYONU) ———
  function openWheel(spin = null) {
    if (spin) factory.adButton.conceal(true);
    showWheelDialog(root, {
      game,
      spin,
      onSpinEnd: () => {
        factory.adButton.conceal(false);
        loop.renderNow();
      },
      onExtend: () =>
        showAdDialog(
          root,
          game.config,
          () => {
            game.watchAd();
            saveNow();
            loop.renderNow();
            openWheel();
          },
          { mode: 'extend', mult: game.adMultiplier() },
        ),
      onRespin: () =>
        showAdDialog(
          root,
          game.config,
          () => {
            const from = game.wheelIndex();
            const r = game.respinAd();
            if (!r.ok) return;
            saveNow();
            loop.renderNow();
            openWheel({ from, to: r.index });
          },
          { mode: 'respin' },
        ),
    });
  }

  function watchAdAndSpin() {
    showAdDialog(root, game.config, () => {
      const from = game.wheelIndex() ?? 0;
      const r = game.watchAd();
      if (!r.ok) return;
      saveNow();
      loop.renderNow();
      if (r.spun) openWheel({ from, to: r.index });
    });
  }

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
      if (result.ok) {
        toaster.show({ icon: 'upgrades', title: tr.toasts.upgradeBought, text: findUpgrade(id).name });
        loop.renderNow();
      }
      return result;
    },
  });

  const saveNow = () => {
    if (!saveStore) return { ok: false, error: 'no-store' };
    const result = saveStore.save(game.state, now());
    if (result.ok) lastSavedAt = result.savedAt;
    return result;
  };

  // ——— Günlük giriş ödülü ———
  function openDaily(onClose) {
    showDailyDialog(root, {
      game,
      onClose,
      onClaim: () => {
        const r = game.claimDaily();
        if (!r.ok) return r;
        const parts = [];
        if (r.gems > 0) parts.push(`+${r.gems} ${tr.daily.gemsWord}`);
        if (r.money > 0) parts.push(`+${formatMoney(r.money)}`);
        toaster.show({ icon: 'gift', title: tr.daily.toast, text: parts.join(' · '), variant: 'gold' });
        saveNow();
        loop.renderNow();
        return r;
      },
    });
  }

  const more = createMoreScreen({
    game,
    now,
    openDaily: () => openDaily(),
    saveNow,
    lastSavedAt: () => lastSavedAt,
    modalHost: root,
    buyShopItem: (id) => {
      const result = game.buyShopItem(id);
      if (!result.ok) return result;
      const text = result.money != null ? fill(tr.market.timeSkipGain, { money: formatMoney(result.money) }) : result.item.name;
      toaster.show({ icon: result.item.icon, title: tr.market.bought, text, variant: 'gold' });
      if (result.resolvedIncident) {
        toaster.show({ icon: 'steward', title: tr.market.stewardFixed, text: findUnit(result.resolvedIncident).unit.incident.title, variant: 'success' });
      }
      saveNow();
      loop.renderNow();
      return result;
    },
    redeemGift: async (code) => {
      const r = await redeemGiftCode(game, code, { verify: verifyGift, publicKey: giftPublicKey });
      if (r.ok) {
        toaster.show({ icon: 'gem', title: tr.gifts.toastTitle, text: r.message, variant: 'gold' });
        saveNow();
        loop.renderNow();
      }
      return r;
    },
    replaceState: (state) => {
      game.replaceState(state);
      seen = null; // yeni durumda eski bildirimleri tekrarlama
      factory.toggle.sync(game.buyMode);
      saveNow();
      loop.renderNow();
    },
  });

  // Satın alma miktarı düğmesi fabrika ekranında kurulur ama üst barda durur
  const hud = createHud({
    buyMode: factory.toggle,
    onStats: () => showStatsDialog(root, game, now()),
    onGems: () => {
      navigation.go('more');
      more.market.el.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
    },
  });

  const prestige = createPrestigeScreen({
    game,
    modalHost: root,
    onPrestige: () => {
      const result = game.prestige();
      if (!result.ok) return result;
      seen = null; // yeni turda eski bildirimleri tekrarlama
      const mult = formatNumber(game.prestigeInfo().multiplier, { smallDecimals: 1 });
      toaster.show({ icon: 'prestige', title: fill(tr.screens.prestige.toast, { country: game.prestigeInfo().country }), text: fill(tr.screens.prestige.toastText, { shares: result.gained, mult }), variant: 'gold' });
      saveNow();
      navigation.go('factory');
      loop.renderNow();
      return result;
    },
  });

  const host = createScreenHost(navigation, {
    factory: factory.nodes,
    prestige: prestige.nodes,
    upgrades: upgrades.nodes,
    quests: quests.nodes,
    more: more.nodes,
  });
  const nav = createBottomNav(navigation);

  // ——— Olay bildirimleri: bir önceki çizimle karşılaştırıp yalnızca YENİ olanları duyurur ———
  let seen = null;
  function announce() {
    const { state } = game;
    const completeQuests = new Set(game.activeQuests().filter((q) => q.complete).map((q) => q.quest.id));
    const unlockedUnits = new Set(allUnits().filter(({ unit }) => isUnlocked(state, unit)).map(({ unit }) => unit.id));
    const newStages = game.takeNewlyUnlockedStages();

    if (seen) {
      for (const q of game.activeQuests()) {
        if (q.complete && !seen.quests.has(q.quest.id)) {
          toaster.show({ icon: 'gift', title: tr.toasts.questComplete, text: q.quest.title, variant: 'success' });
        }
      }
      for (const { unit } of allUnits()) {
        if (unlockedUnits.has(unit.id) && !seen.units.has(unit.id)) {
          toaster.show({ icon: unit.icon, title: tr.toasts.unitUnlocked, text: unit.name });
        }
      }
    }
    for (const stage of newStages) {
      toaster.show({ icon: 'prestige', title: tr.toasts.stageUnlocked, text: stage.name, variant: 'gold' });
    }
    // Başarımlar: açılışta birden fazla birikmişse tek özet bildirimi, sonra her biri ayrı
    const earned = game.checkAchievements();
    if (earned.length > 1 && !seen) {
      const gems = earned.reduce((n, a) => n + a.reward.gems, 0);
      toaster.show({ icon: 'prestige', title: fill(tr.achievements.toastMany, { n: earned.length }), text: fill(tr.achievements.toastManyText, { gems }), variant: 'gold' });
    } else {
      for (const a of earned) {
        toaster.show({ icon: a.icon, title: tr.achievements.toast, text: fill(tr.achievements.toastText, { title: a.title, gems: a.reward.gems }), variant: 'gold' });
      }
    }
    if (earned.length) saveNow();
    seen = { quests: completeQuests, units: unlockedUnits };
  }

  // Ekranı oyun durumundan yeniden çizer; yalnızca değişen metinler güncellenir.
  function render() {
    announce();
    const { state } = game;
    const boost = game.boostMultiplier();
    hud.update({
      money: formatMoney(state.money),
      perSecond: formatRate(game.incomePerSecond()),
      gems: state.admin.infiniteGems ? '∞' : formatGems(state.gems),
      boost: boost > 1 ? `×${formatNumber(boost)}` : null,
    });
    factory.produce.setValue(formatMoney(game.clickValue()));
    factory.update();
    quests.update();
    upgrades.update();
    more.update();
    prestige.update();
    nav.setBadge('quests', game.activeQuests().filter((q) => q.complete).length);
    nav.setBadge('upgrades', affordableUpgradeCount(state));
    nav.setBadge('factory', state.incidents.active ? '!' : 0);
    nav.setBadge('more', game.dailyStatus().available ? '!' : 0);
    // Prestij: sıfırlama kârlı olunca işaret (ilk ustalar hazır veya yeni ustalar ≥ %25)
    const pi = game.prestigeInfo();
    nav.setBadge('prestige', pi.canPrestige && pi.profitable ? '!' : 0);
  }

  // Haşereler yalnızca sahne görünürken çıkar (Fabrika sekmesi, oynanabilir aşama, sekme açık)
  const pestsActive = () =>
    navigation.active === 'factory' &&
    game.stageStatuses().find((s) => s.stage.id === game.currentStage)?.playable === true &&
    (typeof document === 'undefined' || document.visibilityState !== 'hidden');

  const loop = createGameLoop({
    update: (dt) => {
      game.tick(dt);
      game.updatePests(dt, { active: pestsActive() });
      game.updateOffer(dt, { active: pestsActive() });
      const started = game.updateIncidents();
      if (started?.autoResolved) {
        toaster.show({ icon: 'steward', title: tr.incidents.autoResolved, text: started.unit.incident.title, variant: 'success' });
      } else if (started) {
        toaster.show({ icon: started.unit.icon, title: tr.incidents.started, text: started.unit.incident.title, variant: 'danger' });
        saveNow(); // yenileyerek olaydan kaçılamasın
      }
    },
    render,
    renderIntervalMs: game.config.loop.renderIntervalMs,
    ...loopOptions,
  });

  root.replaceChildren(hud.el, host.el, nav.el, toaster.el);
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

  // Açılış bildirimleri sırayla: kayıt sorunu → çevrimdışı kazanç → günlük ödül
  const steps = [];
  if (load?.error) {
    const text = load.source === 'backup' ? tr.load.recoveredFromBackup : tr.load.failed;
    steps.push((next) =>
      openModal(root, { title: tr.screens.more.saveSection, body: [h('p', { class: 'modal__text', text })], actions: [{ label: tr.dialog.close }], onClose: next }),
    );
  }
  if (offline?.notify) {
    // Pencere kapanınca çevrimdışında biriken haşereler sahneye çıkar.
    // Reklamla katlama: ×3, ardından "bir reklam daha" önerisiyle ×7 (TEST SİMÜLASYONU).
    steps.push((next) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (offline.pestGroups) game.spawnReturnPests(offline.pestGroups);
        saveNow();
        loop.renderNow();
        next();
      };
      const ladder = game.config.offline.adMultipliers ?? [];
      const adBase = game.offlineAdBase(offline.amount);
      const totalAt = (mult) => offline.amount + adBase * (mult - 1);
      const t = tr.offline;
      const watch = (from, to) =>
        showAdDialog(
          root,
          game.config,
          () => {
            game.grantOfflineAd(offline.amount, from, to);
            loop.renderNow();
            const after = ladder[ladder.indexOf(to) + 1];
            const body = [
              h('p', { class: 'modal__text', text: t.boostedText }),
              h('div', { class: 'reward' }, [
                h('span', { class: 'reward__icon', html: icons.coin }),
                h('span', { class: 'reward__amount', text: `+${formatMoney(totalAt(to))}` }),
              ]),
              after ? h('p', { class: 'modal__text offline__more', text: fill(t.moreOffer, { mult: after }) }) : null,
            ];
            const actions = after
              ? [
                  { label: t.enough, variant: 'ghost' },
                  { label: fill(t.moreButton, { mult: after }), variant: 'primary', keepOpen: true, onClick: () => watch(to, after) },
                ]
              : [{ label: t.collect, variant: 'primary' }];
            openModal(root, { title: fill(t.boostedTitle, { mult: to }), body, actions, onClose: finish });
          },
          { mode: 'offline', mult: to, amount: formatMoney(totalAt(to) - totalAt(from)), onCancel: finish },
        );
      showOfflineModal(root, offline, game.config, finish, { onAd: watch });
    });
  }
  if (autoStart && game.dailyStatus().available) steps.push((next) => openDaily(next));
  const runSteps = (i = 0) => steps[i]?.(() => runSteps(i + 1));
  runSteps();

  return { navigation, game, loop, hud, host, nav, factory, quests, upgrades, more, toaster, render, saveNow, autosave };
}
