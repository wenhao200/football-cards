const STORAGE_KEY = 'pixel-football-cards-state';

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { collection: new Set(), packsOpened: 0, cardCounts: new Map(), coins: 0, items: [], sellMultiplier: 1 };
    const parsed = JSON.parse(raw);
    return {
      collection: new Set(parsed.collection),
      packsOpened: parsed.packsOpened || 0,
      cardCounts: new Map(Object.entries(parsed.cardCounts || {})),
      coins: parsed.coins || 0,
      items: parsed.items || [],
      sellMultiplier: parsed.sellMultiplier || 1
    };
  } catch {
    return { collection: new Set(), packsOpened: 0, cardCounts: new Map(), coins: 0, items: [], sellMultiplier: 1 };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      collection: Array.from(state.collection),
      packsOpened: state.packsOpened,
      cardCounts: Object.fromEntries(state.cardCounts),
      coins: state.coins,
      items: state.items,
      sellMultiplier: state.sellMultiplier || 1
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

export function addCoins(state, amount) {
  state.coins = (state.coins || 0) + amount;
  saveState(state);
}

export function spendCoins(state, amount) {
  if ((state.coins || 0) < amount) return false;
  state.coins -= amount;
  saveState(state);
  return true;
}

export function addItem(state, itemId) {
  if (!state.items) state.items = [];
  state.items.push(itemId);
  saveState(state);
}

export function consumeItem(state, itemId) {
  if (!state.items) return false;
  const idx = state.items.indexOf(itemId);
  if (idx === -1) return false;
  state.items.splice(idx, 1);
  saveState(state);
  return true;
}

export function hasItem(state, itemId) {
  return (state.items || []).includes(itemId);
}

export function setSellMultiplier(state, multiplier) {
  state.sellMultiplier = multiplier;
  saveState(state);
}

export function getCollectionProgress(state, players) {
  const total = Object.values(players).reduce((sum, pool) => sum + pool.length, 0);
  const collected = state.collection.size;
  return { collected, total, undiscovered: total - collected };
}
