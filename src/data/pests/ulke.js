// Ülke haşereleri (alanlar için bkz. koy.js). Altın böcek bütün aşamalarda ortaktır.
import { koyPests } from './koy.js';

const altinBocek = koyPests.find((p) => p.id === 'altin-bocek');

export const ulkePests = [
  {
    id: 'guvercin',
    name: 'Güvercin',
    weight: 40,
    hp: 1,
    lifetime: 10,
    speed: 1.4,
    swarm: 5,
    reward: { incomeSeconds: 4, clicks: 2 },
    swarmBonus: { gemChance: 0.15, gems: 1 },
  },
  {
    id: 'robot-bocek',
    name: 'Robot Böcek',
    weight: 30,
    hp: 3,
    lifetime: 10,
    speed: 1.8,
    reward: { incomeSeconds: 25, clicks: 12 },
  },
  {
    id: 'kostebek',
    name: 'Köstebek',
    weight: 23,
    hp: 7,
    lifetime: 18,
    speed: 0.6,
    reward: { incomeSeconds: 100, clicks: 40 },
  },
  altinBocek,
];
