# Archive documentaire — PRODUCT.md

Instantané avant la refonte du 3 décembre 2026. Non normatif.
Le bloc conserve le texte source, y compris ses références relatives originales.

<!-- prettier-ignore -->
`````text
# Orkobi

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React avec Vite et TypeScript ; BFF NestJS séparé du Core NestJS, conformément
à la roadmap technique 0.3. Monorepo pnpm privé, version 0.3.0-dev.1.

## Users

Entreprises, associations et autres organisations, d'après la roadmap.
La Phase 1 sert les administrateurs plateforme, les administrateurs
d'organisation et leurs membres. La personne qui prépare l'instance crée le
premier compte ; elle crée ensuite les organisations et peut déléguer leur gestion.
La Phase 2 active des modules par organisation, avec un module de démonstration
(notes partagées) pour valider le cycle modulaire.

## Product Purpose

Un ERP modulaire et multi-organisation, indépendant de LUMA et de Kyros.
Le Core porte identité, sécurité, organisations et accès contrôlé aux ressources ;
les modules portent les fonctionnalités métier.

## Operating Context

L'utilisateur a confirmé un premier accueil centré sur les organisations et les
modules à venir. Il a choisi de construire directement en code et de vérifier
le rendu dans le navigateur. Utilisation sur ordinateur et navigateur mobile.

## Capabilities and Constraints

Le shell conserve routage, BFF, thèmes et langue FR/EN. La Phase 1 ajoute
installation, authentification locale, sessions serveur, profil, organisations,
appartenances, permissions, rôles et audit persistants sur PostgreSQL. La création
des comptes et organisations est réservée à l'administration plateforme ; les
droits des organisations peuvent être délégués, conformément au choix utilisateur.
Les écrans affichent uniquement les données réellement chargées et autorisées.
Le catalogue permet l'activation des modules officiels par organisation.
Les sous-sections 3.1/3.2 ajoutent MFA TOTP, OIDC, récupération, sessions enrichies
et API d'intégration désactivables avec jetons et scopes. Les sous-sections 3.3/3.4 ajoutent un cache mémoire avec Redis facultatif et
un Job Engine PostgreSQL durable. Le kit UI/CSS natif est consommé depuis le SDK ;
les icônes d’applications utilisent un sous-ensemble Papicons sous licence MIT.
Les exemples des captures de recette sont des données synthétiques de test.

## Brand Commitments

Nom : Orkobi. Slogan : « Orkobi s'adapte à vous. »
Vocabulaire français par défaut, anglais disponible. Aucune identité visuelle
préexistante n'a été trouvée. Ne pas assimiler ces fondations à un ERP opérationnel.

## Evidence on Hand

DOCS/ROADMAP.md, DOCS/CORE.md, DOCS/SDK.md et DOCS/VERSIONING.md.
Aucun logo, illustration, témoignage, donnée client ou statistique fourni.

## Product Principles

- Montrer honnêtement l'état actuel et les prochaines possibilités.
- Garder le Core indépendant des modules métier.
- Préserver les frontières d'organisation et les refus par défaut.
- Rendre les préférences, la navigation et la récupération d'erreurs prévisibles.

Choix visuel confirmé : tableau de bord classique ; Odoo et Microsoft Business
Central servent de repères de clarté, sans reprise de marque ni promesse de leurs
fonctionnalités. Navigation conventionnelle, densité maîtrisée, états explicites.

La Phase 4 ajoute des extensions tierces contrôlées : paquets versionnés,
installation/retrait avec confirmation, droits explicites, moteur QuickJS/WASM
isolé et ressources multi-organisation. Le frontend tiers reste déclaratif,
rendu avec le kit SDK ; aucun bundle arbitraire ne rejoint le shell authentifié.
Le SDK est distribuable en archives locales, sans publication sur un registre externe.
`````
