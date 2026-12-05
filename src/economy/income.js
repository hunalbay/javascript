import { CONFIG } from '../data/config.js';

// Saniyelik otomatik gelir. 3. adımda üretim birimlerinin katkıları ve bonuslar
// buradan hesaplanacak; şu an henüz birim olmadığı için 0'dır.
export function incomePerSecond(_state, _config = CONFIG) {
  return 0;
}

// Tek bir "Üretim Yap" basışının değeri: taban + saniyelik gelirin belirli oranı.
// Tıklama geliri otomatik gelirden ayrı hesaplanır.
export function clickValue(state, config = CONFIG, ips = incomePerSecond(state, config)) {
  return config.click.base + config.click.incomeShare * ips;
}
