// Sekme durumu: arayüzden bağımsız, test edilebilir küçük bir durum kabı.

export const TAB_IDS = Object.freeze(['factory', 'upgrades', 'quests', 'prestige', 'more']);

export function createNavigation(initial = TAB_IDS[0]) {
  if (!TAB_IDS.includes(initial)) {
    throw new Error(`Bilinmeyen sekme: ${initial}`);
  }
  let active = initial;
  const listeners = new Set();

  return {
    get active() {
      return active;
    },
    go(tabId) {
      if (!TAB_IDS.includes(tabId) || tabId === active) return false;
      const previous = active;
      active = tabId;
      listeners.forEach((fn) => fn(active, previous));
      return true;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
