// Atölye panelleri: birim kimliği → SVG. Paneli olmayan birimler eski (portreli) satır düzeniyle görünür.
import { koyRooms } from './koy.js';
import { ilceRooms } from './ilce.js';
import { ilRooms } from './il.js';
import { bolgeRooms } from './bolge.js';
import { ulkeRooms } from './ulke.js';
import { dunyaRooms } from './dunya.js';

export const roomArt = { ...koyRooms, ...ilceRooms, ...ilRooms, ...bolgeRooms, ...ulkeRooms, ...dunyaRooms };
