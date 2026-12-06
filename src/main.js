import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components/hud.css';
import './styles/components/nav.css';
import './styles/components/screens.css';
import './styles/components/produce.css';
import './styles/components/units.css';
import './styles/components/modal.css';
import './styles/components/progression.css';
import './styles/components/scene.css';
import './styles/components/rooms.css';
import './styles/components/pests.css';
import './styles/components/incidents.css';
import './styles/components/market.css';
import './styles/components/prestige.css';

import { bootGame } from './core/boot.js';
import { createSaveStore } from './systems/save.js';
import { connectCloud, withCloud } from './systems/cloudSave.js';
import { createApp } from './ui/app.js';

async function start() {
  const root = document.getElementById('app');
  const local = createSaveStore();
  // Tarayıcıdan yerel kaydı yer açmak için silmemesini iste (destekleyen tarayıcılarda; sessizce yok sayılabilir)
  navigator.storage?.persist?.().catch(() => {});
  // claude.ai sayfasında kayıt hesaba bağlı bulut belgesinde de tutulur (telefonda yerel depolama silinebiliyor)
  let cloud = null;
  if (typeof window.claude?.use === 'function') {
    root.textContent = 'Kayıt yükleniyor…';
    cloud = await connectCloud();
    root.textContent = '';
  }
  const saveStore = withCloud(local, cloud);
  const { game, offline, load } = bootGame({ saveStore });
  const app = createApp(root, { game, saveStore, offline, load });

  // Yalnızca geliştirme sunucusunda: konsoldan durumu incelemek/denemek için.
  // Derlenmiş (yayın) sürümde bu blok tamamen çıkarılır.
  if (import.meta.env.DEV) window.__app = app;
}

start();
