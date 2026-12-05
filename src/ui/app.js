import { createNavigation } from '../core/navigation.js';
import { createGame } from '../core/game.js';
import { createGameLoop } from '../core/gameLoop.js';
import { formatMoney, formatRate } from '../economy/numbers.js';
import { createHud } from './components/hud.js';
import { createBottomNav } from './components/bottomNav.js';
import { createScreenHost } from './screens/index.js';
import { createFactoryScreen } from './screens/factory.js';

// Arayüzü kök elemana bağlar ve oyun döngüsünü başlatır.
// `autoStart: false` testlerde döngüyü elle sürmek içindir.
export function createApp(root, { game = createGame(), autoStart = true, loopOptions = {} } = {}) {
  const navigation = createNavigation();
  const hud = createHud();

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
  });

  const host = createScreenHost(navigation, { factory: factory.nodes });
  const nav = createBottomNav(navigation);

  // Ekranı oyun durumundan yeniden çizer; yalnızca değişen metinler güncellenir.
  function render() {
    const { state } = game;
    hud.update({ money: formatMoney(state.money), perSecond: formatRate(game.incomePerSecond()) });
    factory.produce.setValue(formatMoney(game.clickValue()));
    factory.update();
  }

  const loop = createGameLoop({
    update: (dt) => game.tick(dt),
    render,
    renderIntervalMs: game.config.loop.renderIntervalMs,
    ...loopOptions,
  });

  root.replaceChildren(hud.el, host.el, nav.el);
  render();
  if (autoStart) loop.start();

  return { navigation, game, loop, hud, host, nav, factory, render };
}
