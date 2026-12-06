// Başarımlar: koşul sağlanınca kendiliğinden kazanılır ve bir kez elmas verir. Kalıcıdır (prestijde silinmez).
// Koşullar ortak sistemi kullanır (economy/unlocks.js); başarımlara özel türler:
//   { type: 'stat', stat, value }   istatistik sayacı (state.stats[stat])
//   { type: 'stars', value }        bütün birimlerdeki toplam yıldız (dönüm noktası)
//   { type: 'prestiges', value }    yeniden kuruluş sayısı
//   { type: 'dailyClaims', value }  alınan günlük ödül sayısı
// Gruplar arayüzde başlık olarak kullanılır. Elmas toplamı dengeye dahildir (tools/balance.js).
const a = (id, group, title, icon, goal, gems) => Object.freeze({ id, group, title, icon, goal: Object.freeze(goal), reward: Object.freeze({ gems }) });

// Not: kimlikler kayıtla eşleştiği için değiştirilmez (tik-10k = 5.000, tik-100k = 20.000 tıklama).
export const ACHIEVEMENTS = Object.freeze([
  a('tik-100', 'uretim', 'Isınma turu', 'factory', { type: 'clicks', value: 100 }, 1),
  a('tik-1k', 'uretim', 'Çalışkan eller', 'factory', { type: 'clicks', value: 1000 }, 1),
  a('tik-10k', 'uretim', 'Durmak yok', 'factory', { type: 'clicks', value: 5000 }, 2),
  a('tik-100k', 'uretim', 'Efsane usta', 'factory', { type: 'clicks', value: 20000 }, 3),

  a('kazanc-mn', 'kazanc', 'İlk milyon', 'coin', { type: 'totalEarned', value: 1e6 }, 1),
  a('kazanc-tn', 'kazanc', 'Trilyoner', 'coin', { type: 'totalEarned', value: 1e12 }, 1),
  a('kazanc-sp', 'kazanc', 'Sanayi devi', 'coin', { type: 'totalEarned', value: 1e24 }, 2),
  a('kazanc-ud', 'kazanc', 'Küresel servet', 'coin', { type: 'totalEarned', value: 1e36 }, 3),

  a('birim-100', 'birim', 'Kalabalık kadro', 'upgrades', { type: 'stat', stat: 'unitsBought', value: 100 }, 1),
  a('birim-1k', 'birim', 'Bin çalışan', 'upgrades', { type: 'stat', stat: 'unitsBought', value: 1000 }, 1),
  a('birim-5k', 'birim', 'Dev kadro', 'upgrades', { type: 'stat', stat: 'unitsBought', value: 5000 }, 2),
  a('yukseltme-25', 'birim', 'Yenilikçi', 'upgrades', { type: 'upgradesBought', value: 25 }, 1),
  a('yukseltme-60', 'birim', 'Teknoloji meraklısı', 'upgrades', { type: 'upgradesBought', value: 60 }, 1),

  a('yildiz-10', 'yildiz', 'Parlayan atölye', 'prestige', { type: 'stars', value: 10 }, 1),
  a('yildiz-50', 'yildiz', 'Yıldız yağmuru', 'prestige', { type: 'stars', value: 50 }, 1),
  a('yildiz-100', 'yildiz', 'Takımyıldız', 'prestige', { type: 'stars', value: 100 }, 2),
  a('yildiz-200', 'yildiz', 'Galaksi', 'prestige', { type: 'stars', value: 200 }, 3),

  a('hasere-50', 'temizlik', 'Böcek avcısı', 'bait', { type: 'stat', stat: 'pestsCleared', value: 50 }, 1),
  a('hasere-500', 'temizlik', 'İlaçlama ekibi', 'bait', { type: 'stat', stat: 'pestsCleared', value: 500 }, 1),
  a('hasere-2k', 'temizlik', 'Tertemiz fabrika', 'bait', { type: 'stat', stat: 'pestsCleared', value: 2000 }, 2),
  a('olay-5', 'temizlik', 'Sorun çözücü', 'steward', { type: 'stat', stat: 'incidentsResolved', value: 5 }, 1),
  a('olay-25', 'temizlik', 'Kriz yöneticisi', 'steward', { type: 'stat', stat: 'incidentsResolved', value: 25 }, 1),
  a('olay-75', 'temizlik', 'Soğukkanlı', 'steward', { type: 'stat', stat: 'incidentsResolved', value: 75 }, 2),

  a('gorev-25', 'sadakat', 'Görev adamı', 'quests', { type: 'stat', stat: 'questsClaimed', value: 25 }, 1),
  a('gorev-80', 'sadakat', 'Görev tamam', 'quests', { type: 'stat', stat: 'questsClaimed', value: 80 }, 2),
  a('reklam-10', 'sadakat', 'Çarkıfelek', 'wheel', { type: 'stat', stat: 'adsWatched', value: 10 }, 1),
  a('reklam-100', 'sadakat', 'Şans tanrıçası', 'wheel', { type: 'stat', stat: 'adsWatched', value: 100 }, 1),
  a('market-10', 'sadakat', 'Sadık müşteri', 'gem', { type: 'stat', stat: 'shopPurchases', value: 10 }, 1),
  a('gunluk-7', 'sadakat', 'Bir hafta', 'gift', { type: 'dailyClaims', value: 7 }, 1),
  a('gunluk-30', 'sadakat', 'Bir ay', 'gift', { type: 'dailyClaims', value: 30 }, 2),

  a('prestij-1', 'miras', 'Yeniden doğuş', 'prestige', { type: 'prestiges', value: 1 }, 3),
  a('prestij-5', 'miras', 'Hanedan', 'prestige', { type: 'prestiges', value: 5 }, 5),
]);

export const ACHIEVEMENT_GROUPS = Object.freeze(['uretim', 'kazanc', 'birim', 'yildiz', 'temizlik', 'sadakat', 'miras']);

const byId = new Map();
for (const x of ACHIEVEMENTS) {
  if (byId.has(x.id)) throw new Error(`Yinelenen başarım kimliği: ${x.id}`);
  byId.set(x.id, x);
}
export const findAchievement = (id) => byId.get(id);
