import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import {
  CHEAP_PRICE_TRIGGER,
  TOMORROW_PRICES_TRIGGER,
  resetPriceMemory,
} from '../src/devices/priceSensor.js';
import { setFetchImplementation } from '../src/market.js';
import { normalizeConfig } from '../src/config.js';
import { fakeFetch, fakePayload } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ vat_percent: 0 });
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

beforeEach(() => {
  resetPriceMemory();
  // Real clock: the actions read "now" themselves.
  setFetchImplementation(fakeFetch(fakePayload(Date.now(), () => 100)));
});

test('refresh_prices returns only declared outputs', async () => {
  const outputs = await SCENE_ACTIONS.refresh_prices(createFakeGladys(), { fields: {}, config });
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'refresh_prices').outputs);
  assert.deepEqual(Object.keys(outputs).sort(), [...declared].sort());
  assert.equal(outputs.price, 0.1);
});

test('find_cheapest_window returns declared outputs, and found:false without data', async () => {
  const declared = keysOf(
    manifest.scene_actions.find((a) => a.key === 'find_cheapest_window').outputs,
  );
  const outputs = await SCENE_ACTIONS.find_cheapest_window(createFakeGladys(), {
    fields: { hours: 2 },
    config,
  });
  assert.equal(outputs.found, true);
  for (const key of Object.keys(outputs)) {
    assert.ok(declared.includes(key), `${key} is not a declared output`);
  }
  setFetchImplementation(fakeFetch({ unix_seconds: [], price: [] }));
  const none = await SCENE_ACTIONS.find_cheapest_window(createFakeGladys(), {
    fields: { hours: 2 },
    config,
  });
  assert.deepEqual(none, { found: false });
});

test('scene event data only carries keys the triggers declare', async () => {
  // The core drops any key outside `fields` and `variables`.
  const declaredKeys = (key) => {
    const trigger = manifest.scene_triggers.find((t) => t.key === key);
    return [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  };
  const gladys = createFakeGladys();
  const { readPrices } = await import('../src/devices/priceSensor.js');
  const cfg = normalizeConfig({ vat_percent: 0, cheap_threshold: 0.05 });
  // A fixed noon: without tomorrow, the fake payload stops at 22:00 UTC, so a
  // run between 22:00 and midnight UTC would find no current price.
  const now = Date.UTC(2026, 11, 11, 12, 7);
  setFetchImplementation(fakeFetch(fakePayload(now, () => 100, { tomorrow: false })));
  await readPrices(gladys, cfg, { now });
  setFetchImplementation(fakeFetch(fakePayload(now, () => 10)));
  await readPrices(gladys, cfg, { now, force: true });
  const fired = new Set(gladys.fake.sceneEvents.map((e) => e.key));
  assert.ok(fired.has(CHEAP_PRICE_TRIGGER) && fired.has(TOMORROW_PRICES_TRIGGER));
  for (const event of gladys.fake.sceneEvents) {
    for (const [key, value] of Object.entries(event.data)) {
      assert.ok(declaredKeys(event.key).includes(key), `${event.key}.${key} not declared`);
      assert.equal(typeof value === 'object', false);
    }
  }
});
