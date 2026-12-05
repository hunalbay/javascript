// Yönetici sayfasının yerel deposu. Gizli anahtar yalnızca bu tarayıcıda tutulur.
const KEY = 'fabrika-tycoon:admin:keys';
const HISTORY = 'fabrika-tycoon:admin:history';
const BACKUP_FORMAT = 'fabrika-tycoon-admin-key';

const validJwk = (j, priv) =>
  j && j.kty === 'EC' && j.crv === 'P-256' && typeof j.x === 'string' && typeof j.y === 'string' && (!priv || typeof j.d === 'string');

/** İki açık anahtar aynı mı? */
export const keysMatch = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y && a.crv === b.crv;

export function createAdminStore(storage = globalThis.localStorage) {
  const read = (k) => {
    try {
      return JSON.parse(storage.getItem(k));
    } catch {
      return null;
    }
  };
  const write = (k, v) => {
    try {
      storage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  };

  return {
    loadKeys() {
      const k = read(KEY);
      return k && validJwk(k.publicJwk) && validJwk(k.privateJwk, true) ? k : null;
    },
    saveKeys(keys) {
      if (!validJwk(keys?.publicJwk) || !validJwk(keys?.privateJwk, true)) throw new Error('Anahtar geçersiz.');
      if (!write(KEY, { publicJwk: keys.publicJwk, privateJwk: keys.privateJwk })) {
        throw new Error('Tarayıcı anahtarı kaydedemedi (gizli pencere olabilir).');
      }
    },
    clearKeys() {
      try {
        storage.removeItem(KEY);
      } catch {
        /* yok say */
      }
    },
    backupText() {
      return JSON.stringify({ format: BACKUP_FORMAT, ...this.loadKeys() }, null, 2);
    },
    parseBackup(text) {
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('Yedek okunamadı. Dosyanın tamamını yapıştırdığından emin ol.');
      }
      if (data?.format !== BACKUP_FORMAT || !validJwk(data.publicJwk) || !validJwk(data.privateJwk, true)) {
        throw new Error('Bu bir yönetici anahtarı yedeği değil.');
      }
      return { publicJwk: data.publicJwk, privateJwk: data.privateJwk };
    },
    history: () => (Array.isArray(read(HISTORY)) ? read(HISTORY) : []),
    addHistory(entry) {
      write(HISTORY, [...this.history(), entry].slice(-200));
    },
  };
}
