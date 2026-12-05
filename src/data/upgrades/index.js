import { koyUpgrades } from './koy.js';
import { ilceUpgrades } from './ilce.js';
import { ilUpgrades } from './il.js';
import { bolgeUpgrades } from './bolge.js';
import { ulkeUpgrades } from './ulke.js';

export const UPGRADES = Object.freeze([...koyUpgrades, ...ilceUpgrades, ...ilUpgrades, ...bolgeUpgrades, ...ulkeUpgrades]);

const byId = new Map();
for (const u of UPGRADES) {
  if (byId.has(u.id)) throw new Error(`Yinelenen yükseltme kimliği: ${u.id}`);
  byId.set(u.id, u);
}
export const findUpgrade = (id) => byId.get(id);
