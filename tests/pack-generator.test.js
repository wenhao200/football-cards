import { test } from 'node:test';
import assert from 'node:assert';
import { generatePackRarity, drawCard, getNextPack } from '../src/pack-generator.js';

const players = {
  common: [{ id: 'c001', name: 'Common' }],
  rare: [{ id: 'r001', name: 'Rare' }],
  epic: [{ id: 'e001', name: 'Epic' }],
  legendary: [{ id: 'l001', name: 'Legendary' }]
};

test('generatePackRarity produces correct distribution', () => {
  const counts = { common: 0, rare: 0, epic: 0, legendary: 0 };
  const seededRandom = (() => {
    let seed = 12345;
    return () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
  })();

  for (let i = 0; i < 10000; i++) {
    counts[generatePackRarity(seededRandom)]++;
  }

  assert.ok(counts.common > 6500, `common count too low: ${counts.common}`);
  assert.ok(counts.rare > 1500, `rare count too low: ${counts.rare}`);
  assert.ok(counts.epic > 500, `epic count too low: ${counts.epic}`);
  assert.ok(counts.legendary > 20, `legendary count too low: ${counts.legendary}`);
});

test('drawCard returns a card from correct rarity pool', () => {
  const card = drawCard('legendary', players);
  assert.strictEqual(card.id, 'l001');
});

test('getNextPack returns rarity and card', () => {
  const pack = getNextPack(players);
  assert.ok(['common', 'rare', 'epic', 'legendary'].includes(pack.rarity));
  assert.ok(pack.card);
});
