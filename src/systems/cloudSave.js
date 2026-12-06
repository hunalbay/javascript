// Bulut kaydı (yalnızca claude.ai paylaşım sayfasında): kayıt, oyuncunun hesabına bağlı özel bir
// belgede de tutulur. Telefon uygulamaları ve dosya görüntüleyiciler tarayıcı depolamasını
// (localStorage) her açılışta silebildiği için ilerleme orada kaybolmasın diye.
//
// Başka her yerde (yerel dosya, kendi sunucun) `window.claude` yoktur ve bu modül hiçbir şey yapmaz.
// Belge: data/users/<oyuncu>/save → { text: <serializeSave çıktısı>, savedAt }
// Bu yol oyuncuya özeldir; artifact sahibi dahil kimse başkasının kaydını okuyamaz.

import { parseSave, serializeSave } from './save.js';

const MIN_GAP_MS = 8_000; // iki bulut yazımı arasında en az bu kadar (sekme gizlenince beklemeden)

/** Bulut deposuna bağlanır; kullanılamıyorsa (claude.ai dışı, oturum yok, süre doldu) null. */
export async function connectCloud({ timeoutMs = 5_000, host = globalThis } = {}) {
  const claude = host.claude;
  if (typeof claude?.use !== 'function') return null;
  const attempt = (async () => {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = db && user ? await user.id() : null;
    if (!id) return null;
    const ref = db.doc(`data/users/${id}/save`);
    const snap = await ref.get();
    const body = snap.exists ? snap.data() : null;
    return { ref, text: typeof body?.text === 'string' ? body.text : null };
  })().catch(() => null);
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs));
  return Promise.race([attempt, timeout]);
}

/**
 * Yerel kayıt deposunu bulutla sarar:
 *  - load: yerel ve bulut kaydından hangisi daha yeniyse (savedAt) o açılır;
 *  - save: yerel kayda yazar, ardından bulutu günceller (aynı anda tek yazım, sık kayıtlar birleştirilir);
 *  - yerel depolama çalışmasa bile bulut varken kayıt başarılı sayılır.
 */
export function withCloud(local, cloud, { now = () => Date.now(), doc = globalThis.document, onError = () => {} } = {}) {
  if (!cloud) return local;
  let inflight = null;
  let pending = null;
  let lastPush = 0;
  let timer = null;

  const push = () => {
    timer = null;
    if (inflight || !pending) return;
    const body = pending;
    pending = null;
    lastPush = now();
    inflight = cloud.ref
      .set(body)
      .catch((err) => onError(err))
      .finally(() => {
        inflight = null;
        if (pending) schedule();
      });
  };
  const schedule = () => {
    if (inflight || timer) return;
    const hidden = doc?.visibilityState === 'hidden';
    const wait = hidden ? 0 : Math.max(0, lastPush + MIN_GAP_MS - now());
    if (wait === 0) push();
    else timer = setTimeout(push, wait);
  };

  return {
    ...local,
    cloud: true,
    load(opts = {}) {
      const res = local.load(opts);
      if (!cloud.text) return res;
      let remote;
      try {
        remote = { state: parseSave(cloud.text, opts), savedAt: JSON.parse(cloud.text).savedAt ?? 0 };
      } catch {
        return res; // bozuk bulut kaydı: yerel kayıtla devam
      }
      const localAt = res.state?.lastSeen ?? -1;
      return remote.savedAt > localAt ? { state: remote.state, source: 'cloud' } : res;
    },
    save(state, at = now()) {
      const res = local.save(state, at);
      state.lastSeen = at;
      pending = { text: serializeSave(state, at), savedAt: at };
      schedule();
      return res.ok ? res : { ok: true, savedAt: at, cloudOnly: true };
    },
    clear() {
      pending = null;
      cloud.ref.delete().catch((err) => onError(err));
      return local.clear();
    },
  };
}
