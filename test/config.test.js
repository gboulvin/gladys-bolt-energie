import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and coerces numeric strings', () => {
  const config = normalizeConfig({ country: 'NL', supplier_margin: '0.02', vat_percent: '9' });
  assert.equal(config.country, 'NL');
  assert.equal(config.supplier_margin, 0.02);
  assert.equal(config.vat_percent, 9);
});

test('normalizeConfig rejects an unknown country and non-numeric values', () => {
  const config = normalizeConfig({ country: 'FR', extra_costs: 'abc' });
  assert.equal(config.country, DEFAULT_CONFIG.country);
  assert.equal(config.extra_costs, DEFAULT_CONFIG.extra_costs);
});
