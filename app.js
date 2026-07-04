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

  // Ensure no stale pack remains and charge bar is reset before opening.
  packElement.remove();
  const chargeFill = document.getElementById('charge-fill');
  if (chargeFill) {
    chargeFill.style.width = '0%';
    chargeFill.style.background = '#fff';
  }

  flashScreen(stage, explosionColors[rarity]);
  await createExplosion(stage, explosionColors[rarity], intensity[rarity]);

  // Defensive: clear any leftover pack before showing the card.
  stage.querySelectorAll('.pack').forEach(el => el.remove());

  const player = drawCard(rarity, players);
  const card = renderCard({ ...player, rarity });
  stage.appendChild(card);

  await revealCard(card, rarity);

  const state = loadState();
  addToCollection(state, player.id);
  incrementPacksOpened(state);
  updateStats(statsBar, state, players);

  setTimeout(() => {
    // Fully clear stage before spawning the next pack.
    stage.querySelectorAll('.pack').forEach(el => el.remove());
    stage.querySelectorAll('.card').forEach(el => el.remove());
    isOpening = false;
    startNewPack(stage, players, statsBar);
  }, 1500);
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
