import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

test('players.json has correct structure and counts', async () => {
  const data = JSON.parse(await fs.readFile(join(__dirname, '../players.json'), 'utf-8'));
  assert.strictEqual(data.common.length, 50);
  assert.strictEqual(data.rare.length, 40);
  assert.strictEqual(data.epic.length, 30);
  assert.strictEqual(data.legendary.length, 20);

  for (const rarity of ['common', 'rare', 'epic', 'legendary']) {
    for (const player of data[rarity]) {
      assert.ok(player.id, `Missing id in ${rarity}`);
      assert.ok(player.name, `Missing name in ${rarity}`);
      assert.ok(player.rating >= 1 && player.rating <= 99, `Invalid rating in ${rarity}`);
      assert.ok(['FW', 'MF', 'DF', 'GK'].includes(player.position), `Invalid position in ${rarity}`);
      assert.ok(player.stats, `Missing stats in ${rarity}`);
    }
  }
});
