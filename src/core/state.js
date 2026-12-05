import { STAGES } from '../data/stages/index.js';

// Oyunun kaydedilebilir durumu. Yalnızca düz veri içerir (fonksiyon yok),
// böylece 4. adımda doğrudan JSON olarak kaydedilebilir.
export const STATE_VERSION = 1;

export function createInitialState(now = Date.now()) {
  const units = {};
  for (const stage of STAGES) for (const unit of stage.units) units[unit.id] = 0;

  return {
    version: STATE_VERSION,
    money: 0,
    totalEarned: 0,
    gems: 0, // elmas (oyun içinde kazanılır; gerçek parayla satın alma yok)
    units, // birim kimliği → seviye
    upgrades: [], // satın alınan yükseltme kimlikleri
    quests: { claimed: [] }, // ödülü alınmış görev kimlikleri
    boosts: { adEndsAt: 0 }, // 2x kazancın bittiği an (duvar saati, ms); 0 = yok
    stages: { current: 'koy', announced: ['koy'] },
    // Olay: active = { unitId, taps, required, startedAt } | null; nextAt = sıradaki olayın zamanı (0 = planlanmadı)
    incidents: { active: null, nextAt: 0 },
    // Market: kalıcı ürün seviyeleri ve süreli etkilerin bitiş anları (duvar saati, ms)
    shop: { levels: {}, ends: { potion: 0, bait: 0, steward: 0 } }, // görüntülenen aşama; açıldığı bildirilmiş aşamalar
    stats: {
      clicks: 0,
      clickEarned: 0,
      autoEarned: 0,
      unitsBought: 0,
      spent: 0,
      offlineEarned: 0,
      questsClaimed: 0,
      questEarned: 0,
      adsWatched: 0,
      pestsCleared: 0,
      pestEarned: 0,
      gemsEarned: 0,
      incidentsResolved: 0,
      incidentsAutoResolved: 0,
      gemsSpent: 0,
      shopPurchases: 0,
    },
    settings: {
      buyMode: 1, // 1 | 10 | 100 | 'max'
    },
    createdAt: now,
    lastSeen: now, // son kayıt anı (duvar saati); çevrimdışı süre buradan hesaplanır
  };
}
