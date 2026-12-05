import { koyScene } from './koy.js';
import { lockedScene } from './locked.js';

// Aşama kimliği → sahne SVG'si. Sahnesi olmayan aşamalar silüet sahneyle gösterilir.
const SCENES = { koy: koyScene };

export const sceneFor = (stageId, index = 1) => SCENES[stageId] ?? lockedScene(index);
export const hasScene = (stageId) => stageId in SCENES;
