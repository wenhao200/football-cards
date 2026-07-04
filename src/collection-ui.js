import { renderCard } from './card-renderer.js';
import { getCardDrawCount } from './state.js';

const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary'];
const RARITY_LABELS = {
  common: '普通',
  rare: '稀有',
  epic: '史诗',
  legendary: '传奇'
};

export function showCollection(container, state, players) {
  // Remove existing overlay if any
  hideCollection(container);

  const allPlayers = RARITY_ORDER.flatMap(rarity => players[rarity].map(p => ({ ...p, rarity })));
  const progress = RARITY_ORDER.map(rarity => ({
    rarity,
    total: players[rarity].length,
    owned: players[rarity].filter(p => state.collection.has(p.id)).length
  }));

  const overlay = document.createElement('div');
  overlay.className = 'collection-overlay';
  overlay.id = 'collection-overlay';

  overlay.innerHTML = `
    <div class="collection-header">
      <button id="close-collection" class="collection-btn">← 返回开包</button>
      <div class="collection-title">
        <h2>🏆 球星卡回廊</h2>
        <p>已解锁 ${state.collection.size} / ${allPlayers.length} 张</p>
      </div>
      <div class="collection-progress">
        ${progress.map(p => `
          <div class="rarity-progress rarity-${p.rarity}">
            <span class="rarity-name">${RARITY_LABELS[p.rarity]}</span>
            <span class="rarity-count">${p.owned}/${p.total}</span>
            <div class="rarity-bar"><div class="rarity-fill" style="width:${(p.owned / p.total) * 100}%"></div></div>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="collection-filters">
      <button data-filter="all" class="active">全部</button>
      ${RARITY_ORDER.map(r => `<button data-filter="${r}">${RARITY_LABELS[r]}</button>
      `).join('')}
    </div>
    <div class="collection-grid" id="collection-grid"></div>
    <div class="collection-footer">
      <p>💡 提示：未抽到的卡片会以阴影形式显示，完成全部收藏即可解锁隐藏成就</p>
    </div>
  `;

  container.appendChild(overlay);

  const grid = overlay.querySelector('#collection-grid');
  renderGrid(grid, allPlayers, state.collection, 'all');

  overlay.querySelectorAll('.collection-filters button').forEach(btn => {
    btn.addEventListener('click', () => {
      overlay.querySelectorAll('.collection-filters button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderGrid(grid, allPlayers, state.collection, btn.dataset.filter);
    });
  });

  overlay.querySelector('#close-collection').addEventListener('click', () => {
    overlay.remove();
  });
}

function renderGrid(grid, allPlayers, collection, filter) {
  grid.innerHTML = '';
  const filtered = filter === 'all' ? allPlayers : allPlayers.filter(p => p.rarity === filter);

  for (const player of filtered) {
    const isOwned = collection.has(player.id);
    const cell = document.createElement('div');
    cell.className = `collection-cell ${isOwned ? 'owned' : 'missing'}`;

    if (isOwned) {
      const card = renderCard(player, true);
      card.style.position = 'static';
      card.style.transform = 'none';
      card.style.width = '100%';
      card.style.height = 'auto';
      card.style.aspectRatio = '100/140';
      cell.appendChild(card);

      const drawCount = getCardDrawCount(state, player.id);
      const countLabel = document.createElement('div');
      countLabel.className = 'cell-count';
      countLabel.textContent = `已抽 ${drawCount} 次`;
      cell.appendChild(countLabel);

      const nameLabel = document.createElement('div');
      nameLabel.className = 'cell-name';
      nameLabel.textContent = player.name;
      cell.appendChild(nameLabel);
    } else {
      const placeholderPlayer = {
        ...player,
        name: '???',
        nation: '?',
        club: '?',
        rating: '?'
      };
      const card = renderCard(placeholderPlayer, false);
      card.style.position = 'static';
      card.style.transform = 'none';
      card.style.width = '100%';
      card.style.height = 'auto';
      card.style.aspectRatio = '100/140';
      cell.appendChild(card);

      const lockedLabel = document.createElement('div');
      lockedLabel.className = 'cell-name locked';
      lockedLabel.textContent = '未解锁';
      cell.appendChild(lockedLabel);
    }

    grid.appendChild(cell);
  }
}

export function hideCollection(container) {
  const overlay = container.querySelector('#collection-overlay');
  if (overlay) overlay.remove();
}
