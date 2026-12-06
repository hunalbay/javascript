import { STAGES } from '../data/stages/index.js';
import { createPlayerId } from '../systems/giftCodes.js';

// Oyunun kaydedilebilir durumu. Yalnızca düz veri içerir (fonksiyon yok),
// böylece 4. adımda doğrudan JSON olarak kaydedilebilir.
export const STATE_VERSION = 1;

export function createInitialState(now = Date.now()) {
  const units = {};
  for (const stage of STAGES) for (const unit of stage.units) units[unit.id] = 0;

  return {
    version: STATE_VERSION,
    player: { id: createPlayerId() }, // oyuncu kodu (hediye kodları bu koda bağlanır)
    gifts: { redeemed: [] }, // kullanılmış hediye/yönetici kodlarının tekil kimlikleri
    admin: { infiniteGems: false, tuning: {} }, // yönetici kodu ile açılır: elmas azalmaz; tuning: haşere ayarları (çarpan)
    money: 0,
    totalEarned: 0,
    gems: 0, // elmas (oyun içinde kazanılır; gerçek parayla satın alma yok)
    units, // birim kimliği → seviye
    upgrades: [], // satın alınan yükseltme kimlikleri
    quests: { claimed: [], run: [] }, // claimed: ana ödülü alınmış görevler (kalıcı); run: bu turda ödülü alınanlar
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
      gemsGifted: 0,
      completedAt: 0, // oyunun tamamlandığı an (Küresel Patron ilk kez alındı); 0 = henüz değil
    },
    // Günlük ödül: son alındığı yerel gün (-1 = hiç), art arda gün sayısı, toplam alış
    daily: { lastDay: -1, streak: 0, claims: 0 },
    // Başarımlar: kazanılmış başarım kimlikleri (kalıcı; prestijde silinmez)
    achievements: [],
    // Prestij: miras hisseleri (kalıcı gelir çarpanı) ve kaç kez yeniden kurulduğu
    prestige: { shares: 0, resets: 0, v: 2 }, // shares = usta sayısı
    settings: {
      buyMode: 1, // 1 | 10 | 100 | 'max'
    },
    createdAt: now,
    lastSeen: now, // son kayıt anı (duvar saati); çevrimdışı süre buradan hesaplanır
  };
}
