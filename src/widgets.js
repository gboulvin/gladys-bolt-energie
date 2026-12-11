// -----------------------------------------------------------------------------
// Dashboard widget: the price of the dynamic contract at a glance.
// Declarative content (core renders it); live tiles follow the published states.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { getSlots } from './market.js';
import { currentAndNext, dayStats } from './prices.js';
import { priceSensor, FEATURE, readPrices } from './devices/priceSensor.js';

const logger = createLogger({ name: 'widgets' });

export const PRICE_OVERVIEW_WIDGET = 'price_overview';
const ACTIONS = { REFRESH: 'refresh' };

const fmt = (price) => `${price.toFixed(3)} €/kWh`;

// Same statuses everywhere; the core picks the user's language.
const CHEAP = { en: 'Cheap', fr: 'Bon marché', de: 'Günstig', es: 'Barato' };
const NORMAL = { en: 'Normal', fr: 'Normal', de: 'Normal', es: 'Normal' };

async function computedRows(gladys, config) {
  let rows;
  try {
    const slots = await getSlots(config.country);
    const { current, next } = currentAndNext(slots, config);
    const today = dayStats(slots, config);
    rows = { current, next, today };
  } catch (err) {
    logger.warn(`Widget could not read the prices: ${err.message}`);
    return [
      {
        label: {
          en: 'Price service',
          fr: 'Service de prix',
          de: 'Preisdienst',
          es: 'Servicio de precios',
        },
        icon: 'wifi',
        value: { en: 'Unreachable', fr: 'Injoignable', de: 'Nicht erreichbar', es: 'Inaccesible' },
        color: WIDGET_COLORS.DANGER,
      },
    ];
  }
  const items = [];
  if (rows.current) {
    const cheap = rows.current.price <= config.cheap_threshold;
    items.push({
      label: { en: 'Level', fr: 'Niveau', de: 'Niveau', es: 'Nivel' },
      icon: 'zap',
      value: cheap ? CHEAP : NORMAL,
      color: cheap ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
    });
  }
  if (rows.next) {
    items.push({
      label: { en: 'Next slot', fr: 'Créneau suivant', de: 'Nächster Slot', es: 'Siguiente tramo' },
      icon: 'clock',
      value: fmt(rows.next.price),
      color: WIDGET_COLORS.NEUTRAL,
    });
  }
  if (rows.today) {
    items.push({
      label: {
        en: 'Today min / max',
        fr: "Aujourd'hui min / max",
        de: 'Heute min / max',
        es: 'Hoy mín / máx',
      },
      icon: 'activity',
      value: `${rows.today.min.toFixed(3)} / ${rows.today.max.toFixed(3)}`,
      color: WIDGET_COLORS.NEUTRAL,
    });
  }
  return items;
}

export const WIDGETS = {
  [PRICE_OVERVIEW_WIDGET]: {
    async get(gladys, { config }) {
      const device = priceSensor.buildDevice(gladys, config);
      const feature = (key) =>
        device.features.find((f) => f.external_id.endsWith(`:${key}`)).external_id;
      const items = await computedRows(gladys, config);
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: {
              en: 'Current price',
              fr: 'Prix actuel',
              de: 'Aktueller Preis',
              es: 'Precio actual',
            },
            icon: 'zap',
            device_feature: feature(FEATURE.CURRENT),
          },
          {
            type: 'value',
            label: {
              en: 'Average today',
              fr: 'Moyenne du jour',
              de: 'Heute im Schnitt',
              es: 'Media de hoy',
            },
            icon: 'activity',
            device_feature: feature(FEATURE.AVERAGE),
          },
          ...(items.length > 0 ? [{ type: 'status', items }] : []),
          {
            type: 'button',
            label: {
              en: 'Refresh prices',
              fr: 'Actualiser les prix',
              de: 'Preise aktualisieren',
              es: 'Actualizar precios',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${PRICE_OVERVIEW_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const { current } = await readPrices(gladys, config, { force: true });
        return {
          en: `Updated: ${fmt(current.price)}`,
          fr: `Mis à jour : ${fmt(current.price)}`,
          de: `Aktualisiert: ${fmt(current.price)}`,
          es: `Actualizado: ${fmt(current.price)}`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (fire-and-forget, rate-limited). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
