// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Bolt Energie publishes no API: the integration reads the
// public day-ahead market price (the basis of a dynamic contract) and adds the
// user's own contract terms, so every price below is in EUR per kWh.
// -----------------------------------------------------------------------------

export const COUNTRIES = ['BE', 'NL'];

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  country: 'BE', // bidding zone of the contract: 'BE' | 'NL'
  supplier_margin: 0, // EUR/kWh added to the market price by the supplier
  extra_costs: 0, // EUR/kWh of grid fees, levies and taxes, excluding VAT
  vat_percent: 21,
  cheap_threshold: 0.1, // EUR/kWh (all-in): below it, the price counts as cheap
};

const numberOr = (value, fallback) => {
  const parsed = Number(value ?? fallback);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/**
 * Merge the user config with the defaults and force the types (a form can
 * send numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    country: COUNTRIES.includes(raw.country) ? raw.country : DEFAULT_CONFIG.country,
    supplier_margin: numberOr(raw.supplier_margin, DEFAULT_CONFIG.supplier_margin),
    extra_costs: numberOr(raw.extra_costs, DEFAULT_CONFIG.extra_costs),
    vat_percent: Math.max(0, numberOr(raw.vat_percent, DEFAULT_CONFIG.vat_percent)),
    cheap_threshold: numberOr(raw.cheap_threshold, DEFAULT_CONFIG.cheap_threshold),
  };
}
