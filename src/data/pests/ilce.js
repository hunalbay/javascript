// İlçe haşereleri (alanlar için bkz. koy.js). Altın böcek Köy ile ortaktır.
import { koyPests } from './koy.js';

const altinBocek = koyPests.find((p) => p.id === 'altin-bocek');

export const ilcePests = [
  {
    id: 'hamam-bocegi',
    name: 'Hamam Böceği',
    weight: 50,
    hp: 1,
    lifetime: 11,
    speed: 1.2,
    reward: { incomeSeconds: 8, clicks: 4 },
  },
  {
    id: 'sican',
    name: 'Lağım Faresi',
    weight: 25,
    hp: 4,
    lifetime: 15,
    speed: 0.9,
    reward: { incomeSeconds: 60, clicks: 25 },
  },
  {
    id: 'guve',
    name: 'Güve',
    weight: 18,
    hp: 1,
    lifetime: 11,
    speed: 1.4,
    swarm: 4,
    reward: { incomeSeconds: 5, clicks: 2 },
    swarmBonus: { gemChance: 0.15, gems: 1 },
  },
  altinBocek,
];
