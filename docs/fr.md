# Bolt Energie

Contrat d’électricité dynamique (BE/NL) : les prix en direct dans Gladys.

**À savoir :** Bolt Energie ne publie pas d’API. L’intégration lit le prix de marché day-ahead public (source : [Energy-Charts](https://energy-charts.info/), CC BY 4.0, Bundesnetzagentur | SMARD.de) et applique **les conditions de votre contrat**. Le résultat est une estimation : comparez-la à votre facture. Pays : Belgique et Pays-Bas. Accès : cloud (pas de canal local).

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le magasin d’intégrations externes.
2. Cherchez **Bolt Energie** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Dans l’onglet **Configuration** :

- **Pays du contrat** : Belgique ou Pays-Bas.
- **Marge du fournisseur** (€/kWh, hors TVA) : ce que votre fiche tarifaire ajoute au prix de marché.
- **Réseau et taxes** (€/kWh, hors TVA).
- **TVA** (%).
- **Seuil de prix bas** (€/kWh, toutes taxes) : à ce prix ou en dessous, le prix est jugé bas.

Le bouton **Tester le service de prix** vérifie la connexion.

## Utilisation

Dans **Découverte**, ajoutez l’appareil **Bolt Energie BE** (ou NL). Il expose, en €/kWh et actualisés chaque minute (les créneaux du marché durent 15 minutes) : prix actuel, prix suivant, moyenne, minimum et maximum du jour, et un indicateur **Prix bas**. Les prix du lendemain arrivent vers 13h00.

## Scènes et tableaux de bord

**Déclencheurs**

- **Prix bas atteint** : le prix vient de passer au seuil ou en dessous. Variables : `price`, `threshold`.
- **Prix de demain publiés** : variables `average_price`, `min_price`, `max_price`.

**Actions**

- **Actualiser les prix** : sorties `price`, `cheap`.
- **Trouver la période la moins chère** : pour une durée de 1 à 6 heures, sorties `found`, `start` (ISO 8601), `minutes_until_start`, `average_price`. Pratique pour lancer un lave-vaisselle ou charger une voiture.

**Widget** : **Prix de l’électricité** affiche le prix actuel et moyen, le niveau, le créneau suivant, la plage du jour et un bouton d’actualisation.

## Aide

Une question, un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-bolt-energie/issues).
