import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const positions = ['FW', 'MF', 'DF', 'GK'];
const positionNames = {
  FW: 'Striker',
  MF: 'Midfielder',
  DF: 'Defender',
  GK: 'Keeper'
};

function generateStats(position, rating) {
  const base = rating;
  switch (position) {
    case 'FW':
      return {
        pace: base + Math.floor(Math.random() * 10) - 2,
        shooting: base + Math.floor(Math.random() * 10),
        passing: base - Math.floor(Math.random() * 10),
        dribbling: base + Math.floor(Math.random() * 8),
        defense: base - 20 + Math.floor(Math.random() * 10),
        physical: base - 5 + Math.floor(Math.random() * 10)
      };
    case 'MF':
      return {
        pace: base - 2 + Math.floor(Math.random() * 10),
        shooting: base - 5 + Math.floor(Math.random() * 10),
        passing: base + Math.floor(Math.random() * 10),
        dribbling: base + Math.floor(Math.random() * 8),
        defense: base - 5 + Math.floor(Math.random() * 10),
        physical: base - 5 + Math.floor(Math.random() * 10)
      };
    case 'DF':
      return {
        pace: base - 5 + Math.floor(Math.random() * 10),
        shooting: base - 15 + Math.floor(Math.random() * 10),
        passing: base - 5 + Math.floor(Math.random() * 10),
        dribbling: base - 10 + Math.floor(Math.random() * 10),
        defense: base + Math.floor(Math.random() * 10),
        physical: base + Math.floor(Math.random() * 8)
      };
    case 'GK':
      return {
        pace: base - 15 + Math.floor(Math.random() * 10),
        shooting: base - 25 + Math.floor(Math.random() * 10),
        passing: base - 10 + Math.floor(Math.random() * 10),
        dribbling: base - 20 + Math.floor(Math.random() * 10),
        defense: base + Math.floor(Math.random() * 10),
        physical: base + Math.floor(Math.random() * 8)
      };
  }
}

function clampStats(stats) {
  const clamped = {};
  for (const [key, value] of Object.entries(stats)) {
    clamped[key] = Math.max(1, Math.min(99, value));
  }
  return clamped;
}

function generatePlayers(count, prefix, minRating, maxRating) {
  const players = [];
  for (let i = 1; i <= count; i++) {
    const id = `${prefix}${String(i).padStart(3, '0')}`;
    const position = positions[(i - 1) % positions.length];
    const rating = minRating + Math.floor(Math.random() * (maxRating - minRating + 1));
    const name = `Pixel ${positionNames[position]} ${String(i).padStart(2, '0')}`;
    const stats = clampStats(generateStats(position, rating));
    players.push({
      id,
      name,
      rating,
      position,
      nation: 'PIX',
      club: 'FCB',
      stats
    });
  }
  return players;
}

const data = {
  common: generatePlayers(50, 'c', 60, 69),
  rare: generatePlayers(40, 'r', 70, 79),
  epic: generatePlayers(30, 'e', 80, 89),
  legendary: generatePlayers(20, 'l', 90, 99)
};

await fs.writeFile(
  join(__dirname, '../../players.json'),
  JSON.stringify(data, null, 2)
);

console.log('Generated players.json with 140 players');
