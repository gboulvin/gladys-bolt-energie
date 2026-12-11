// -----------------------------------------------------------------------------
// Device: the dynamic price of the contract, for one bidding zone (BE or NL).
// Polled once a minute by Gladys; the market data itself is cached (market.js).
// Fires the `cheap_price_started` and `tomorrow_prices_published` scene
// triggers on the transition only, never once per poll.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { getSlots } from '../market.js';
import { currentAndNext, dayStats, hasTomorrow } from '../prices.js';

const DEVICE_TYPE = 'price';
const logger = createLogger({ name: DEVICE_TYPE });

export const CHEAP_PRICE_TRIGGER = 'cheap_price_started';
export const TOMORROW_PRICES_TRIGGER = 'tomorrow_prices_published';

// Feature keys: forever, history and scenes are keyed on them.
export const FEATURE = {
  CURRENT: 'current',
  NEXT: 'next',
  AVERAGE: 'average-today',
  MIN: 'min-today',
  MAX: 'max-today',
  CHEAP: 'cheap',
};

// The platform id is the bidding zone: stable, and one device per zone.
const platformId = (config) => `electricity-${config.country}`;
const ids = (gladys, config) => gladys.externalIds(DEVICE_TYPE, platformId(config));

// Transition memory, per device.
const previous = new Map();

const priceFeature = (id, name) => ({
  name,
  external_id: id,
  category: DEVICE_FEATURE_CATEGORIES.UNKNOWN,
  type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
  unit: DEVICE_FEATURE_UNITS.EURO,
  min: -5,
  max: 5,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

export const priceSensor = {
  key: DEVICE_TYPE,
  sceneTriggers: [CHEAP_PRICE_TRIGGER, TOMORROW_PRICES_TRIGGER],

  deviceExternalId(gladys, config) {
    return ids(gladys, config).device;
  },

  buildDevice(gladys, config) {
    const id = ids(gladys, config);
    return {
      name: `Bolt Energie ${config.country} (€/kWh)`,
      external_id: id.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        priceFeature(id.feature(FEATURE.CURRENT), 'Current price (€/kWh)'),
        priceFeature(id.feature(FEATURE.NEXT), 'Next price (€/kWh)'),
        priceFeature(id.feature(FEATURE.AVERAGE), 'Average today (€/kWh)'),
        priceFeature(id.feature(FEATURE.MIN), 'Lowest today (€/kWh)'),
        priceFeature(id.feature(FEATURE.MAX), 'Highest today (€/kWh)'),
        {
          name: 'Cheap price',
          external_id: id.feature(FEATURE.CHEAP),
          category: DEVICE_FEATURE_CATEGORIES.UNKNOWN,
          type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
          min: 0,
          max: 1,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  actions: {
    async test_prices(gladys, { config }) {
      const snapshot = await readPrices(gladys, config, { force: true });
      const price = snapshot.current.price.toFixed(4);
      return {
        en: `Price service OK: ${price} €/kWh right now (${config.country}).`,
        fr: `Service de prix OK : ${price} €/kWh actuellement (${config.country}).`,
        de: `Preisdienst OK: derzeit ${price} €/kWh (${config.country}).`,
        es: `Servicio de precios OK: ${price} €/kWh ahora (${config.country}).`,
      };
    },
  },

  async onPoll(gladys, config) {
    await readPrices(gladys, config);
  },
};

/**
 * Read the market, publish the states and fire the triggers. Shared by the
 * poll, the `test_prices` action and the `refresh_prices` scene action.
 * Throws when the service is unreachable and no cached slot covers now.
 * @returns {Promise<{current, next, today, cheap: boolean}>}
 */
export async function readPrices(gladys, config, { force = false, now = Date.now() } = {}) {
  const slots = await getSlots(config.country, { force, now });
  const { current, next } = currentAndNext(slots, config, now);
  if (!current) {
    throw new Error('No price covers the current time');
  }
  const today = dayStats(slots, config, now);
  const cheap = current.price <= config.cheap_threshold;
  const id = ids(gladys, config);

  const states = [
    [FEATURE.CURRENT, current.price],
    [FEATURE.NEXT, next?.price],
    [FEATURE.AVERAGE, today?.avg],
    [FEATURE.MIN, today?.min],
    [FEATURE.MAX, today?.max],
    [FEATURE.CHEAP, cheap ? 1 : 0],
  ]
    .filter(([, state]) => state !== undefined)
    .map(([key, state]) => ({ device_feature_external_id: id.feature(key), state }));
  await gladys.publishStates(states);
  logger.info(`Current price ${current.price} EUR/kWh (${config.country})`);

  const before = previous.get(id.device);
  const tomorrow = hasTomorrow(slots, now);
  previous.set(id.device, { cheap, tomorrow });
  if (before) {
    if (cheap && !before.cheap) {
      await gladys.publishSceneEvent(CHEAP_PRICE_TRIGGER, {
        device: id.device,
        price: current.price,
        threshold: config.cheap_threshold,
      });
    }
    if (tomorrow && !before.tomorrow) {
      const stats = dayStats(slots, config, now, 1);
      await gladys.publishSceneEvent(TOMORROW_PRICES_TRIGGER, {
        device: id.device,
        average_price: stats.avg,
        min_price: stats.min,
        max_price: stats.max,
      });
    }
  }
  return { current, next, today, cheap };
}

/** Forget the transition memory (tests). */
export function resetPriceMemory() {
  previous.clear();
}
