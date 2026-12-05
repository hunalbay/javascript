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
import { createApp } from './ui/app.js';

const saveStore = createSaveStore();
const { game, offline, load } = bootGame({ saveStore });
const app = createApp(document.getElementById('app'), { game, saveStore, offline, load });

// Yalnızca geliştirme sunucusunda: konsoldan durumu incelemek/denemek için.
// Derlenmiş (yayın) sürümde bu blok tamamen çıkarılır.
if (import.meta.env.DEV) window.__app = app;
