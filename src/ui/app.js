import { createNavigation } from '../core/navigation.js';
import { createHud } from './components/hud.js';
import { createBottomNav } from './components/bottomNav.js';
import { createScreenHost } from './screens/index.js';

// Arayüzü kök elemana bağlar. Oyun durumu ve döngüsü 2. adımda buraya eklenecek.
export function createApp(root) {
  const navigation = createNavigation();
  const hud = createHud();
  const host = createScreenHost(navigation);
  const nav = createBottomNav(navigation);

  root.replaceChildren(hud.el, host.el, nav.el);
  return { navigation, hud, host, nav };
}
