# Store et distribution facultative

Statut : contrats cibles `draft-1` et socle existant identifié dans l’[audit](AUDIT_PLATFORM_FIRST.md).
Le [guide Phase 6](PHASE_6.md) reste la référence opérationnelle de l’API actuelle.

## Indépendance

Le Store propose des paquets ; il n’intervient jamais dans sessions, décisions de
droits ou exécution des modules installés. Une instance doit fonctionner sans
Internet ni Store externe. Sources prévues : officiel, communautaire, privé et
installation locale. L’administrateur choisit explicitement les sources de confiance ;
aucune racine de confiance ni configuration n’est ajoutée par cette documentation.
Le Core peut suggérer des modules à la configuration, sans installation imposée.

## Socle à conserver

`apps/store` et `lib/store` sont distincts du Core : lecture seule côté service,
sans clé privée d’édition. Préserver Ed25519, empreinte canonique, expiration,
paquets adressés par digest et checkpoint SQL anti-rejeu. Les sources sont épinglées
côté serveur ; ne pas accepter URL/clé/token libres du navigateur. Les revues sont
liées à administrateur/paquet et expirent ; recontrôler droits, version et catalogue
avant commit, sans réseau ni sandbox dans la transaction SQL.

## Extension aux modules indépendants

La revue cible combine compatibilité Core/SDK/ODP, dépendances, analyse ODS,
permissions, ressources, connexions proposées, garanties/émulations et migrations.
L’acceptation d’un paquet ne vaut pas accord de ses permissions. Les nouveaux droits
nécessitent un accord explicite et les accords dormants sont nettoyés. Une mise à
jour ne réactive pas automatiquement le module et n’autorise pas des ressources
supplémentaires par héritage implicite.

Installation locale : vérifier intégrité, provenance et politique de confiance
administrée selon le même cycle de revue ; préciser le modèle de signature du paquet
local hors catalogue avant implémentation. Une absence de catalogue ne signifie pas
absence de contrôle. Les téléchargements/révocations de source ne changent pas les
données ou permissions d’un module installé sans opération d’administration dédiée.

Désactivation conserve données et historiques, suspend accès et jobs.
Désinstallation du code et suppression définitive des données sont deux décisions
séparées. Inventorier dépendances/références, sauvegarder et auditer toute suppression.
Voir [modules](MODULES.md) et [migrations](DATA/MIGRATIONS.md).

## Validation

Conserver `pnpm store:test`, suites `tests/store.integration.mjs` dans les recettes
SQL, vérifications SDK/plugin et tests des mises à jour concurrentes/anti-rejeu.
Ajouter parcours hors ligne et Contacts sans Store. Le packaging local n’établit
pas une publication Internet ni une ouverture commerciale. Modèle de modules payants,
licences et financement restent ouverts dans [GOVERNANCE](GOVERNANCE.md).
