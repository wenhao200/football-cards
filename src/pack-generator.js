const RARITY_WEIGHTS = [
  { rarity: 'common', weight: 70 },
  { rarity: 'rare', weight: 20 },
  { rarity: 'epic', weight: 9 },
  { rarity: 'legendary', weight: 1 }
];

export function generatePackRarity(random = Math.random) {
  const total = RARITY_WEIGHTS.reduce((sum, item) => sum + item.weight, 0);
  let roll = random() * total;
  for (const item of RARITY_WEIGHTS) {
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

export function getNextPack(players) {
  const rarity = generatePackRarity();
  const card = drawCard(rarity, players);
  return { rarity, card };
}
