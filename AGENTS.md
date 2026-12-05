# Consignes de développement Orkobi — Platform First

## Lire avant toute intervention

Lire [DOCS/README.md](DOCS/README.md), [PRODUCT.md](PRODUCT.md),
[DOCS/ARCHITECTURE.md](DOCS/ARCHITECTURE.md), [DOCS/ROADMAP.md](DOCS/ROADMAP.md)
et le document propriétaire du contrat concerné. Consulter
[l’audit daté](DOCS/AUDIT_PLATFORM_FIRST.md), vérifier le code et l’état Git réels.
Pour le découplage : [REFACTORING](DOCS/REFACTORING.md), [MODULES](DOCS/MODULES.md).
Pour les données : [DATA/README](DOCS/DATA/README.md) et ses contrats.
Pour l’interface : [DESIGN](DESIGN.md), [UI_SDK](DOCS/UI_SDK.md),
[FRONTEND_BFF](DOCS/FRONTEND_BFF.md), [ROADMAP_UX](ROADMAP_UX.md).

Ces directives remplacent les anciennes consignes architecturales. Les guides
Phase 1–7 décrivent le patrimoine actuel ; leurs exceptions de couplage ne sont
pas des modèles pour de nouveaux développements. Les rapports historiques datent
leurs preuves et restent inchangés. Le lancement DEV du 3 décembre 2026 autorise
code, tests, configurations et documentation pour le noyau Contacts sur `matheo`.
Conserver `0.3.0-dev.2`, les dépendances épinglées et les modules existants ; aucune
migration appliquée réécrite, publication, mise à jour Impeccable ou déploiement.
Les preuves et limites du noyau livré prévalent sur les anciens statuts de mission.

## Principes fondateurs

« Orkobi propose. L’organisation dispose. » Plateforme ERP universelle,
multi-organisation, modulaire et auto-hébergeable, sans type d’organisation privilégié.
Core technique, SDK public, métier dans les modules ; indépendance, sécurité,
interopérabilité, accessibilité et transparence. Aucun Store, cloud, fournisseur
externe ou module métier obligatoire. Préserver le travail réalisé et les données.

## Frontières et interdictions de couplage

- La cible Core doit compiler, s’installer et fonctionner sans module métier.
  Ne pas ajouter de dépendance métier à Core/BFF/web/contrats génériques.
- Modules officiels et communautaires utilisent les mêmes contrats publics,
  contrôles et mécanismes d’installation/exécution. Le `BusinessPort` privilégié
  actuel est une dette à résorber, pas une exception extensible.
- Un module consomme les exports SDK ; aucun import `lib/*`, `src/`, `dist/`,
  pilote, SQL brut, secret ou contexte d’organisation fabriqué par le module.
- Les règles, structures, migrations, tests, interfaces et cycles de version métier
  appartiennent aux modules. Contacts est le premier pilote indépendant ; aucun
  module actuel ne doit être supprimé pour prétendre au découplage.
- L’UI et les routes API/BFF deviennent déclaratives/versionnées : pas d’ajout
  spécifique hôte à chaque module. Les anciennes URL restent à préserver.

## Contrats de données et sécurité

Lire [ODA](DOCS/DATA/ODA.md), [ODG](DOCS/DATA/ODG.md),
[ODP](DOCS/DATA/ODP.md), [ODE](DOCS/DATA/ODE.md), [ODS](DOCS/DATA/ODS.md)
et [SECURITY](DOCS/SECURITY.md) selon le sujet.
ODA est l’interface SDK sans connexion ; ODG valide/résout/orchestre ; ODP est le
contrat transversal indépendant des moteurs ; ODE exécute sur destination autorisée ;
ODS est interne à ODG, avec analyse préalable et garde à chaque opération.
L’interpréteur ODP est distinct de la spécification du protocole.

- Refus par défaut. Contexte utilisateur/organisation/module fixé par le Core.
  Droits actuels contrôlés sur requête normalisée et chaque effet du plan transformé.
  Une émulation ne crée aucun privilège interne libre.
- Permissions déclarées ≠ accordées ; capabilities ≠ autorisations. Séparer lecture,
  mutations, agrégations et DDL ; droits de migration distincts du runtime.
- Toute augmentation de droits lors d’une mise à jour exige accord explicite ;
  nettoyer les accords dormants. Révocation/désactivation effectives pour les jobs.
- Préserver QuickJS/WASM et son pont sérialisé pour le code tiers : pas de `import()`
  Node, `eval()` Node ni `vm` Node comme sandbox. Aucun objet/fonction hôte brut
  accessible au guest ; quotas, timeout, interruption et arrêt forcé conservés.
  Le `evalCode` interne à QuickJS n’est pas un `eval()` Node.
- Pas de JS/CSS/HTML tiers arbitraire dans le frontend authentifié.
- Requêtes paramétrées, isolation des organisations, contrôle inter-modules,
  réseau/système refusés sauf port public explicite et borné. Aucun secret dans
  erreur publique, journal, audit ou label métrique ; pas d’hôte/identité dans les labels.

## Compatibilité, connexions, cache et migrations

Lire [matrice](DOCS/DATA/COMPATIBILITY.md), [manifestes](DOCS/DATA/MANIFESTS.md),
[connexions](DOCS/DATA/CONNECTIONS.md), [migrations](DOCS/DATA/MIGRATIONS.md).

- Multi-SQL conservé. SQLite/MongoDB/Redis stockage sont des cibles à qualifier,
  pas des fournisseurs disponibles. NoSQL/S3/Aion actuels restent indisponibles.
- `Native`, `Translated`, `Emulated`, `Unsupported`, `Unknown` ; maturité distincte.
  Chaque garantie requiert preuve sur moteur/version/configuration/adaptateur.
  Une cellule inconnue ne satisfait jamais un besoin obligatoire ; acceptation
  des émulations par capacité et contrôle du plan ODS obligatoires.
- Ressources logiques et affectations persistantes déterministes. Plusieurs
  connexions, y compris même moteur ; une panne ne change jamais la destination.
  Changement de moteur = transfert/validation/basculement explicites.
- Pilote Contacts : données, audit de réussite et idempotence dans le même lot SQL.
  Échecs/refus journalisés séparément après rollback. Lots déclaratifs QuickJS,
  aucune transaction métier pendant le code guest arbitraire. Normaliser les effets
  et les valeurs par défaut avant ODS ; permissions métier et champs distincts.
- Révocation à l’admission : après commit confirmé, aucun nouveau lot sous ancienne
  génération ; les lots déjà admis peuvent finir sous échéance monotone ≤ 5 s.
  Ne pas promettre l’absence de commit après révocation. Lire le
  [guide DEV](DOCS/DEV_PLATFORM_FIRST.md) avant de changer cache/verrous/temps limites.
- Aucune atomicité distribuée annoncée sans mécanisme démontré. Préserver calculs
  entiers, révisions, idempotence, audit atomique et mouvements compensatoires existants.
- RAM rechargeable et bornée, jamais seule vérité ; Redis facultatif. Le cache
  technique actuel ne sert ni sessions ni autorisations. Le snapshot de
  permissions du pilote exige génération SQL sous barrière à chaque admission ;
  incohérence ou registre indisponible → relecture/refus, jamais TTL seule.
- Migrations append-only : ne jamais modifier SQL/checksum appliqué. Métier au module,
  technique au Core. Conserver les historiques globaux existants et préparer adoption
  vérifiée, pas retrait du catalogue ou rejouage de `0011_business`.
- Verrous interprocessus, UTC, read-only et cible d’upsert exacte conservés.
  MySQL/MariaDB : `applying` DDL bloque et impose réparation explicite ; aucun
  nettoyage automatique du journal. Compte HTTP sans privilège DDL.

## Interface et SDK UI

Utiliser `@orkobi/sdk-ui` et CSS natif : Button, Field, Notice, AppIcon et primitives
existantes. Aucun framework CSS externe, CSS-in-JS ou second kit UI. Préserver
Manrope, marque/palette, AppIcon/Papicons, licence et provenance. Conserver FR/EN,
clair/sombre/système, focus clavier, chargement/vide/erreur, révocation, URL et mobile.
Composants SDK sans contexte plateforme ni traductions hôtes ; libellés fournis par
l’appelant, règles métier applicatives et serveur. `type="submit"` explicite.
Un changement d’organisation retire les données précédentes et traite les brouillons.

## Store, périmètre métier et gouvernance

Lire [STORE](DOCS/STORE.md), [GOVERNANCE](DOCS/GOVERNANCE.md) et, pour le code
actuel, [PHASE_6](DOCS/PHASE_6.md)/[PHASE_7](DOCS/PHASE_7.md).
Sources épinglées serveur, Ed25519, empreinte canonique, expiration, checkpoint
SQL anti-rejeu et revue liée à admin/paquet. Revérifier avant commit, aucun réseau
ou sandbox dans une transaction SQL. Store lecture seule sans clé privée, jamais
requis pour permissions/sessions/plugins installés. Aucune racine de confiance ajoutée
implicitement. Packaging local distinct d’un registre Internet.

Les restrictions métier actuelles France/EUR et émission fiscale bloquée sans
plateforme agréée restent en vigueur dans leurs modules ; aucune stabilité, paie
ou certification annoncée. Droits `orkobi.<module>:read/write` distincts de `members:*` ;
décision RH via `orkobi.hr:approve`. Schémas fermés et organisation serveur conservés.
Licence définitive, offre commerciale et SaaS non décidés ; pas de LICENSE final
sans validation supplémentaire, pas d’édition gratuite volontairement dégradée.

## Vérification, documentation et livraison

Utiliser pnpm. Lancer `pnpm check`, `pnpm typecheck`, `git diff --check`.
Pour la documentation, vérifier liens, ancres, exemples machine et diff autorisé.
Consigner commande exacte, résultat et limite ; ne jamais déduire un succès du code
présent ou d’un ancien rapport. Les tests à prévoir ne sont pas des tests exécutés.

| Changement futur       | Recettes supplémentaires requises                                                                                           |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| SQL/jobs/cache/auth    | `pnpm infra:test`, projet Docker isolé sans base existante                                                                  |
| Dépôts SQL/portabilité | `pnpm sql:test` en plus de `infra:test`                                                                                     |
| SDK/plugins/runtime    | `pnpm sdk:test`, `pnpm plugin:build`, `pnpm plugin:validate`, `plugins.integration.mjs` via infrastructure                  |
| Store/distribution     | `pnpm store:test`, `store.integration.mjs` dans les recettes SQL, contrôles SDK/plugins                                     |
| Métier                 | `business.integration.mjs` dans les trois recettes SQL                                                                      |
| UI                     | Rendu ordinateur/mobile, clavier, FR/EN, clair/sombre et états touchés ; navigateur synthétique distingué de vrais services |

Chrome/Puppeteer sont disponibles ; recette synthétique `tests/browser/phase3-sdk.mjs`
avec mode Vite, et `PHASE7_BROWSER=true pnpm infra:test` sur la pile PostgreSQL isolée.
Conserver les volumes de tests selon les recettes ; ne pas utiliser une base existante.
Pas de test navigateur requis pour une mission exclusivement documentaire sans UI modifiée.
Consigner changements/preuves/limites dans DOCS et CHANGELOG. Un document possède
un contrat ; les autres le référencent. Identifier exigences, propositions/R&D,
existant observé et résultats exécutés ; ne pas falsifier les rapports historiques.

La version produit vient du `package.json` racine, canal `orkobi.channel` sans
publication. Lire [VERSIONING](DOCS/VERSIONING.md) ; `pnpm version:check` est inclus
dans `check`. Les manifests privés du workspace actuel restent soumis à son
alignement ; les futurs modules extraits auront leur propre cycle selon le contrat
approuvé. Ne pas remplacer globalement versions de plugins, plages, API ou migrations.
L’alignement des versions privées sur `0.3.0-dev.2` est autorisé par le lancement DEV. Aucun commit, changement de branche, tag, push, publication,
déploiement ou suppression de données sans demande explicite.

## Précisions issues de la revue critique

- Lire [CRITIQUE_PLATFORM_FIRST](DOCS/CRITIQUE_PLATFORM_FIRST.md) et les décisions
  avant de développer une garantie encore ouverte. Le découpage en cinq noms ne
  démontre ni transaction distribuée, ni révocation jusqu’au commit, ni codec universel.
- Les interdictions `src/`/`dist/` visent les sous-chemins privés d’autres packages ;
  les imports internes au propre code d’un module restent possibles. Le Core possède
  des dépôts techniques internes pour amorcer les politiques/connexions ; ce chemin
  n’est accessible à aucun module et ne doit pas héberger du métier par exception.
- ODG orchestre ; ODS ne rappelle pas ODG pour s’autoriser ; ODP reste un contrat pur.
  Aucune compilation native ne rajoute des effets sémantiques après la décision ODS.
- Une seule connexion n’est pas une preuve d’atomicité. Choisir le domaine et les
  garanties qualifiés ; refus des exigences incompatibles, pas émulation silencieuse.
- Tout rejeu idempotent et curseur reste soumis aux droits actuels de l’acteur.
  Séparer droits runtime, migration, administration et effets auxiliaires bornés.
- Les anciennes interdictions de mission dans les briefs de surface ne valent pas
  interdiction permanente de mettre à jour la documentation. Préserver leurs preuves.
- Pour une revue sans modification de dépendances, ne pas relancer des scripts pnpm
  susceptibles d’auto-installer sans examiner `verifyDepsBeforeRun`. Utiliser, si
  nécessaire, une option de commande temporaire `--config.verifyDepsBeforeRun=false`,
  explicitée dans le rapport, sans modifier la configuration du dépôt. Un échec de
  versions ou compilateur absent reste un échec, même avec cette option.
