import { koy } from './koy.js';

// Aşama sırası. Yeni aşama eklemek = yeni veri dosyası + bu listeye eklemek.
// (İlçe, İl, Bölge, Ülke, Dünya ilerleyen adımlarda eklenecek.)
export const STAGES = Object.freeze([koy]);

const unitIndex = new Map();
for (const stage of STAGES) {
  for (const unit of stage.units) {
    if (unitIndex.has(unit.id)) throw new Error(`Yinelenen birim kimliği: ${unit.id}`);
    unitIndex.set(unit.id, { stage, unit });
  }
}

export const getStage = (id) => STAGES.find((s) => s.id === id);
export const findUnit = (unitId) => unitIndex.get(unitId);
export const allUnits = () => [...unitIndex.values()];
