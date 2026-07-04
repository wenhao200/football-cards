import { renderPack } from './src/pack-renderer.js';
import { generatePackRarity, drawCard } from './src/pack-generator.js';
import { initChargeSystem } from './src/charge-system.js';
import { createExplosion, flashScreen } from './src/effects.js';
import { renderCard } from './src/card-renderer.js';
import { revealCard } from './src/card-animation.js';
import { loadState, addToCollection, incrementPacksOpened, getCollectionProgress } from './src/state.js';
import { showCollection } from './src/collection-ui.js';

const explosionColors = {
  common: '#8b7355',
  rare: '#4169e1',
  epic: '#9932cc',
  legendary: '#ffd700'
};

const intensity = { common: 1, rare: 1.5, epic: 2, legendary: 3 };

let isOpening = false;

async function loadPlayers() {
  const response = await fetch('./players.json');
  if (!response.ok) {
    throw new Error(`Failed to load players.json: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

function updateStats(appElement, state, players) {
  let stats = appElement.querySelector('.stats-bar');
  if (!stats) {
    stats = document.createElement('div');
    stats.className = 'stats-bar';
    appElement.appendChild(stats);
  }
  const progress = getCollectionProgress(state, players);
  stats.innerHTML = `已抽 ${state.packsOpened} 包   收藏 ${progress.collected} / ${progress.total}`;
}

function clearBoard(appElement) {
  appElement.querySelectorAll('.pack').forEach(el => el.remove());
  appElement.querySelectorAll('.card').forEach(el => el.remove());
}

async function openPack(appElement, packElement, rarity, players) {
  if (isOpening) return;
  isOpening = true;

  packElement.remove();

  flashScreen(appElement, explosionColors[rarity]);
  await createExplosion(appElement, explosionColors[rarity], intensity[rarity]);

  const player = drawCard(rarity, players);
  const card = renderCard({ ...player, rarity });
  card.style.left = '270px';
  card.style.top = '110px';
  appElement.appendChild(card);

  await revealCard(card, rarity);

  const state = loadState();
  addToCollection(state, player.id);
  incrementPacksOpened(state);
  updateStats(appElement, state, players);

  setTimeout(() => {
    isOpening = false;
    startNewPack(appElement, players);
  }, 1500);
}

function startNewPack(appElement, players) {
  if (isOpening) return;

  clearBoard(appElement);

  const rarity = generatePackRarity();
  const pack = renderPack(rarity);
  appElement.appendChild(pack);

  initChargeSystem(pack, appElement, () => {
    openPack(appElement, pack, rarity, players);
  });
}

async function init() {
  const app = document.getElementById('app');
  const players = await loadPlayers();

  updateStats(app, loadState(), players);
  startNewPack(app, players);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyC') {
      const state = loadState();
      showCollection(app, state, players);
    }
    if (e.code === 'KeyR') {
      if (confirm('确定要清空收藏进度吗？')) {
        localStorage.removeItem('pixel-football-cards-state');
        location.reload();
      }
    }
  });
}

init().catch(err => {
  console.error('Failed to initialize app:', err);
  document.getElementById('app').innerHTML += `<div style="color:#ff4444; text-align:center; margin-top:20px;">加载失败：${err.message}</div>`;
});
