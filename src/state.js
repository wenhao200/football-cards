const STORAGE_KEY = 'pixel-football-cards-state';

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { collection: new Set(), packsOpened: 0 };
    const parsed = JSON.parse(raw);
    return { collection: new Set(parsed.collection), packsOpened: parsed.packsOpened };
  } catch {
    return { collection: new Set(), packsOpened: 0 };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      collection: Array.from(state.collection),
      packsOpened: state.packsOpened
    }));
  } catch {
    // ignore storage errors
  }
}

export function addToCollection(state, id) {
  state.collection.add(id);
  saveState(state);
}

export function incrementPacksOpened(state) {
  state.packsOpened += 1;
  saveState(state);
}
