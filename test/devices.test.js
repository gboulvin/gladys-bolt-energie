import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, findBlueprintByDevice } from '../src/devices/index.js';
import {
  CHEAP_PRICE_TRIGGER,
  TOMORROW_PRICES_TRIGGER,
  priceSensor,
  readPrices,
  resetPriceMemory,
} from '../src/devices/priceSensor.js';
import { setFetchImplementation } from '../src/market.js';
import { normalizeConfig } from '../src/config.js';
import { fakeFetch, fakePayload } from './helpers.js';

const NOW = Date.UTC(2026, 11, 11, 12, 7);
const config = normalizeConfig({ vat_percent: 0, cheap_threshold: 0.05 });

beforeEach(() => {
  resetPriceMemory();
  setFetchImplementation(fakeFetch(fakePayload(NOW, () => 100)));
});

test('Gladys accepts the discovery payload, features carry every required column', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  for (const feature of buildDiscoveredDevices(gladys, config)[0].features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.external_id} misses ${key}`);
    }
  }
});

test('the external id is built from the zone and routes back to the blueprint', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(device.external_id, gladys.externalIds('price', 'electricity-BE').device);
  assert.equal(findBlueprintByDevice(gladys, device, config), priceSensor);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'x' }, config), undefined);
});

test('readPrices publishes every state', async () => {
  const gladys = createFakeGladys();
  const { current, cheap } = await readPrices(gladys, config, { now: NOW });
  assert.equal(current.price, 0.1);
  assert.equal(cheap, false);
  assert.equal(gladys.fake.states.length, 6);
});

test('the cheap trigger fires on the transition only, not at the first read nor while cheap', async () => {
  const gladys = createFakeGladys();
  await readPrices(gladys, config, { now: NOW }); // first read: expensive
  assert.equal(gladys.fake.sceneEvents.length, 0);

  setFetchImplementation(fakeFetch(fakePayload(NOW, () => 10)));
  await readPrices(gladys, config, { now: NOW });
  const cheapEvents = gladys.fake.sceneEvents.filter((e) => e.key === CHEAP_PRICE_TRIGGER);
  assert.equal(cheapEvents.length, 1);
  assert.equal(cheapEvents[0].data.price, 0.01);

  await readPrices(gladys, config, { now: NOW });
  assert.equal(
    gladys.fake.sceneEvents.filter((e) => e.key === CHEAP_PRICE_TRIGGER).length,
    1,
    'still cheap: no new event',
  );
});

test('the tomorrow trigger fires when tomorrow’s prices show up', async () => {
  const gladys = createFakeGladys();
  setFetchImplementation(fakeFetch(fakePayload(NOW, () => 100, { tomorrow: false })));
  await readPrices(gladys, config, { now: NOW });
  setFetchImplementation(fakeFetch(fakePayload(NOW, () => 100)));
  await readPrices(gladys, config, { now: NOW, force: true });
  const events = gladys.fake.sceneEvents.filter((e) => e.key === TOMORROW_PRICES_TRIGGER);
  assert.equal(events.length, 1);
  assert.equal(events[0].data.average_price, 0.1);
});

test('the test_prices action reports the price in four languages', async () => {
  // The action reads the real clock: serve prices around it, not around NOW.
  setFetchImplementation(fakeFetch(fakePayload(Date.now(), () => 100)));
  const gladys = createFakeGladys();
  const message = await priceSensor.actions.test_prices(gladys, { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /€\/kWh/);
  }
});

test('an unreachable service with no cache is an error', async () => {
  setFetchImplementation(async () => ({ ok: false, status: 500 }));
  await assert.rejects(readPrices(createFakeGladys(), config, { now: NOW }), /500/);
});
