export const CARD_PRICES = {
  common: 10,
  rare: 30,
  epic: 100,
  legendary: 500
};

export const SHOP_ITEMS = {
  football: {
    id: 'football',
    name: '⚽ 足球',
    description: '下次开包一次性开出两张卡',
    price: 50,
    icon: '⚽'
  },
  drink: {
    id: 'drink',
    name: '🥤 饮料',
    description: '小幅提升稀有卡包刷新概率，持续 5 包',
    price: 80,
    icon: '🥤'
  },
  gold: {
    id: 'gold',
    name: '🪙 金币加成',
    description: '永久提升重复卡出售价格 50%',
    price: 150,
    icon: '🪙'
  }
};

export function calculateSellValue(rarity, sellMultiplier = 1) {
  return Math.floor((CARD_PRICES[rarity] || 0) * sellMultiplier);
}

export function sellDuplicateCards(state, players) {
  let totalCoins = 0;
  const sold = [];

  for (const rarity of ['common', 'rare', 'epic', 'legendary']) {
    for (const player of players[rarity] || []) {
      const count = state.cardCounts.get(player.id) || 0;
      if (count > 1) {
        const duplicates = count - 1;
        const value = calculateSellValue(rarity, state.sellMultiplier || 1) * duplicates;
        totalCoins += value;
        state.cardCounts.set(player.id, 1);
        sold.push({ name: player.name, rarity, duplicates, value });
      }
    }
  }

  if (totalCoins > 0) {
    state.coins = (state.coins || 0) + totalCoins;
    saveState(state);
  }

  return { totalCoins, sold };
}

export function buyItem(state, itemId) {
  const item = SHOP_ITEMS[itemId];
  if (!item) return { success: false, message: '道具不存在' };

  if ((state.coins || 0) < item.price) {
    return { success: false, message: '金币不足' };
  }

  state.coins -= item.price;

  if (itemId === 'gold') {
    state.sellMultiplier = (state.sellMultiplier || 1) + 0.5;
  } else {
    if (!state.items) state.items = [];
    state.items.push(itemId);
  }

  saveState(state);
  return { success: true, item };
}

function saveState(state) {
  try {
    localStorage.setItem('pixel-football-cards-state', JSON.stringify({
      collection: Array.from(state.collection),
      packsOpened: state.packsOpened,
      cardCounts: Object.fromEntries(state.cardCounts),
      coins: state.coins,
      items: state.items,
      sellMultiplier: state.sellMultiplier
    }));
  } catch {
    // ignore storage errors
  }
}
