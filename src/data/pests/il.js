// İl haşereleri (alanlar için bkz. koy.js). Altın böcek bütün aşamalarda ortaktır.
import { koyPests } from './koy.js';

const altinBocek = koyPests.find((p) => p.id === 'altin-bocek');

export const ilPests = [
  {
    id: 'sinek',
    name: 'Karasinek',
    weight: 40,
    hp: 1,
    lifetime: 10,
    speed: 1.5,
    swarm: 5,
    reward: { incomeSeconds: 4, clicks: 2 },
    swarmBonus: { gemChance: 0.15, gems: 1 },
  },
  {
    id: 'yarasa',
    name: 'Yarasa',
    weight: 30,
    hp: 2,
    lifetime: 10,
    speed: 1.6,
    reward: { incomeSeconds: 20, clicks: 10 },
  },
  {
    id: 'iri-fare',
    name: 'İri Fare',
    weight: 23,
    hp: 5,
    lifetime: 16,
    speed: 0.8,
    reward: { incomeSeconds: 75, clicks: 30 },
  },
  altinBocek,
];
