# Bolt Energie

Dynamic electricity contract (BE/NL): live prices in Gladys.

**Good to know:** Bolt Energie publishes no API. The integration reads the public day-ahead market price (source: [Energy-Charts](https://energy-charts.info/), CC BY 4.0, Bundesnetzagentur | SMARD.de) and applies **your** contract terms. The result is an estimate: compare it with your invoice. Countries: Belgium and the Netherlands. Access: cloud (no local channel).

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Bolt Energie** and click **Install**.
3. Wait for the container to start.

## Configuration

In the **Configuration** tab:

- **Country of the contract**: Belgium or Netherlands.
- **Supplier margin** (€/kWh, excluding VAT): the amount your price sheet adds to the market price.
- **Grid fees and taxes** (€/kWh, excluding VAT).
- **VAT** (%).
- **Cheap price threshold** (€/kWh, all-in): at or below it, the price counts as cheap.

The **Test the price service** button checks the connection.

## Usage

In **Discovery**, add the device **Bolt Energie BE** (or NL). It exposes, in €/kWh and refreshed every minute (market slots are 15 minutes): current price, next price, average, lowest and highest of the day, and a **Cheap price** indicator. Prices of tomorrow arrive around 13:00.

## Scenes and dashboards

**Triggers**

- **Cheap price started**: the price just fell to the threshold or below. Variables: `price`, `threshold`.
- **Tomorrow’s prices published**: variables `average_price`, `min_price`, `max_price`.

**Actions**

- **Refresh the prices**: outputs `price`, `cheap`.
- **Find the cheapest window**: for a duration of 1 to 6 hours, outputs `found`, `start` (ISO 8601), `minutes_until_start`, `average_price`. Handy to start a dishwasher or charge a car.

**Widget**: **Electricity price** shows the current and average price, the level, the next slot, the day’s range and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-bolt-energie/issues).
