import { createPlayerSprite, createSilhouetteSprite } from './pixel-art.js';

const RARITY_COLORS = {
  common: '#808080',
  rare: '#4169e1',
  epic: '#9932cc',
  legendary: '#ffd700'
};

export function renderCard(player, isOwned = true) {
  const card = document.createElement('div');
  card.className = `card card-${player.rarity || 'common'}`;
  card.style.borderColor = RARITY_COLORS[player.rarity || 'common'];

  const avatar = isOwned
    ? createPlayerSprite(player, 56)
    : createSilhouetteSprite(56);
  avatar.className = 'card-avatar-canvas';

  card.innerHTML = `
    <div class="card-header">
      <span class="card-rating">${player.rating}</span>
      <span class="card-position">${player.position}</span>
    </div>
    <div class="card-name">${isOwned ? player.name : '???'}</div>
    <div class="card-info">
      <span>${isOwned ? player.nation : '?'}</span>
      <span>${isOwned ? player.club : '?'}</span>
    </div>
    <div class="card-stats">
      ${renderStats(isOwned ? player.stats : null)}
    </div>
  `;

  const avatarContainer = document.createElement('div');
  avatarContainer.className = 'card-avatar';
  avatarContainer.appendChild(avatar);

  // Insert avatar after header
  const header = card.querySelector('.card-header');
  header.insertAdjacentElement('afterend', avatarContainer);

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
