// -----------------------------------------------------------------------------
// Dynamic price engine: day-ahead market prices (Energy-Charts, CC BY 4.0,
// Bundesnetzagentur | SMARD.de, no account) + the user's contract terms.
// Pure functions except `fetchSlots`, which takes an injectable `fetch`.
// -----------------------------------------------------------------------------

const API_URL = 'https://api.energy-charts.info/price';
const TIME_ZONE = 'Europe/Brussels'; // same day boundaries in BE and NL
const DAY_S = 86400;

/**
 * Fetch the day-ahead slots (yesterday to tomorrow) of a bidding zone.
 * @returns {Promise<{start:number,end:number,market:number}[]>} start/end in
 * unix seconds, market in EUR/kWh (excluding any cost), sorted, nulls dropped
 */
export async function fetchSlots(country, { fetchImpl = fetch, now = Date.now() } = {}) {
  const day = (offset) => new Date(now + offset * DAY_S * 1000).toISOString().slice(0, 10);
  const url = `${API_URL}?bzn=${country}&start=${day(-1)}&end=${day(2)}`;
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) {
    throw new Error(`Price service answered HTTP ${response.status}`);
  }
  return parseSlots(await response.json());
}

/** Turn the Energy-Charts payload (EUR/MWh arrays) into slots. */
export function parseSlots(payload) {
  const times = payload?.unix_seconds;
  const prices = payload?.price;
  if (!Array.isArray(times) || !Array.isArray(prices) || times.length !== prices.length) {
    throw new Error('Unexpected price payload');
  }
  const step = times.length > 1 ? times[1] - times[0] : 900;
  const slots = [];
  times.forEach((start, i) => {
    if (typeof prices[i] === 'number') {
      slots.push({ start, end: start + step, market: prices[i] / 1000 });
    }
  });
  return slots.sort((a, b) => a.start - b.start);
}

/** All-in price (EUR/kWh, VAT included) of a market price under the contract. */
export function allInPrice(market, config) {
  return (market + config.supplier_margin + config.extra_costs) * (1 + config.vat_percent / 100);
}

const round = (value) => Math.round(value * 1e5) / 1e5;

const withPrice = (slot, config) =>
  slot ? { ...slot, price: round(allInPrice(slot.market, config)) } : null;

// Built once: an Intl formatter holds native memory the GC does not see, so
// creating one at every call grows the container's memory.
const DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE });

const dayKey = (seconds) => DAY_FORMATTER.format(new Date(seconds * 1000));

/** The slot covering `nowMs`, and the one after it. */
export function currentAndNext(slots, config, nowMs = Date.now()) {
  const now = nowMs / 1000;
  const index = slots.findIndex((slot) => slot.start <= now && now < slot.end);
  if (index === -1) {
    return { current: null, next: null };
  }
  return {
    current: withPrice(slots[index], config),
    next: withPrice(slots[index + 1], config),
  };
}

/** Min / max / average all-in price of the local day of `nowMs` (+ offset). */
export function dayStats(slots, config, nowMs = Date.now(), dayOffset = 0) {
  const key = dayKey(nowMs / 1000 + dayOffset * DAY_S);
  const prices = slots
    .filter((slot) => dayKey(slot.start) === key)
    .map((slot) => allInPrice(slot.market, config));
  if (prices.length === 0) {
    return null;
  }
  const sum = prices.reduce((a, b) => a + b, 0);
  return {
    min: round(Math.min(...prices)),
    max: round(Math.max(...prices)),
    avg: round(sum / prices.length),
  };
}

/** Whether the prices of tomorrow (local day) are already published. */
export function hasTomorrow(slots, nowMs = Date.now()) {
  return dayStats(slots, { supplier_margin: 0, extra_costs: 0, vat_percent: 0 }, nowMs, 1) !== null;
}

/**
 * Cheapest window of `hours` consecutive hours starting now or later.
 * @returns {{start:number,end:number,price:number}|null} average all-in price
 */
export function cheapestWindow(slots, config, hours, nowMs = Date.now()) {
  const now = nowMs / 1000;
  const future = slots.filter((slot) => slot.end > now);
  const length = Math.max(
    1,
    Math.round((hours * 3600) / (slots[0] ? slots[0].end - slots[0].start : 900)),
  );
  let best = null;
  for (let i = 0; i + length <= future.length; i += 1) {
    const window = future.slice(i, i + length);
    if (
      window[window.length - 1].end - window[0].start !==
      length * (window[0].end - window[0].start)
    ) {
      continue; // a gap in the data: not a continuous window
    }
    const price = window.reduce((sum, slot) => sum + allInPrice(slot.market, config), 0) / length;
    if (!best || price < best.price) {
      best = { start: window[0].start, end: window[window.length - 1].end, price: round(price) };
    }
  }
  return best;
}
