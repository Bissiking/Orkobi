# Orkobi

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Monorepo pnpm, TypeScript ESM ; Core et BFF NestJS, frontend React/Vite,
SDK UI et CSS natif. Version effective lue dans `package.json` racine.
L’[audit](DOCS/AUDIT_PLATFORM_FIRST.md) décrit les couplages actuels ; la
[cible](DOCS/ARCHITECTURE.md) ne décrit pas une implémentation acquise.

## Users

Organisations de toute forme : entreprises, microentreprises, associations,
fédérations, réseaux, collectivités et autres. Administrateurs plateforme,
administrateurs d’organisation, membres et utilisateurs des espaces délégués.
Aucun profil d’organisation n’impose un module métier. Les espaces clients,
membres, salariés ou fournisseurs relèvent des modules et de droits explicites.

## Product Purpose

Plateforme ERP universelle, extensible, multi-organisation et auto-hébergeable.
**Orkobi propose. L’organisation dispose.** Le Core fournit les fondations ;
le SDK les contrats publics ; les modules les règles, données et interfaces métier.
Le fonctionnement sans module métier est une exigence cible à démontrer.

## Operating Context

Utilisation sur ordinateur et navigateur mobile, auto-hébergement et possibilité
de fonctionnement sans Internet ni Store externe. L’administrateur choisit ses
connexions, sources de confiance et modules. Contacts sert de premier parcours
vertical indépendant ; la conception conserve les acquis visuels et ergonomiques.

## Capabilities and Constraints

Identité, organisations, sessions, permissions et administration appartiennent
au Core. Les modules officiels et communautaires devront utiliser le même SDK,
les mêmes déclarations et protections. L’accès cible aux données suit ODA → ODG
avec ODS → interprétation ODP → ODE. Pas de SQL, secret ou contexte fabriqué par
le module. Multi-SQL conservé ; NoSQL, SQLite et stockage clé-valeur sont des
cibles à qualifier. Redis reste facultatif. Store facultatif, distribution locale
possible. Les neuf modules existants restent expérimentaux et préservés.
France/EUR et émission fiscale bloquée sans plateforme agréée sont des limites du
périmètre métier existant, pas une restriction universelle du Core futur.

## Brand Commitments

Nom : Orkobi. Slogan : « Orkobi s’adapte à vous. » Identité existante conservée :
Manrope auto-hébergée, bleu fonctionnel, surfaces plates, marque géométrique,
thèmes clair/sombre/système et FR/EN. Papicons/AppIcon pour les applications,
licence et provenance conservées ; repères de clarté de gestion déjà retenus.
Aucune nouvelle identité visuelle n’est demandée.

## Evidence on Hand

[Audit du code](DOCS/AUDIT_PLATFORM_FIRST.md),
[bilan du 3 décembre 2026](DOCS/REVIEW_PLATFORM_FIRST.md),
[preuves historiques](DOCS/HISTORY.md). Le schéma du brief exprime les cinq
responsabilités logiques ; ODS est interne à ODG et ODP transversal.
Aucune capacité, donnée client ou validation production inventée.

## Product Principles

- Indépendance, modularité, choix, interopérabilité et maintenabilité.
- Sécurité dès la conception, refus par défaut et isolation des organisations.
- Accessibilité, transparence, préférences et navigation prévisibles.
- Aucun cloud, Store, fournisseur de paiement ou module métier obligatoire.
- Même mécanisme public pour tout module ; aucune exception officielle implicite.
- Gratuit, communautaire et open source comme orientation ; licence et financement
  restent soumis aux [décisions de gouvernance](DOCS/GOVERNANCE.md).
