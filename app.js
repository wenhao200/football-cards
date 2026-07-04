import { renderPack } from './src/pack-renderer.js';
import { generatePackRarity, drawCard } from './src/pack-generator.js';
import { initChargeSystem } from './src/charge-system.js';
import { createExplosion, createFireworks, createFallingFlowers, flashScreen } from './src/effects.js';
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

function updateStats(statsBar, state, players) {
  const progress = getCollectionProgress(state, players);
  statsBar.textContent = `已抽 ${state.packsOpened} 包   收藏 ${progress.collected} / ${progress.total}`;
}

function clearStage(stage) {
  stage.querySelectorAll('.pack').forEach(el => el.remove());
  stage.querySelectorAll('.card').forEach(el => el.remove());
}

async function openPack(stage, packElement, rarity, players, statsBar) {
  if (isOpening) return;
  isOpening = true;

  packElement.remove();
  const chargeFill = document.getElementById('charge-fill');
  if (chargeFill) {
    chargeFill.style.width = '0%';
    chargeFill.style.background = '#fff';
  }

  flashScreen(stage, explosionColors[rarity]);
  await createExplosion(stage, explosionColors[rarity], intensity[rarity]);

  stage.querySelectorAll('.pack').forEach(el => el.remove());

  const player = drawCard(rarity, players);
  const card = renderCard({ ...player, rarity });
  stage.appendChild(card);

  await revealCard(card, rarity);

  // Rarity-specific celebration effects
  if (rarity === 'epic' || rarity === 'legendary') {
    const colors = rarity === 'legendary'
      ? ['#ffd700', '#ff69b4', '#00ffff', '#ff4500', '#ffffff']
      : ['#9932cc', '#00ffff', '#ffffff', '#ff00ff'];
    await createFireworks(stage, colors, rarity === 'legendary' ? 8 : 5);
  }

  if (rarity === 'legendary') {
    await createFallingFlowers(stage, 3000);
  }

  const state = loadState();
  addToCollection(state, player.id);
  incrementPacksOpened(state);
  updateStats(statsBar, state, players);

  setTimeout(() => {
    stage.querySelectorAll('.pack').forEach(el => el.remove());
    stage.querySelectorAll('.card').forEach(el => el.remove());
    isOpening = false;
    startNewPack(stage, players, statsBar);
  }, rarity === 'legendary' ? 2500 : 1500);
}

function startNewPack(stage, players, statsBar) {
  if (isOpening) return;

  clearStage(stage);

  const rarity = generatePackRarity();
  const pack = renderPack(rarity);
  stage.appendChild(pack);

  const chargeFill = document.getElementById('charge-fill');
  initChargeSystem(pack, stage, chargeFill, () => {
    openPack(stage, pack, rarity, players, statsBar);
  });
}

async function init() {
  const stage = document.getElementById('game-stage');
  const statsBar = document.getElementById('stats-bar');
  const players = await loadPlayers();

  updateStats(statsBar, loadState(), players);
  startNewPack(stage, players, statsBar);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyC') {
      const state = loadState();
      showCollection(stage, state, players);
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
      const state = loadState();
      showCollection(stage, state, players);
    });
  }
}

init().catch(err => {
  console.error('Failed to initialize app:', err);
  document.getElementById('app').innerHTML += `<div style="color:#ff4444; text-align:center; margin-top:20px;">加载失败：${err.message}</div>`;
});
