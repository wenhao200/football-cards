const RARITY_COLORS = {
  common: '#808080',
  rare: '#4169e1',
  epic: '#9932cc',
  legendary: '#ffd700'
};

export function renderCard(player) {
  const card = document.createElement('div');
  card.className = `card card-${player.rarity || 'common'}`;
  card.style.borderColor = RARITY_COLORS[player.rarity || 'common'];
  card.innerHTML = `
    <div class="card-header">
      <span class="card-rating">${player.rating}</span>
      <span class="card-position">${player.position}</span>
    </div>
    <div class="card-avatar"></div>
    <div class="card-name">${player.name}</div>
    <div class="card-info">
      <span>${player.nation}</span>
      <span>${player.club}</span>
    </div>
    <div class="card-stats">
      ${renderStats(player.stats)}
    </div>
  `;
  return card;
}

function renderStats(stats) {
  if (!stats) return '';
  const labels = { pace: 'SPD', shooting: 'SHT', passing: 'PAS', dribbling: 'DRI', defense: 'DEF', physical: 'PHY' };
  return Object.entries(stats).map(([key, value]) => `
    <div class="stat">
      <span class="stat-label">${labels[key] || key}</span>
      <span class="stat-value">${value}</span>
    </div>
  `).join('');
}
