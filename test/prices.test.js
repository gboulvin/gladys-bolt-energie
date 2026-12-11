import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  allInPrice,
  cheapestWindow,
  currentAndNext,
  dayStats,
  fetchSlots,
  hasTomorrow,
  parseSlots,
} from '../src/prices.js';
import { normalizeConfig } from '../src/config.js';
import { fakeFetch, fakePayload } from './helpers.js';

const NOW = Date.UTC(2026, 11, 11, 12, 7); // 12:07 UTC
const config = normalizeConfig();

test('allInPrice adds margin and costs, then VAT', () => {
  const c = normalizeConfig({ supplier_margin: 0.02, extra_costs: 0.1, vat_percent: 21 });
  assert.ok(Math.abs(allInPrice(0.08, c) - 0.2 * 1.21) < 1e-9);
  // A negative market price lowers the total but is never clamped.
  assert.ok(allInPrice(-0.05, normalizeConfig({ vat_percent: 0 })) < 0);
});

test('parseSlots converts EUR/MWh to EUR/kWh and drops null prices', () => {
  const slots = parseSlots({ unix_seconds: [0, 900, 1800], price: [100, null, -20] });
  assert.deepEqual(
    slots.map((s) => s.market),
    [0.1, -0.02],
  );
  assert.equal(slots[0].end, 900);
  assert.throws(() => parseSlots({ unix_seconds: [1], price: [] }));
});

test('fetchSlots queries the zone and fails on an HTTP error', async () => {
  const calls = [];
  const slots = await fetchSlots('NL', {
    fetchImpl: fakeFetch(fakePayload(NOW), calls),
    now: NOW,
  });
  assert.match(calls[0], /bzn=NL/);
  assert.ok(slots.length > 0);
  await assert.rejects(
    fetchSlots('BE', { fetchImpl: async () => ({ ok: false, status: 503 }), now: NOW }),
    /503/,
  );
});

test('currentAndNext picks the covering slot and its successor', () => {
  const slots = parseSlots(fakePayload(NOW, (i) => i));
  const { current, next } = currentAndNext(slots, normalizeConfig({ vat_percent: 0 }), NOW);
  assert.ok(current.start <= NOW / 1000 && NOW / 1000 < current.end);
  assert.equal(next.start, current.end);
  assert.deepEqual(currentAndNext([], config, NOW), { current: null, next: null });
});

test('dayStats and hasTomorrow', () => {
  const c = normalizeConfig({ vat_percent: 0 });
  const slots = parseSlots(fakePayload(NOW, () => 100));
  assert.deepEqual(dayStats(slots, c, NOW), { min: 0.1, max: 0.1, avg: 0.1 });
  assert.ok(hasTomorrow(slots, NOW));
  const noTomorrow = parseSlots(fakePayload(NOW, () => 100, { tomorrow: false }));
  assert.equal(hasTomorrow(noTomorrow, NOW), false);
});

test('cheapestWindow finds the cheapest run of consecutive hours', () => {
  const c = normalizeConfig({ vat_percent: 0 });
  const nowSlot = Math.floor(NOW / 1000 / 900);
  const slots = parseSlots({
    unix_seconds: Array.from({ length: 48 }, (_, i) => (nowSlot + i) * 900),
    // Expensive, except 4 cheap slots (one hour) starting at index 20.
    price: Array.from({ length: 48 }, (_, i) => (i >= 20 && i < 24 ? 10 : 200)),
  });
  const best = cheapestWindow(slots, c, 1, NOW);
  assert.equal(best.start, (nowSlot + 20) * 900);
  assert.equal(best.price, 0.01);
  assert.equal(cheapestWindow(slots, c, 6, NOW).price > 0.01, true);
  assert.equal(cheapestWindow([], c, 1, NOW), null);
});
