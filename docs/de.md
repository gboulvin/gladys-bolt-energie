# Bolt Energie

Dynamischer Stromvertrag (BE/NL): aktuelle Preise in Gladys.

**Gut zu wissen:** Bolt Energie veröffentlicht keine API. Die Integration liest den öffentlichen Day-Ahead-Marktpreis (Quelle: [Energy-Charts](https://energy-charts.info/), CC BY 4.0, Bundesnetzagentur | SMARD.de) und wendet **deine** Vertragsbedingungen an. Das Ergebnis ist eine Schätzung: vergleiche es mit deiner Rechnung. Länder: Belgien und Niederlande. Zugang: Cloud (kein lokaler Kanal).

## Installation

1. Öffne in Gladys **Integrationen** und den Store für externe Integrationen.
2. Suche **Bolt Energie** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist.

## Konfiguration

Im Tab **Konfiguration**:

- **Land des Vertrags**: Belgien oder Niederlande.
- **Lieferantenmarge** (€/kWh, ohne MwSt.): was dein Preisblatt zum Marktpreis addiert.
- **Netzentgelte und Abgaben** (€/kWh, ohne MwSt.).
- **MwSt.** (%).
- **Schwelle für günstigen Preis** (€/kWh, brutto): bei diesem Preis oder darunter gilt der Preis als günstig.

Die Schaltfläche **Preisdienst testen** prüft die Verbindung.

## Verwendung

Füge unter **Erkennung** das Gerät **Bolt Energie BE** (oder NL) hinzu. Es liefert in €/kWh, jede Minute aktualisiert (Marktslots dauern 15 Minuten): aktuellen und nächsten Preis, Durchschnitt, Tagesminimum und -maximum sowie einen Indikator **Günstiger Preis**. Die Preise für morgen kommen gegen 13:00 Uhr.

## Szenen und Dashboards

**Auslöser**

- **Günstiger Preis erreicht**: der Preis ist auf die Schwelle oder darunter gefallen. Variablen: `price`, `threshold`.
- **Preise für morgen veröffentlicht**: Variablen `average_price`, `min_price`, `max_price`.

**Aktionen**

- **Preise aktualisieren**: Ausgaben `price`, `cheap`.
- **Günstigstes Zeitfenster finden**: für 1 bis 6 Stunden, Ausgaben `found`, `start` (ISO 8601), `minutes_until_start`, `average_price`. Praktisch, um Spülmaschine oder Auto-Ladung zu starten.

**Widget**: **Strompreis** zeigt aktuellen und mittleren Preis, das Niveau, den nächsten Slot, die Tagesspanne und einen Aktualisieren-Knopf.

## Hilfe

Fragen oder Probleme? Frag im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-bolt-energie/issues).
