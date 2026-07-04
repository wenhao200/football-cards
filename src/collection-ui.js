import { renderCard } from './card-renderer.js';

const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary'];

export function showCollection(appElement, state, players) {
  const overlay = document.createElement('div');
  overlay.className = 'collection-overlay';
  overlay.id = 'collection-overlay';

  const allPlayers = RARITY_ORDER.flatMap(rarity => players[rarity].map(p => ({ ...p, rarity })));

  overlay.innerHTML = `
    <div class="collection-header">
      <button id="close-collection">← 返回</button>
      <span>我的收藏 ${state.collection.size} / ${allPlayers.length}</span>
    </div>
    <div class="collection-filters">
      <button data-filter="all">全部</button>
      <button data-filter="common">普通</button>
      <button data-filter="rare">稀有</button>
      <button data-filter="epic">史诗</button>
      <button data-filter="legendary">传奇</button>
    </div>
    <div class="collection-grid"></div>
  `;

  appElement.appendChild(overlay);

  const grid = overlay.querySelector('.collection-grid');
  renderGrid(grid, allPlayers, state.collection, 'all');

  overlay.querySelectorAll('.collection-filters button').forEach(btn => {
    btn.addEventListener('click', () => {
      renderGrid(grid, allPlayers, state.collection, btn.dataset.filter);
    });
  });

  overlay.querySelector('#close-collection').addEventListener('click', () => {
    overlay.remove();
  });
}

export function hideCollection(appElement) {
  const overlay = appElement.querySelector('#collection-overlay');
  if (overlay) overlay.remove();
}

function renderGrid(grid, allPlayers, collection, filter) {
  grid.innerHTML = '';
  const filtered = filter === 'all' ? allPlayers : allPlayers.filter(p => p.rarity === filter);

  for (const player of filtered) {
    const isOwned = collection.has(player.id);
    const cell = document.createElement('div');
    cell.className = `collection-cell ${isOwned ? 'owned' : 'missing'}`;

    if (isOwned) {
      const card = renderCard(player);
      card.style.position = 'static';
      card.style.transform = 'none';
      cell.appendChild(card);
    } else {
      cell.innerHTML = `
        <div class="card card-${player.rarity}" style="border-color: ${getRarityColor(player.rarity)}">
          <div class="card-avatar" style="background:#333"></div>
          <div class="card-name">???</div>
        </div>
      `;
    }

    grid.appendChild(cell);
  }
}

function getRarityColor(rarity) {
  const colors = { common: '#808080', rare: '#4169e1', epic: '#9932cc', legendary: '#ffd700' };
  return colors[rarity];
}
