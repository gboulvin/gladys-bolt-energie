// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. Fields arrive resolved; outputs are scalars; a throw fails this
// action only. Never fire a scene event from here (it could loop).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { getSlots } from './market.js';
import { cheapestWindow } from './prices.js';
import { readPrices } from './devices/priceSensor.js';

const logger = createLogger({ name: 'scenes' });

const MAX_HOURS = 6;

export const SCENE_ACTIONS = {
  // Refresh now (bypassing the cache) and expose the result to the scene.
  async refresh_prices(gladys, { config }) {
    logger.info('Scene action refresh_prices');
    const { current, cheap } = await readPrices(gladys, config, { force: true });
    return { price: current.price, cheap };
  },

  // Find the cheapest run of consecutive hours still to come, to start an appliance.
  async find_cheapest_window(gladys, { fields, config }) {
    const hours = Math.min(MAX_HOURS, Math.max(1, Math.round(Number(fields.hours) || 1)));
    logger.info(`Scene action find_cheapest_window <- ${hours} h`);
    const slots = await getSlots(config.country);
    const best = cheapestWindow(slots, config, hours);
    if (!best) {
      return { found: false };
    }
    return {
      found: true,
      start: new Date(best.start * 1000).toISOString(),
      minutes_until_start: Math.max(0, Math.round((best.start * 1000 - Date.now()) / 60000)),
      average_price: best.price,
    };
  },
};
