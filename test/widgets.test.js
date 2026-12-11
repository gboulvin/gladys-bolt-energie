import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { resetPriceMemory } from '../src/devices/priceSensor.js';
import { setFetchImplementation } from '../src/market.js';
import { PRICE_OVERVIEW_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { fakeFetch, fakePayload } from './helpers.js';

const config = normalizeConfig();
const widget = WIDGETS[PRICE_OVERVIEW_WIDGET];
const getContent = (gladys) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

beforeEach(() => {
  resetPriceMemory();
  setFetchImplementation(fakeFetch(fakePayload(Date.now(), () => 100)));
});

test('the content is valid and its live tiles reference published features', async () => {
  const gladys = createFakeGladys();
  const content = await getContent(gladys);
  assert.deepEqual(validateWidgetContent(content), []);
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = content.components.filter((c) => c.type === 'value');
  assert.ok(tiles.length >= 2);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature));
  }
});

test('an unreachable service shows a danger status, the content stays valid', async () => {
  setFetchImplementation(async () => ({ ok: false, status: 500 }));
  const content = await getContent(createFakeGladys());
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].color, 'danger');
});

test('the refresh button updates the prices and answers a toast', async () => {
  const gladys = createFakeGladys();
  const toast = await widget.action(gladys, { actionKey: 'refresh', params: {}, config });
  assert.match(toast.en, /€\/kWh/);
  assert.ok(gladys.fake.states.length > 0);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }), /Unknown/);
});

test('refreshWidgets nudges every widget without throwing', () => {
  refreshWidgets(createFakeGladys());
});
