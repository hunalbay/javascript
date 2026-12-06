import { describe, it, expect, vi, afterEach } from 'vitest';
import { connectCloud, withCloud } from '../src/systems/cloudSave.js';
import { createSaveStore, serializeSave } from '../src/systems/save.js';
import { createInitialState } from '../src/core/state.js';

const memoryStorage = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const brokenStorage = () => ({ getItem: () => null, setItem: () => { throw new Error('dolu'); }, removeItem: () => {} });

function fakeRef(initial = null) {
  const ref = { body: initial, writes: [], deleted: false, resolvers: [] };
  ref.get = async () => ({ exists: ref.body != null, data: () => ref.body });
  ref.set = (b) => {
    ref.writes.push(b);
    ref.body = b;
    return new Promise((r) => ref.resolvers.push(r));
  };
  ref.delete = async () => { ref.deleted = true; ref.body = null; };
  ref.finish = async () => { ref.resolvers.splice(0).forEach((r) => r()); await Promise.resolve(); await Promise.resolve(); };
  return ref;
}

const stateAt = (money, at) => {
  const s = createInitialState(0);
  s.money = money;
  s.lastSeen = at;
  return s;
};

afterEach(() => vi.useRealTimers());

describe('bulut kaydı (claude.ai)', () => {
  it('claude.ai dışında hiçbir şey yapmaz; yerel depo aynen kullanılır', async () => {
    expect(await connectCloud({ host: {} })).toBeNull();
    const local = createSaveStore({ storage: memoryStorage() });
    expect(withCloud(local, null)).toBe(local);
  });

  it('oyuncunun özel belgesini okur (data/users/<id>/save)', async () => {
    const paths = [];
    const ref = fakeRef({ text: 'X', savedAt: 5 });
    const host = { claude: { use: async (n) => (n === 'db' ? { doc: (p) => (paths.push(p), ref) } : { id: async () => 'u1' }) } };
    const cloud = await connectCloud({ host });
    expect(paths).toEqual(['data/users/u1/save']);
    expect(cloud.text).toBe('X');
  });

  it('oturum yoksa ya da cevap gelmezse null döner', async () => {
    expect(await connectCloud({ host: { claude: { use: async () => null } } })).toBeNull();
    const never = { claude: { use: () => new Promise(() => {}) } };
    expect(await connectCloud({ host: never, timeoutMs: 20 })).toBeNull();
  });

  it('açılışta yerel ve bulut kayıtlarından daha yeni olan yüklenir', () => {
    const storage = memoryStorage();
    const local = createSaveStore({ storage });
    local.save(stateAt(100, 0), 1_000);
    const newer = withCloud(local, { ref: fakeRef(), text: serializeSave(stateAt(999, 2_000), 2_000) });
    expect(newer.load({ now: 3_000 })).toMatchObject({ source: 'cloud', state: { money: 999 } });
    const older = withCloud(local, { ref: fakeRef(), text: serializeSave(stateAt(5, 500), 500) });
    expect(older.load({ now: 3_000 })).toMatchObject({ source: 'main', state: { money: 100 } });
    const broken = withCloud(local, { ref: fakeRef(), text: '{bozuk' });
    expect(broken.load({ now: 3_000 }).state.money).toBe(100);
  });

  it('telefon yerel kaydı sildiyse ilerleme buluttan gelir', () => {
    const fresh = createSaveStore({ storage: memoryStorage() });
    const store = withCloud(fresh, { ref: fakeRef(), text: serializeSave(stateAt(4242, 2_000), 2_000) });
    expect(store.load({ now: 3_000 })).toMatchObject({ source: 'cloud', state: { money: 4242 } });
  });

  it('kayıtlar buluta yazılır: aynı anda tek yazım, sık kayıtlar birleştirilir', async () => {
    vi.useFakeTimers();
    let t = 10_000;
    const ref = fakeRef();
    const store = withCloud(createSaveStore({ storage: memoryStorage() }), { ref, text: null }, { now: () => t, doc: { visibilityState: 'visible' } });
    store.save(stateAt(1, 0), t);
    expect(ref.writes).toHaveLength(1);
    t += 1_000;
    store.save(stateAt(2, 0), t);
    store.save(stateAt(3, 0), t);
    expect(ref.writes).toHaveLength(1); // ilki sürüyor
    await ref.finish();
    vi.advanceTimersByTime(8_000);
    expect(ref.writes).toHaveLength(2);
    expect(JSON.parse(ref.writes[1].text).state.money).toBe(3); // yalnızca son durum
    expect(ref.writes[1].savedAt).toBe(t);
  });

  it('sekme gizlenince beklemeden yazar', async () => {
    let t = 10_000;
    const ref = fakeRef();
    const doc = { visibilityState: 'visible' };
    const store = withCloud(createSaveStore({ storage: memoryStorage() }), { ref, text: null }, { now: () => t, doc });
    store.save(stateAt(1, 0), t);
    await ref.finish();
    t += 500;
    doc.visibilityState = 'hidden';
    store.save(stateAt(2, 0), t);
    expect(ref.writes).toHaveLength(2);
  });

  it('yerel depolama çalışmasa da bulut varken kayıt başarılı sayılır', () => {
    const store = withCloud(createSaveStore({ storage: brokenStorage() }), { ref: fakeRef(), text: null });
    expect(store.save(stateAt(1, 0), 50)).toMatchObject({ ok: true, cloudOnly: true });
  });

  it('kayıt silinince bulut belgesi de silinir', () => {
    const ref = fakeRef({ text: 'x', savedAt: 1 });
    const store = withCloud(createSaveStore({ storage: memoryStorage() }), { ref, text: 'x' });
    store.clear();
    expect(ref.deleted).toBe(true);
  });
});
