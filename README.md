# Bolt Energie

Dynamic electricity contract (Belgium / Netherlands): live all-in prices, cheap-price triggers and a dashboard widget.

Bolt Energie has no public API: prices come from the public day-ahead market ([Energy-Charts](https://energy-charts.info/)) plus the contract terms set by the user.

An external integration for [Gladys Assistant](https://gladysassistant.com), built with the official SDK [`@gladysassistant/integration-sdk`](https://github.com/GladysAssistant/integration-sdk-js) (`^0.16.1`), from the [official JavaScript template](https://github.com/GladysAssistant/integration-template-js).

> Status: in development. Follow the progress in the [issues](https://github.com/gboulvin/gladys-bolt-energie/issues).

## Install

From Gladys: **Integrations** → external integrations store → **Bolt Energie** → **Install**.

User documentation: [English](docs/en.md) · [Français](docs/fr.md) · [Deutsch](docs/de.md) · [Español](docs/es.md).

## Develop

```bash
npm install
npm test
npm run lint
npm run format:check
```

Edit in the browser: https://github.dev/gboulvin/gladys-bolt-energie · Open in a codespace: https://codespaces.new/gboulvin/gladys-bolt-energie

The Docker image is published by the **Release** workflow as `ghcr.io/gboulvin/gladys-bolt-energie:1.0.0`. SDK reference: [SDK README](https://github.com/GladysAssistant/integration-sdk-js#readme). Manifest and release process: [template README](https://github.com/GladysAssistant/integration-template-js#readme).

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)
