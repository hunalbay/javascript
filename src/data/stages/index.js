import { koy } from './koy.js';
import { ilce } from './ilce.js';
import { il } from './il.js';
import { bolge } from './bolge.js';
import { ulke } from './ulke.js';
import { dunya } from './dunya.js';
import { ROADMAP } from './roadmap.js';

// Oynanabilir aşamalar (birimleri olanlar). Ekonomi yalnızca bunları hesaplar.
// Yeni aşama eklemek = yeni veri dosyası + bu listeye eklemek (+ ROADMAP'ten çıkarmak).
export const STAGES = Object.freeze([koy, ilce, il, bolge, ulke, dunya]);

// Bütün aşamaların sırası: oynanabilirler + yol haritasındakiler. Geçiş ekranı bunu kullanır.
export const STAGE_ORDER = Object.freeze([
  ...STAGES.map((s) => ({ ...s, playable: true })),
  ...ROADMAP.map((s) => ({ ...s, playable: false, units: [] })),
]);

const unitIndex = new Map();
for (const stage of STAGES) {
  for (const unit of stage.units) {
    if (unitIndex.has(unit.id)) throw new Error(`Yinelenen birim kimliği: ${unit.id}`);
    unitIndex.set(unit.id, { stage, unit });
  }
}

export const getStage = (id) => STAGE_ORDER.find((s) => s.id === id);
export const findUnit = (unitId) => unitIndex.get(unitId);
export const allUnits = () => [...unitIndex.values()];
