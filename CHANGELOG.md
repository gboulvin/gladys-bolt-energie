# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.2] - 2026-12-26

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- Memory growth: date formatters are now built once and reused instead of at every call.

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-11

### Added

- First version of the Bolt Energie integration, created from the Gladys JavaScript template.
- Dynamic price device for Belgium and the Netherlands: current and next price, daily average, lowest and highest, cheap-price indicator, computed from the public day-ahead market and the contract terms (supplier margin, grid fees and taxes, VAT).
- Scene triggers `cheap_price_started` and `tomorrow_prices_published`, scene actions `refresh_prices` and `find_cheapest_window`, dashboard widget `price_overview`, and a "Test the price service" button.
- Manifest texts and documentation in English, French, German and Spanish; `countries` set to BE and NL.

### Changed

- SDK `@gladysassistant/integration-sdk` checked against the latest release (0.16.1, unchanged).

### Removed

- The demo devices, the Open-Meteo weather example and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-bolt-energie/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/gboulvin/gladys-bolt-energie/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/gboulvin/gladys-bolt-energie/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-bolt-energie/releases/tag/v1.1.0
