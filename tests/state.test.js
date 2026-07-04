import { test } from 'node:test';
import assert from 'node:assert';
import { loadState, saveState, addCardDraw, getCardDrawCount, incrementPacksOpened, getCollectionProgress } from '../src/state.js';

test('loadState returns default when storage is empty', () => {
  global.localStorage = { getItem: () => null, setItem: () => {} };
  const state = loadState();
  assert.strictEqual(state.packsOpened, 0);
  assert.strictEqual(state.collection.size, 0);
  assert.strictEqual(state.cardCounts.size, 0);
});

test('addCardDraw tracks draw count and saves', () => {
  let saved = null;
  global.localStorage = {
    getItem: () => null,
    setItem: (key, value) => { saved = value; }
  };
  const state = loadState();
  addCardDraw(state, 'c001');
  assert.ok(state.collection.has('c001'));
  assert.strictEqual(getCardDrawCount(state, 'c001'), 1);
  addCardDraw(state, 'c001');
  assert.strictEqual(getCardDrawCount(state, 'c001'), 2);
  assert.ok(saved.includes('c001'));
});

test('getCollectionProgress returns correct counts', () => {
  global.localStorage = { getItem: () => null, setItem: () => {} };
  const state = loadState();
  const players = {
    common: [{ id: 'c001' }, { id: 'c002' }],
    rare: [{ id: 'r001' }],
    epic: [],
    legendary: []
  };
  addCardDraw(state, 'c001');
  addCardDraw(state, 'r001');
  const progress = getCollectionProgress(state, players);
  assert.strictEqual(progress.collected, 2);
  assert.strictEqual(progress.total, 3);
  assert.strictEqual(progress.undiscovered, 1);
});
