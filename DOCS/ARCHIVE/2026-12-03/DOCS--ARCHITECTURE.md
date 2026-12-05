# Archive documentaire — DOCS/ARCHITECTURE.md

Instantané avant la refonte du 3 décembre 2026. Non normatif.
Le bloc conserve le texte source, y compris ses références relatives originales.

<!-- prettier-ignore -->
`````text
<!-- DOCS/ARCHITECTURE.md -->

# Architecture des fondations

## Responsabilités

Le **Core** est l'autorité : identité vérifiée, organisation active,
permissions, orchestration et accès aux ressources. Son socle HTTP NestJS existe
dans `apps/core`, sans dépendance NestJS dans les contrats. Il fournit la vitalité,
la readiness SQL, les erreurs, la corrélation, les en-têtes de sécurité et OpenAPI.
La [Phase 1](PHASE_1.md) ajoute installation, identité locale, sessions,
organisations, rôles, permissions et audit. La [Phase 2](PHASE_2.md) ajoute le
Module Manager, le Capability Registry, le Data Access Manager et le module
officiel `orkobi.demo`. Identité, organisation, permissions et capabilities sont
raccordées au SDK. La [Phase 4](PHASE_4.md) ajoute le format des plugins tiers,
leur installation, le moteur QuickJS/WASM et le stockage contrôlé de leurs ressources.
Le [guide Core](CORE.md) décrit ses points d'entrée et ses limites.

**`lib/`** regroupe les mécanismes internes. Le package `contracts` n'accède à
aucune base. `identity` décrit les appartenances et la paire OIDC `issuer/subject`,
sans authentification. `security` évalue des rôles fournis par une source de
confiance. `database` décrit le travail transactionnel futur. `events` décrit un
transport futur, sans imposer de broker.

**`sdk/`** expose des types sélectionnés et les interfaces d'une façade liée à
une organisation. Il ne réexporte ni SQL, ni transaction, ni données OIDC internes.
`apps/core/src/services` fournit l'adaptateur de façade et les jetons d'injection.
Le module autonome conserve des fournisseurs `unavailable` ; l'application
enregistre les fournisseurs persistants de Phase 1. Le Core doit authentifier et
autoriser le contexte avant de créer une façade, puis les services revérifient
les droits à chaque opération. La factory n'authentifie personne.

Les **modules** portent les fonctionnalités métier. Depuis la Phase 2, le Core
synchronise ses manifestes officiels dans un registre, contrôle compatibilité,
dépendances et capabilities, et borne l'accès aux données de module par
organisation. Aucun chargeur dynamique de modules tiers ni Store n'est construit
par ce bootstrap.

## Frontend et BFF

`apps/web` fournit le shell React/Vite : routes, préférences locales, thèmes
et traductions. Le navigateur contacte uniquement le BFF via `/api` sur sa
propre origine. En développement, Vite relaie ces requêtes au BFF local.

`apps/bff` est une application NestJS distincte. Elle interroge les sondes internes
du Core, expose le bootstrap de schéma 2 et relaie une liste fermée de routes
authentifiées sous `/api/platform`. Seuls les cookies Orkobi et le jeton CSRF
nécessaires sont transmis ; aucun cookie tiers, Authorization ou en-tête de proxy
utilisateur n'est relayé. Elle sert aussi le frontend compilé et les routes SPA.

Les types et validateurs HTTP sont neutres dans `lib/contracts/src/http.ts` ;
aucune dépendance NestJS n'est introduite dans les bibliothèques ou le frontend.
La version web au build et les métadonnées BFF proviennent de la racine.
Le [guide frontend/BFF](FRONTEND_BFF.md) décrit les échanges et leurs limites.

## Dépendances

```text
contracts ← identity ← security
    ↑──────────────────────┘
    ├──── database
    ├──── events
    └──── sdk-types ← sdk-core
```

Les flèches vont du consommateur vers sa dépendance. Toutes les dépendances internes
utilisent `workspace:*`. Les packages applicatifs futurs peuvent consommer `lib/` ;
les modules doivent consommer les contrats publics du SDK.
Le SDK dépend des types neutres de `contracts`, jamais d'un pilote ou framework.

## Organisation et autorisation

`OrganizationContext` porte un utilisateur et une organisation ; le futur Core
doit établir ce contexte à partir de son authentification. Un objet TypeScript
fourni par un appelant ne prouve aucune identité ni autorisation.

`evaluateAuthorization` exige une appartenance active pour cet utilisateur dans
cette organisation, puis un rôle attribué de cette même organisation et une
permission exactement égale. Aucun wildcard ou rôle administrateur implicite.
Les utilisateurs et organisations désactivés devront être rejetés par le Core
avant cette évaluation. Les rôles et appartenances ne doivent jamais provenir
directement d'un module ou d'un client non fiable.

Les identifiants sont des chaînes marquées par catégorie pour éviter les confusions
à la compilation. `createId` valide seulement une valeur non vide sans espaces
périphériques. Le futur émetteur d'identifiants devra garantir leur unicité et les
contraintes en base ; aucun générateur ou stockage n'est simulé.

## Données et événements

L'accès SQL brut appartient exclusivement à `lib/database`. Une transaction reçoit
obligatoirement un contexte et fournit des requêtes paramétrées. L'adaptateur devra
appliquer réellement l'isolation par organisation, les commits et les rollbacks.
L'interface `PostgreSqlAdapter` prépare ce point d'extension sans implémenter
l'accès métier. Depuis la [0.4](INFRASTRUCTURE.md), `PostgreSqlDatabase` ouvre
un pool interne pour les migrations et la readiness. Les comptes migration et
Core sont distincts. La Phase 1 ajoute `PlatformRepository`, des transactions
internes et des requêtes contextualisées, autorisées par le Core. La FK des rôles
impose la même organisation pour une appartenance et son rôle. L'isolation est
applicative ; aucune RLS ni implémentation de l'adaptateur SQL générique n'est
annoncée. Aucun SQL n'est exposé au SDK.
Le type générique des lignes ne remplace pas une validation des résultats SQL.

Les événements portent un identifiant, une version, une organisation, un module
source et une date. Le futur transport devra vérifier le contexte, les droits et
la correspondance d'organisation à la publication comme à la réception. Livraison,
ordre, retries, outbox et persistance restent à définir.

## Choix techniques

ESM est conservé avec `type: module`, `NodeNext` et une cible explicite ES2022.
Les exports n'autorisent que le point d'entrée public. Un seul artefact ESM est
produit ; `import()` et le chargement synchrone `require()` des modules actuels
ont été vérifiés sous Node 22.22.2. Il n'y a pas de compilation CommonJS distincte.
L'ajout futur d'un await au niveau module imposerait de réexaminer `require()`.

La configuration stricte commune ajoute les vérifications d'accès indexés, des
propriétés optionnelles et des imports de types. Le compilateur vérifie aussi les
déclarations des dépendances (`skipLibCheck` n'est pas activé).

TypeScript 6.0.3 remplace 7.0.2, incompatible avec les peer dependencies du linter
disponible. Les versions des outils sont exactes et le lockfile est versionné.
Les tests reposent sur `node:test`, sans framework de test ; PostgreSQL réel est
exercé par les suites d'intégration Docker.

Références : [packages et exports Node.js](https://nodejs.org/api/packages.html)
et [mode NodeNext de TypeScript](https://www.typescriptlang.org/tsconfig/module.html).

## Frontières réelles

Les interfaces et les exports de packages organisent le code mais ne constituent
pas une frontière d'exécution. Un module exécuté dans le même processus peut
accéder aux ressources du processus. La validation des entrées et les contrôles
d'accès de la plateforme sont présents en Phase 1.
Les plugins tiers utilisent désormais la frontière QuickJS/WASM dans un worker
jetable et un pont RPC avec contexte établi par le Core. Ils n’ont pas d’accès
direct à SQL, au réseau ou au système. Les pages frontend sont déclaratives.
Voir les garanties et limites dans [PHASE_4.md](PHASE_4.md).
`````
