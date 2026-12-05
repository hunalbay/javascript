import { koyPests } from './koy.js';
import { ilcePests } from './ilce.js';
import { ilPests } from './il.js';
import { bolgePests } from './bolge.js';
import { ulkePests } from './ulke.js';
import { dunyaPests } from './dunya.js';

// Aşama kimliği → o aşamanın haşereleri. Haşeresi tanımlı olmayan aşamada Köy haşereleri çıkar.
const BY_STAGE = { koy: koyPests, ilce: ilcePests, il: ilPests, bolge: bolgePests, ulke: ulkePests, dunya: dunyaPests };

export const pestsForStage = (stageId) => BY_STAGE[stageId] ?? koyPests;
export const findPestType = (id) => Object.values(BY_STAGE).flat().find((p) => p.id === id);
