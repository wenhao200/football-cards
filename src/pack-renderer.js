const PACK_STYLES = {
  common: { color: '#8b7355', glow: 'none', label: '普通包' },
  rare: { color: '#4169e1', glow: '0 0 10px #4169e1', label: '稀有包' },
  epic: { color: '#9932cc', glow: '0 0 15px #9932cc', label: '史诗包' },
  legendary: { color: '#ffd700', glow: '0 0 20px #ffd700', label: '传奇包' }
};

export function renderPack(rarity) {
  const style = PACK_STYLES[rarity];
  const pack = document.createElement('div');
  pack.className = `pack pack-${rarity}`;
  pack.dataset.rarity = rarity;
  pack.innerHTML = `
    <div class="pack-label">${style.label}</div>
    <div class="pack-seal"></div>
  `;
  pack.style.borderColor = style.color;
  pack.style.boxShadow = style.glow;
  return pack;
}
