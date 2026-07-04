import { renderPack } from './src/pack-renderer.js';
import { generatePackRarity, drawCard } from './src/pack-generator.js';
import { initChargeSystem } from './src/charge-system.js';
import { createExplosion, createFireworks, createFallingFlowers, flashScreen } from './src/effects.js';
import { renderCard } from './src/card-renderer.js';
import { revealCard } from './src/card-animation.js';
import { loadState, addCardDraw, incrementPacksOpened, getCollectionProgress } from './src/state.js';
import { showCollection } from './src/collection-ui.js';
import { SHOP_ITEMS, buyItem, sellDuplicateCards } from './src/shop.js';

const explosionColors = {
  common: '#8b7355',
  rare: '#4169e1',
  epic: '#9932cc',
  legendary: '#ffd700'
};

const intensity = { common: 1, rare: 1.5, epic: 2, legendary: 3 };

let isOpening = false;
let drinkBoostRemaining = 0;
let currentChargeSystem = null;

const RARITY_RANK = { common: 0, rare: 1, epic: 2, legendary: 3 };

async function loadPlayers() {
  const response = await fetch('./players.json');
  if (!response.ok) {
    throw new Error(`Failed to load players.json: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

function updateStats(statsBar, state, players) {
  const progress = getCollectionProgress(state, players);
  statsBar.textContent = `已抽 ${state.packsOpened} 包   收藏 ${progress.collected} / ${progress.total}`;
}

function updateCoinDisplay(state) {
  const coinDisplay = document.getElementById('coin-display');
  if (coinDisplay) {
    coinDisplay.textContent = `🪙 ${state.coins || 0}`;
  }
}

function clearStage(stage) {
  stage.querySelectorAll('.pack').forEach(el => el.remove());
  stage.querySelectorAll('.card').forEach(el => el.remove());
}

async function revealSingleCard(stage, rarity, players, index = 0, total = 1) {
  const player = drawCard(rarity, players);
  const card = renderCard({ ...player, rarity });

  // Center the card(s) in the stage
  const spacing = 140;
  const totalWidth = (total - 1) * spacing;
  const baseOffset = -totalWidth / 2 + index * spacing;
  card.style.left = '50%';
  card.style.top = '50%';
  card.style.transform = 'translate(-50%, -50%)';
  card.style.marginLeft = `${baseOffset}px`;
  card.style.margin = '0';

  stage.appendChild(card);

  await revealCard(card, rarity);

  // Add presentation pulse for epic/legendary cards only
  if (rarity === 'epic' || rarity === 'legendary') {
    card.classList.add('card-presenting');
  }

  const state = loadState();
  addCardDraw(state, player.id);
  return { player, rarity, card };
}

async function openPack(stage, packElement, rarity, players, statsBar) {
  if (isOpening) return;
  isOpening = true;

  // Disable charging while the card is being presented.
  if (currentChargeSystem) {
    currentChargeSystem.setEnabled(false);
  }

  packElement.remove();
  const chargeFill = document.getElementById('charge-fill');
  if (chargeFill) {
    chargeFill.style.width = '0%';
    chargeFill.style.background = '#fff';
  }

  const state = loadState();
  const useFootball = state.items && state.items.includes('football');

  flashScreen(stage, explosionColors[rarity]);
  await createExplosion(stage, explosionColors[rarity], intensity[rarity]);

  stage.querySelectorAll('.pack').forEach(el => el.remove());

  if (useFootball) {
    // Consume football and open two cards
    state.items.splice(state.items.indexOf('football'), 1);
    saveState(state);

    const card1 = await revealSingleCard(stage, rarity, players, 0, 2);
    const card2Rarity = generatePackRarity(Math.random, drinkBoostRemaining > 0);
    const card2 = await revealSingleCard(stage, card2Rarity, players, 1, 2);

    const highestRarity = RARITY_RANK[card2Rarity] > RARITY_RANK[rarity] ? card2Rarity : rarity;
    await playRarityEffects(stage, highestRarity);
  } else {
    await revealSingleCard(stage, rarity, players, 0, 1);
    await playRarityEffects(stage, rarity);
  }

  if (drinkBoostRemaining > 0) {
    drinkBoostRemaining -= 1;
  }

  const newState = loadState();
  incrementPacksOpened(newState);
  updateStats(statsBar, newState, players);
  updateCoinDisplay(newState);
  renderActiveItems(newState);

  setTimeout(() => {
    stage.querySelectorAll('.pack').forEach(el => el.remove());
    stage.querySelectorAll('.card').forEach(el => el.remove());
    isOpening = false;
    startNewPack(stage, players, statsBar);
  }, useFootball ? 3000 : 1500);
}

async function playRarityEffects(stage, rarity) {
  if (rarity === 'epic' || rarity === 'legendary') {
    const colors = rarity === 'legendary'
      ? ['#ffd700', '#ff69b4', '#00ffff', '#ff4500', '#ffffff']
      : ['#9932cc', '#00ffff', '#ffffff', '#ff00ff'];
    await createFireworks(stage, colors, rarity === 'legendary' ? 8 : 5);
  }

  if (rarity === 'legendary') {
    await createFallingFlowers(stage, 3000);
  }
}

function startNewPack(stage, players, statsBar) {
  if (isOpening) return;

  clearStage(stage);

  const state = loadState();
  const useDrink = state.items && state.items.includes('drink') && drinkBoostRemaining === 0;
  if (useDrink) {
    drinkBoostRemaining = 5;
    state.items.splice(state.items.indexOf('drink'), 1);
    saveState(state);
    renderActiveItems(state);
  }

  const rarity = generatePackRarity(Math.random, drinkBoostRemaining > 0);
  const pack = renderPack(rarity);
  stage.appendChild(pack);

  const chargeFill = document.getElementById('charge-fill');
  currentChargeSystem = initChargeSystem(pack, stage, chargeFill, () => {
    openPack(stage, pack, rarity, players, statsBar);
  });
  currentChargeSystem.setEnabled(true);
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
    // ignore
  }
}

function renderActiveItems(state) {
  const container = document.getElementById('active-items');
  if (!container) return;

  const items = [];
  if (drinkBoostRemaining > 0) items.push(`🥤 稀有提升 ×${drinkBoostRemaining}`);
  if ((state.items || []).includes('football')) items.push('⚽ 双开待使用');

  container.innerHTML = items.map(i => `<span class="active-item">${i}</span>`).join('');
}

function renderShop(state, players) {
  const shopItems = document.getElementById('shop-items');
  const coinDisplay = document.getElementById('coin-display');
  if (!shopItems) return;

  shopItems.innerHTML = Object.values(SHOP_ITEMS).map(item => `
    <div class="shop-item" data-item="${item.id}">
      <span class="shop-item-icon">${item.icon}</span>
      <div class="shop-item-info">
        <div class="shop-item-name">${item.name}</div>
        <div class="shop-item-desc">${item.description}</div>
      </div>
      <button class="shop-buy-btn" data-item="${item.id}">${item.price} 🪙</button>
    </div>
  `).join('');

  shopItems.querySelectorAll('.shop-buy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.item;
      const result = buyItem(state, itemId);
      if (result.success) {
        updateCoinDisplay(state);
        renderActiveItems(state);
        renderShop(state, players);
      } else {
        alert(result.message);
      }
    });
  });

  updateCoinDisplay(state);
}

async function init() {
  const stage = document.getElementById('game-stage');
  const statsBar = document.getElementById('stats-bar');
  const players = await loadPlayers();
  const state = loadState();

  updateStats(statsBar, state, players);
  updateCoinDisplay(state);
  renderActiveItems(state);
  renderShop(state, players);
  startNewPack(stage, players, statsBar);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyC') {
      const s = loadState();
      showCollection(stage, s, players);
    }
    if (e.code === 'KeyR') {
      if (confirm('确定要清空收藏进度吗？')) {
        localStorage.removeItem('pixel-football-cards-state');
        location.reload();
      }
    }
  });

  const collectionBtn = document.getElementById('collection-btn');
  if (collectionBtn) {
    collectionBtn.addEventListener('click', () => {
      const s = loadState();
      showCollection(stage, s, players);
    });
  }

  const shopToggle = document.getElementById('shop-toggle');
  const shopPanel = document.getElementById('shop-panel');
  const shopClose = document.getElementById('shop-close');
  if (shopToggle && shopPanel) {
    shopToggle.addEventListener('click', () => {
      shopPanel.classList.toggle('open');
    });
  }
  if (shopClose && shopPanel) {
    shopClose.addEventListener('click', () => {
      shopPanel.classList.remove('open');
    });
  }
}

init().catch(err => {
  console.error('Failed to initialize app:', err);
  document.getElementById('app').innerHTML += `<div style="color:#ff4444; text-align:center; margin-top:20px;">加载失败：${err.message}</div>`;
});
