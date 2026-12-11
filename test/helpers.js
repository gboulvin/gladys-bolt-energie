// Fake day-ahead payload: 15-minute slots from midnight UTC of the day before
// `nowMs` to the end of the day after it, priced `priceAt(index)` in EUR/MWh.
export function fakePayload(nowMs, priceAt = () => 100, { tomorrow = true } = {}) {
  const dayStart = Math.floor(nowMs / 86400000) * 86400;
  const first = dayStart - 86400;
  // Without tomorrow, stop at 22:00 UTC: local midnight is 23:00 UTC in winter.
  const count = tomorrow ? 3 * 96 : 2 * 96 - 8;
  const unix_seconds = Array.from({ length: count }, (_, i) => first + i * 900);
  return { unix_seconds, price: unix_seconds.map((_, i) => priceAt(i)), unit: 'EUR / MWh' };
}

export function fakeFetch(payload, calls = []) {
  return async (url) => {
    calls.push(url);
    return { ok: true, status: 200, json: async () => payload };
  };
}
