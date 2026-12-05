import { koyQuests } from './koy.js';
import { ilceQuests } from './ilce.js';
import { ilQuests } from './il.js';
import { bolgeQuests } from './bolge.js';
import { ulkeQuests } from './ulke.js';
import { dunyaQuests } from './dunya.js';

// Görev zinciri (aşama sırasıyla). Yeni aşamanın görevleri sona eklenir.
export const QUESTS = Object.freeze([...koyQuests, ...ilceQuests, ...ilQuests, ...bolgeQuests, ...ulkeQuests, ...dunyaQuests]);

const byId = new Map();
for (const q of QUESTS) {
  if (byId.has(q.id)) throw new Error(`Yinelenen görev kimliği: ${q.id}`);
  byId.set(q.id, q);
}
export const findQuest = (id) => byId.get(id);
