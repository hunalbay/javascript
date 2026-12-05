import { koyPests } from './koy.js';
import { ilcePests } from './ilce.js';
import { ilPests } from './il.js';

// Aşama kimliği → o aşamanın haşereleri. Haşeresi tanımlı olmayan aşamada Köy haşereleri çıkar.
const BY_STAGE = { koy: koyPests, ilce: ilcePests, il: ilPests };

export const pestsForStage = (stageId) => BY_STAGE[stageId] ?? koyPests;
export const findPestType = (id) => Object.values(BY_STAGE).flat().find((p) => p.id === id);
