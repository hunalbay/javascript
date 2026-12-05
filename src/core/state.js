// Oyunun kaydedilebilir durumu. Yalnızca düz veri içerir (fonksiyon yok),
// böylece 4. adımda doğrudan JSON olarak kaydedilebilir.
export const STATE_VERSION = 1;

export function createInitialState(now = Date.now()) {
  return {
    version: STATE_VERSION,
    money: 0,
    totalEarned: 0,
    stats: {
      clicks: 0,
      clickEarned: 0,
      autoEarned: 0,
    },
    createdAt: now,
  };
}
