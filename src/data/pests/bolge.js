// Bölge haşereleri (alanlar için bkz. koy.js). Altın böcek bütün aşamalarda ortaktır.
import { koyPests } from './koy.js';

const altinBocek = koyPests.find((p) => p.id === 'altin-bocek');

export const bolgePests = [
  {
    id: 'sivrisinek',
    name: 'Sivrisinek',
    weight: 40,
    hp: 1,
    lifetime: 10,
    speed: 1.6,
    swarm: 5,
    reward: { incomeSeconds: 4, clicks: 2 },
    swarmBonus: { gemChance: 0.15, gems: 1 },
  },
  {
    id: 'marti',
    name: 'Martı',
    weight: 30,
    hp: 2,
    lifetime: 10,
    speed: 1.7,
    reward: { incomeSeconds: 20, clicks: 10 },
  },
  {
    id: 'pas-bocegi',
    name: 'Pas Böceği',
    weight: 23,
    hp: 6,
    lifetime: 18,
    speed: 0.7,
    reward: { incomeSeconds: 90, clicks: 35 },
  },
  altinBocek,
];
