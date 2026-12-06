# Preuves DEV — premier parcours Platform First

Vérifications locales du 3 décembre 2026, branche `matheo`, produit `0.3.0-dev.2`.
Le [guide du noyau](DEV_PLATFORM_FIRST.md) décrit les garanties et limites.
Ces preuves ne remplacent pas une qualification de production ou de tous les moteurs ODP.

## Environnement remis en état

- 20 manifests privés, racine comprise, et quatre étiquettes Compose alignés sur
  `0.3.0-dev.2`. Les versions fonctionnelles des plugins et leurs plages de compatibilité
  restent propres à ces contrats. Aucune nouvelle version produit inventée.
- pnpm `12.16.1`, Node `24.19.0`, TypeScript `6.0.3`, Prettier `3.9.10` déjà épinglés.
  Installation `pnpm install --frozen-lockfile` rétablie avec accès hors sandbox ;
  confirmation finale `pnpm install --offline --frozen-lockfile` réussie sur les 20 projets.
- Les deux nouveaux workspaces et leurs liens locaux ont nécessité l’ajout de
  14 lignes au lockfile. Les sections de packages externes, snapshots et le document
  du gestionnaire pnpm sont identiques à HEAD. Aucun paquet externe mis à jour.
- Impeccable inchangé pendant le DEV ; le sidecar de la revue documentaire précédente
  reste conservé. Aucune commande d’actualisation de l’outil.

## Vérifications exécutées

| Commande / preuve                                          | Résultat et portée                                                                                                                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm infra:test`                                          | Succès ; projet `orkobi-verify-c0bb4f7d47a6`, SQL/Redis/Core/BFF réels isolés, toutes les recettes historiques puis Contacts                                        |
| `tests/data.integration.mjs` dans cette recette            | 15 sous-tests Contacts + test parent, 16 réussites, zéro échec ; pas d’API synthétique                                                                              |
| `tests/data-restart.mjs` dans cette recette                | Témoin Contacts retrouvé après suppression/recréation des conteneurs sur le volume conservé                                                                         |
| `pnpm sql:test`                                            | Succès MariaDB et MySQL ; projet `orkobi-sql-eee834a8b1c2`, parcours historiques, privilèges, DDL partielle, pannes et persistance ; ODP explicitement indisponible |
| `pnpm sdk:test`                                            | Archives SDK locales installées dans un consommateur temporaire hors workspace ; Contacts compilé avec le seul SDK public, artefact validé                          |
| `pnpm plugin:build`                                        | Artefact API 1 `community.cards`, version fonctionnelle `1.0.0`, construit                                                                                          |
| `pnpm plugin:validate output/plugins/community.cards.json` | Artefact API 1 valide, digest `2a6fb0a2ad8c300297cf19dd37cf9ffc373364314baa4b8e27f82cb12676738c`                                                                    |
| `pnpm store:test`                                          | Succès, projet local `orkobi-store-test-b67dac715baf` ; signature, digest, service en lecture seule et redémarrage                                                  |
| Vérification d’intégrité ciblée                            | Préfixes des migrations PostgreSQL et natives SQL historiques identiques ; SQL de `0012` identique à sa première exécution de test ; extension dans `0013`          |

Contrôles finaux terminés, tous avec code de sortie 0 :

- `pnpm check` : 20 manifests et quatre images cohérents, formatage, lint,
  compilation, contrats de types et **103 tests Node réussis**, zéro échec.
- `pnpm typecheck` : build complet et typage des 20 workspaces réussis.
- `pnpm sdk:test` relancé sur les archives finales : consommation hors workspace réussie.
- `git diff --check` : aucune erreur. Contrôle documentaire : **579 liens locaux**,
  aucune cible ou ancre absente, trois exemples JSON valides, **12 instantanés**
  et **11 rapports historiques** identiques aux sources archivées/HEAD.

Les recettes finales PostgreSQL, MariaDB/MySQL et Store se sont également terminées
avec le code 0. Le formatage final de `sdk/data/src/index.ts` a seulement reformatté
le ternaire des valeurs normalisées ; aucune sémantique n’a changé après les
recettes Docker. Aucun nouveau contrôle large n’est inféré d’un ancien rapport.

## Garanties éprouvées sur le pilote PostgreSQL

- Validation fermée, imports hôte refusés, installation par administrateur, digest
  revu obligatoire, connexion absente refusée et activation initiale désactivée.
- Migration possédée par le module, exécutée au compte opérateur, verrou et checksum,
  rejeu sans DDL ; CREATE, modification de génération et suppression d’audit refusés
  au compte HTTP. Aucune base utilisateur existante utilisée.
- CRUD réel depuis QuickJS/ODA, révisions optimistes et projection en SQL ; deux
  organisations, contexte forgé refusé et aucune lecture croisée.
- Permissions métier et champs : lecture, filtres et mutations refusés séparément ;
  test unitaire du champ nullable par défaut normalisé avant ODS et refusé sans droit.
- Échec dans un lot : données partielles, audit de réussite et idempotence annulés ;
  échec durable consigné par transaction séparée. Injection d’un échec de l’audit
  de réussite : le même rollback intégral est observé, sans contournement applicatif.
- Requêtes identiques concurrentes sur deux Core : un seul effet et audit de réussite ;
  même clé/autre contenu refusé ; rejeu après révocation refusé.
- Révocation alors qu’une écriture déjà admise attend un verrou : refus des nouveaux
  appels sur les deux Core, puis fin de l’ancienne opération admise après libération.
  Un verrou conservé trop longtemps provoque `deadline_exceeded` et rollback.
- Connexion désactivée : refus, destination inchangée. Désactivation/réactivation
  organisationnelle et recréation de deux Core/BFF : ressources et données conservées.
- Guest qui lève une erreur après une écriture commitée : `outcome_unknown`, résultat
  d’idempotence et audit conservés. Un paquet API 1 ne peut réutiliser son namespace.
- Administration historique des appartenances encore utilisable avec les nouveaux
  droits Contacts. API 1 QuickJS inchangée, sans ODA ajouté implicitement à son SDK.

## Mesure et limites de sécurité

Dernier échantillon de la recette PostgreSQL : 20 lectures HTTP via BFF/Core/QuickJS
et SQL, médiane **83,6 ms**, valeur au rang p95 de l’échantillon **163,8 ms**.
Le compteur de l’instance interrogée affiche 41 hits, 3 misses, 1 invalidation,
2 entrées après la recréation des applications. La mesure inclut la création du
worker ; elle ne démontre ni gain de débit ni tenue en charge en production.
La barrière SQL globale demeure un risque de contention à mesurer avant optimisation.

Les logs collectés sont vérifiés sans mots de passe de fixture, emails métier ou code
du paquet. Les audits d’échec ne contiennent ni payload ni SQL. Le compte SQL runtime
reste une autorité de confiance du Core, avec accès aux tables autorisées ; la garde
d’organisation est dans le plan/SQL émis, pas une promesse de protection contre le
vol des identifiants de ce compte. Aucun accès hôte brut n’est fourni au guest ODP.

La révocation est garantie à l’admission, pas à la frontière de commit. Un lot déjà
admis peut finir dans son budget de 5 s au plus ; un handler peut avoir plusieurs
lots commités indépendamment. Les refus/échecs ont un journal séparé borné et non
exhaustif sous saturation/panne SQL. Le garde statique ne prouve pas tous les chemins
JavaScript. Le pilote ne couvre ni UI Contacts, ni adoption CRM, ni autre moteur ODP,
ni plusieurs destinations, ni restauration après sinistre, ni upgrade de structure.

## Anomalies initiales et incidents de mise en place

**Préexistants :** bump partiel du commit `4433d02` (racine dev.2, 17 enfants et
images dev.1), installation pnpm incomplète avec `tsc` introuvable et DNS du registre
inaccessible dans le sandbox. Le [diagnostic daté](DIAGNOSTIC_OUTILLAGE.md) détaille
l’origine observée. Le typage de référence passe après réinstallation. Le fichier
d’audit documentaire avait une différence de formatage avec le Prettier réellement
épinglé ; elle est corrigée sans changer ses preuves historiques.

**Limite d’environnement :** `pnpm test` dans le sandbox refusait `listen` (`EPERM`).
La recette relancée hors sandbox utilise de vrais sockets locaux ; aucun mock de
réseau ou affaiblissement des protections d’authentification n’a servi de réparation.

**Défauts du nouveau travail, corrigés pendant les essais :** premier fixture réutilisant
un compte de connexion des suites précédentes et atteignant sa limite légitime ;
remplacé par un opérateur de test unique. Mauvais encodage d’un tableau PostgreSQL
destiné à JSONB dans les accords de champs ; corrigé en JSON explicite. Compléments
de revue : valeurs par défaut avant ODS, réponse incertaine après commit, namespace
commun aux formats, catalogue des droits lors de l’administration des appartenances.
Ces incidents ne sont pas attribués au code initial.

Le test historique de rollback utilisait l’identifiant futur `0012_rollback_probe` :
il devait devenir `9999_rollback_probe` pour s’exécuter après le nouveau catalogue,
sans modifier une migration livrée. Ses assertions de rollback sont conservées.

## Artefacts et absence de livraison externe

Résultats persistés dans `output/infrastructure/c0bb4f7d47a6/result.json`,
`output/sql-engines/eee834a8b1c2/result.json`, `output/store/b67dac715baf/result.json`.
Ces répertoires sont ignorés par Git ; ils complètent les assertions des tests sources.
Les logs de session sont dans `/private/tmp/orkobi-dev-*.log` et peuvent disparaître.
Les volumes isolés sont conservés comme prévu par les recettes ; les conteneurs de
vérification sont arrêtés/nettoyés. Aucun commit, tag, push, registre Internet,
déploiement, migration de la base existante ou validation de production.
