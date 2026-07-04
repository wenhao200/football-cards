const RARITY_PALETTES = {
  common: {
    primary: '#8b7355',
    secondary: '#6b5335',
    highlight: '#a89373',
    accent: '#5a4325',
    glow: 'rgba(139, 115, 85, 0.3)'
  },
  rare: {
    primary: '#4169e1',
    secondary: '#2149a1',
    highlight: '#6a9aff',
    accent: '#103070',
    glow: 'rgba(65, 105, 225, 0.4)'
  },
  epic: {
    primary: '#9932cc',
    secondary: '#59128c',
    highlight: '#d062ff',
    accent: '#39006c',
    glow: 'rgba(153, 50, 204, 0.5)'
  },
  legendary: {
    primary: '#ffd700',
    secondary: '#b8860b',
    highlight: '#ffec8b',
    accent: '#8b6508',
    glow: 'rgba(255, 215, 0, 0.6)'
  }
};

const POSITION_PALETTES = {
  FW: { skin: '#e8b896', shirt: '#e74c3c', shorts: '#ffffff', socks: '#e74c3c', hair: '#4a3728' },
  MF: { skin: '#e8b896', shirt: '#2ecc71', shorts: '#ffffff', socks: '#2ecc71', hair: '#4a3728' },
  DF: { skin: '#e8b896', shirt: '#3498db', shorts: '#ffffff', socks: '#3498db', hair: '#4a3728' },
  GK: { skin: '#e8b896', shirt: '#f1c40f', shorts: '#1a1a2e', socks: '#f1c40f', hair: '#4a3728' }
};

export function createPackSprite(rarity, size = 96) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size * 1.3;
  canvas.style.imageRendering = 'pixelated';
  canvas.style.imageRendering = 'crisp-edges';
  const ctx = canvas.getContext('2d');
  const p = RARITY_PALETTES[rarity] || RARITY_PALETTES.common;

  const s = size / 64;
  const w = canvas.width;
  const h = canvas.height;

  // Pack body
  ctx.fillStyle = p.primary;
  ctx.fillRect(8 * s, 12 * s, 48 * s, 64 * s);

  // Pack flap
  ctx.fillStyle = p.secondary;
  ctx.fillRect(8 * s, 12 * s, 48 * s, 20 * s);

  // Fold line
  ctx.fillStyle = p.accent;
  ctx.fillRect(8 * s, 32 * s, 48 * s, 2 * s);

  // Border
  ctx.strokeStyle = p.highlight;
  ctx.lineWidth = 3 * s;
  ctx.strokeRect(8 * s, 12 * s, 48 * s, 64 * s);

  // Center emblem based on rarity
  const ex = 32 * s;
  const ey = 52 * s;
  drawPackEmblem(ctx, rarity, ex, ey, 16 * s, p);

  // Glow effect for higher rarities
  if (rarity !== 'common') {
    ctx.shadowColor = p.highlight;
    ctx.shadowBlur = rarity === 'legendary' ? 20 * s : rarity === 'epic' ? 14 * s : 8 * s;
    ctx.strokeRect(8 * s, 12 * s, 48 * s, 64 * s);
    ctx.shadowBlur = 0;
  }

  // Sparkles for legendary/epic
  if (rarity === 'legendary' || rarity === 'epic') {
    ctx.fillStyle = p.highlight;
    const sparkles = rarity === 'legendary' ? 6 : 3;
    for (let i = 0; i < sparkles; i++) {
      const sx = (16 + Math.random() * 32) * s;
      const sy = (16 + Math.random() * 48) * s;
      ctx.fillRect(sx, sy, 2 * s, 2 * s);
    }
  }

  return canvas;
}

function drawPackEmblem(ctx, rarity, x, y, size, palette) {
  ctx.fillStyle = palette.highlight;
  const s = size / 16;

  switch (rarity) {
    case 'common':
      // Simple seal
      ctx.fillRect(x - 6 * s, y - 6 * s, 12 * s, 12 * s);
      ctx.fillStyle = palette.accent;
      ctx.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s);
      break;
    case 'rare':
      // Diamond/gem shape
      ctx.beginPath();
      ctx.moveTo(x, y - 8 * s);
      ctx.lineTo(x + 7 * s, y);
      ctx.lineTo(x, y + 8 * s);
      ctx.lineTo(x - 7 * s, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = palette.accent;
      ctx.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s);
      break;
    case 'epic':
      // Flame/rose shape
      ctx.fillRect(x - 4 * s, y - 8 * s, 8 * s, 14 * s);
      ctx.fillRect(x - 7 * s, y - 2 * s, 14 * s, 6 * s);
      ctx.fillStyle = palette.accent;
      ctx.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s);
      break;
    case 'legendary':
      // Crown
      ctx.fillRect(x - 8 * s, y + 2 * s, 16 * s, 5 * s);
      ctx.fillRect(x - 8 * s, y - 6 * s, 3 * s, 8 * s);
      ctx.fillRect(x + 5 * s, y - 6 * s, 3 * s, 8 * s);
      ctx.fillRect(x - 2 * s, y - 10 * s, 4 * s, 10 * s);
      ctx.fillStyle = palette.accent;
      ctx.fillRect(x - 1 * s, y - 12 * s, 2 * s, 2 * s);
      break;
    default:
      ctx.fillRect(x - 4 * s, y - 4 * s, 8 * s, 8 * s);
  }
}

export function createPlayerSprite(player, size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  canvas.style.imageRendering = 'pixelated';
  canvas.style.imageRendering = 'crisp-edges';
  const ctx = canvas.getContext('2d');
  const palette = POSITION_PALETTES[player.position] || POSITION_PALETTES.MF;

  const s = size / 32;

  // Background
  ctx.fillStyle = '#2a2a4a';
  ctx.fillRect(0, 0, size, size);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(8 * s, 28 * s, 16 * s, 3 * s);

  // Legs
  ctx.fillStyle = palette.skin;
  ctx.fillRect(12 * s, 20 * s, 3 * s, 7 * s);
  ctx.fillRect(17 * s, 20 * s, 3 * s, 7 * s);

  // Shorts
  ctx.fillStyle = palette.shorts;
  ctx.fillRect(11 * s, 18 * s, 10 * s, 5 * s);

  // Socks
  ctx.fillStyle = palette.socks;
  ctx.fillRect(12 * s, 25 * s, 3 * s, 3 * s);
  ctx.fillRect(17 * s, 25 * s, 3 * s, 3 * s);

  // Body/Shirt
  ctx.fillStyle = palette.shirt;
  ctx.fillRect(10 * s, 10 * s, 12 * s, 10 * s);

  // Arms based on position
  ctx.fillStyle = palette.skin;
  if (player.position === 'GK') {
    // Arms up for keeper
    ctx.fillRect(6 * s, 9 * s, 3 * s, 10 * s);
    ctx.fillRect(23 * s, 9 * s, 3 * s, 10 * s);
  } else if (player.position === 'FW') {
    // Arms forward/run pose
    ctx.fillRect(8 * s, 11 * s, 3 * s, 8 * s);
    ctx.fillRect(21 * s, 11 * s, 3 * s, 8 * s);
  } else {
    // Arms down
    ctx.fillRect(7 * s, 11 * s, 3 * s, 8 * s);
    ctx.fillRect(22 * s, 11 * s, 3 * s, 8 * s);
  }

  // Head
  ctx.fillStyle = palette.skin;
  ctx.fillRect(12 * s, 3 * s, 8 * s, 8 * s);

  // Hair
  ctx.fillStyle = palette.hair;
  ctx.fillRect(12 * s, 1 * s, 8 * s, 3 * s);
  ctx.fillRect(11 * s, 2 * s, 2 * s, 3 * s);
  ctx.fillRect(19 * s, 2 * s, 2 * s, 3 * s);

  // Eyes
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(14 * s, 6 * s, 1 * s, 2 * s);
  ctx.fillRect(17 * s, 6 * s, 1 * s, 2 * s);

  // Number on shirt
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = `${Math.floor(6 * s)}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(player.rating, 16 * s, 17 * s);

  return canvas;
}

export function createSilhouetteSprite(size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  canvas.style.imageRendering = 'pixelated';
  canvas.style.imageRendering = 'crisp-edges';
  const ctx = canvas.getContext('2d');
  const s = size / 32;

  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, size, size);

  // Question mark silhouette
  ctx.fillStyle = '#3a3a5a';
  ctx.fillRect(13 * s, 4 * s, 6 * s, 4 * s);
  ctx.fillRect(19 * s, 4 * s, 3 * s, 8 * s);
  ctx.fillRect(13 * s, 10 * s, 6 * s, 3 * s);
  ctx.fillRect(10 * s, 10 * s, 3 * s, 8 * s);
  ctx.fillRect(13 * s, 18 * s, 6 * s, 3 * s);
  ctx.fillRect(15 * s, 24 * s, 3 * s, 5 * s);

  return canvas;
}
