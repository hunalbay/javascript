import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components/hud.css';
import './styles/components/nav.css';
import './styles/components/screens.css';
import './styles/components/produce.css';
import './styles/components/units.css';

import { createApp } from './ui/app.js';

const app = createApp(document.getElementById('app'));

// Yalnızca geliştirme sunucusunda: konsoldan durumu incelemek/denemek için.
// Derlenmiş (yayın) sürümde bu blok tamamen çıkarılır.
if (import.meta.env.DEV) window.__app = app;
