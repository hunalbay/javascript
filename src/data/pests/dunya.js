// Dünya haşereleri (alanlar için bkz. koy.js). Altın böcek bütün aşamalarda ortaktır.
import { koyPests } from './koy.js';

const altinBocek = koyPests.find((p) => p.id === 'altin-bocek');

export const dunyaPests = [
  {
    id: 'dron',
    name: 'Başıboş Dron',
    weight: 40,
    hp: 1,
    lifetime: 10,
    speed: 1.6,
    swarm: 5,
    reward: { incomeSeconds: 4, clicks: 2 },
    swarmBonus: { gemChance: 0.15, gems: 1 },
  },
  {
    id: 'meteor',
    name: 'Meteor',
    weight: 30,
    hp: 4,
    lifetime: 10,
    speed: 1.8,
    reward: { incomeSeconds: 30, clicks: 14 },
  },
  {
    id: 'virus',
    name: 'Bilgisayar Virüsü',
    weight: 23,
    hp: 8,
    lifetime: 18,
    speed: 0.6,
    reward: { incomeSeconds: 120, clicks: 45 },
  },
  altinBocek,
];
