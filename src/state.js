const STORAGE_KEY = 'pixel-football-cards-state';

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { collection: new Set(), packsOpened: 0, cardCounts: new Map() };
    const parsed = JSON.parse(raw);
    return {
      collection: new Set(parsed.collection),
      packsOpened: parsed.packsOpened || 0,
      cardCounts: new Map(Object.entries(parsed.cardCounts || {}))
    };
  } catch {
    return { collection: new Set(), packsOpened: 0, cardCounts: new Map() };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      collection: Array.from(state.collection),
      packsOpened: state.packsOpened,
      cardCounts: Object.fromEntries(state.cardCounts)
    }));
  } catch {
    // ignore storage errors
  }
}

export function addCardDraw(state, id) {
  state.collection.add(id);
  const current = state.cardCounts.get(id) || 0;
  state.cardCounts.set(id, current + 1);
  saveState(state);
}

export function getCardDrawCount(state, id) {
  return state.cardCounts.get(id) || 0;
}

export function incrementPacksOpened(state) {
  state.packsOpened += 1;
  saveState(state);
}

export function getCollectionProgress(state, players) {
  const total = Object.values(players).reduce((sum, pool) => sum + pool.length, 0);
  const collected = state.collection.size;
  return { collected, total, undiscovered: total - collected };
}
