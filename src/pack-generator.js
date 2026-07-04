const RARITY_WEIGHTS = [
  { rarity: 'common', weight: 70 },
  { rarity: 'rare', weight: 20 },
  { rarity: 'epic', weight: 9 },
  { rarity: 'legendary', weight: 1 }
];

const BOOSTED_WEIGHTS = [
  { rarity: 'common', weight: 60 },
  { rarity: 'rare', weight: 25 },
  { rarity: 'epic', weight: 12 },
  { rarity: 'legendary', weight: 3 }
];

export function generatePackRarity(random = Math.random, drinkBoost = false) {
  const weights = drinkBoost ? BOOSTED_WEIGHTS : RARITY_WEIGHTS;
  const total = weights.reduce((sum, item) => sum + item.weight, 0);
  let roll = random() * total;
  for (const item of weights) {
    roll -= item.weight;
    if (roll <= 0) return item.rarity;
  }
  return 'common';
}

export function drawCard(rarity, players) {
  const pool = players[rarity];
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

export function getNextPack(players, drinkBoost = false) {
  const rarity = generatePackRarity(Math.random, drinkBoost);
  const card = drawCard(rarity, players);
  return { rarity, card };
}
