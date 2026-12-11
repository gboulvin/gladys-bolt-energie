// -----------------------------------------------------------------------------
// Cache of the day-ahead slots. Gladys polls every minute but the market only
// moves every 15 minutes (and tomorrow's prices land around 13:00 CET), so the
// slots are fetched at most every 15 minutes, or every hour once tomorrow is in.
// Writes nothing to disk: the container rootfs is read-only.
// -----------------------------------------------------------------------------

import { fetchSlots, hasTomorrow } from './prices.js';

const SHORT_TTL_MS = 15 * 60 * 1000;
const LONG_TTL_MS = 60 * 60 * 1000;

const cache = new Map(); // country -> { slots, fetchedAt }
let fetchImpl = fetch;

/** Tests inject a fake `fetch`: no test ever touches the network. */
export function setFetchImplementation(impl = fetch) {
  fetchImpl = impl;
  cache.clear();
}

/**
 * Slots of a country, from the cache when fresh. On a failed refresh, the
 * stale slots are served as long as they still cover `now`.
 */
export async function getSlots(country, { force = false, now = Date.now() } = {}) {
  const hit = cache.get(country);
  if (hit && !force) {
    const ttl = hasTomorrow(hit.slots, now) ? LONG_TTL_MS : SHORT_TTL_MS;
    if (now - hit.fetchedAt < ttl) {
      return hit.slots;
    }
  }
  try {
    const slots = await fetchSlots(country, { fetchImpl, now });
    cache.set(country, { slots, fetchedAt: now });
    return slots;
  } catch (err) {
    if (hit && hit.slots.some((slot) => slot.end > now / 1000)) {
      return hit.slots;
    }
    throw err;
  }
}
