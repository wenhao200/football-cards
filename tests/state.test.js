import { test } from 'node:test';
import assert from 'node:assert';
import { loadState, saveState, addToCollection, incrementPacksOpened } from '../src/state.js';

test('loadState returns default when storage is empty', () => {
  global.localStorage = { getItem: () => null, setItem: () => {} };
  const state = loadState();
  assert.strictEqual(state.packsOpened, 0);
  assert.strictEqual(state.collection.size, 0);
});

test('addToCollection adds id and saves', () => {
  let saved = null;
  global.localStorage = {
    getItem: () => null,
    setItem: (key, value) => { saved = value; }
  };
  const state = loadState();
  addToCollection(state, 'c001');
  assert.ok(state.collection.has('c001'));
  assert.ok(saved.includes('c001'));
});
