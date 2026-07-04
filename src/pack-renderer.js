import { createPackSprite } from './pixel-art.js';

const PACK_LABELS = {
  common: '普通包',
  rare: '稀有包',
  epic: '史诗包',
  legendary: '传奇包'
};

const RARITY_GLOW = {
  common: 'none',
  rare: '0 0 12px #4169e1',
  epic: '0 0 18px #9932cc',
  legendary: '0 0 28px #ffd700'
};

export function renderPack(rarity) {
  const pack = document.createElement('div');
  pack.className = `pack pack-${rarity}`;
  pack.dataset.rarity = rarity;

  const sprite = createPackSprite(rarity, 80);
  sprite.className = 'pack-sprite';

  const label = document.createElement('div');
  label.className = 'pack-label';
  label.textContent = PACK_LABELS[rarity];

  pack.appendChild(sprite);
  pack.appendChild(label);

  pack.style.borderColor = getRarityColor(rarity);
  pack.style.boxShadow = RARITY_GLOW[rarity];

  return pack;
}

function getRarityColor(rarity) {
  const colors = {
    common: '#8b7355',
    rare: '#4169e1',
    epic: '#9932cc',
    legendary: '#ffd700'
  };
  return colors[rarity] || colors.common;
}
