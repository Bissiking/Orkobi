# Orkobi — 0.3.0-dev.2

**Orkobi propose. L’organisation dispose.**

Orkobi se concentre désormais sur un **Core autonome sans application métier** :
identité, organisations, sessions, permissions, administration, audit, SDK,
runtime isolé, jobs et accès générique aux données.

Contacts, CRM, devis/facturation, les autres modules métier, la démonstration et
le prototype d’application Store ont été retirés. Le Core ne charge
aucune application au démarrage et ne dépend d’aucun paquet applicatif.
Les applications futures seront des paquets indépendants, disponibles depuis
un dépôt embarqué, un fichier local compressé ou le futur Store.

Commencer par [DOCS](DOCS/README.md), le [périmètre du Core](DOCS/PLATFORM/CORE.md),
[les installations et sauvegardes](DOCS/GUIDES/CORE_TRANSITION.md), la
[roadmap](DOCS/ROADMAP.md) et le [modèle de paquets proposé](DOCS/PLATFORM/PACKAGES.md).
Le lecteur ZIP et le média d’installation complet hors ligne restent à développer.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Pour la pile SQL, lire [INFRASTRUCTURE](DOCS/GUIDES/INFRASTRUCTURE.md), préparer
explicitement la configuration et ouvrir `/setup`. Une installation fraîche ne
crée aucune table métier. Une ancienne base conserve ses données sous quarantaine,
sans réécriture de ses checksums ni suppression automatique.

```sh
pnpm check
pnpm typecheck
pnpm infra:test
pnpm sql:test
pnpm sdk:test
```

Les [preuves courantes](DOCS/CORE_FOUNDATION_PROOFS.md) distinguent unités,
SQL isolés, navigateur et production. Les [archives](DOCS/ARCHIVE/README.md)
datent les anciennes fonctionnalités ; elles ne décrivent pas le produit actuel.

## Organisation

`apps/` contient Core, BFF et shell web ; `lib/` les services techniques ; `sdk/`
les façades publiques. `tests/fixtures/` contient uniquement des entrées de recette,
aucun workspace applicatif. La version reste `0.3.0-dev.2`, packages privés et
versions externes épinglées. Ni publication, déploiement, nouvelle licence
ou futur numéro de version décidé ici. Voir [GOVERNANCE](DOCS/GOVERNANCE.md).
