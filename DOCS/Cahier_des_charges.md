# Cahier des charges — Orkobi Platform First

Référence produit du 3 décembre 2026. La mission courante est documentaire ;
les exigences ci-dessous portent sur les développements futurs.

## Finalité et principes

Plateforme ERP universelle, modulaire, extensible, multi-organisation et
auto-hébergeable. Entreprises, microentreprises, associations, fédérations,
réseaux, collectivités et autres organisations sont des usages de même rang.
**Orkobi propose. L’organisation dispose.** Indépendance, modularité, liberté
de choix, sécurité dès la conception, interopérabilité, maintenabilité,
accessibilité et transparence guident les décisions.

## Exigences et acceptation

| ID    | Exigence                                                | Preuve attendue                                                                                 |
| ----- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| PF-01 | Core sans module métier à compiler/installer/exploiter  | Build indépendant, installation fraîche et parcours d’administration avec registre vide         |
| PF-02 | Mêmes contrats pour modules officiels et communautaires | Même paquet et même parcours isolé Contacts, sans port privilégié                               |
| PF-03 | SDK public indépendant des internes                     | Dépôt Contacts extérieur, build/test sur artefacts SDK, aucun import `lib/*`                    |
| PF-04 | ODA → ODG/ODS → interprétation ODP → ODE                | Tests du flux, du plan dérivé et des refus sans accès direct                                    |
| PF-05 | Types et opérations ODP versionnés                      | Schémas fermés et corpus de conformité positifs/négatifs                                        |
| PF-06 | Affectations multiples persistantes                     | Deux connexions d’un même moteur, redémarrage et panne sans changement de destination           |
| PF-07 | Compatibilité qualifiée et émulation consentie          | Matrice machine, preuves par configuration, refus `Unknown`/émulation non admise                |
| PF-08 | Autorisation par ressource/opération et contexte actuel | Refus inter-organisation/inter-module, révocation, droits de migration séparés                  |
| PF-09 | Migrations propres aux modules                          | Journaux/checksums/verrous, adoption de l’existant sans réécriture, reprise explicite           |
| PF-10 | Cohérence sans promesse distribuée infondée             | Transaction locale éprouvée ; demande multi-connexion refusée avant effet                       |
| PF-11 | RAM technique rechargeable et révocation fiable         | Redémarrage, invalidation multi-instance et refus en cas d’incertitude                          |
| PF-12 | Shell, BFF et API extensibles                           | Nouveau module sans modification spécifique des applications hôtes                              |
| PF-13 | UX accessible et adaptable                              | FR/EN, clair/sombre/système, clavier, ordinateur/mobile et états complets                       |
| PF-14 | Distribution facultative et locale                      | Installation locale contrôlée, exploitation hors Store/Internet, signature/intégrité            |
| PF-15 | Données conservées à la désactivation                   | Réactivation intacte, suppression uniquement explicite, restauration démontrée                  |
| PF-16 | Contacts premier parcours indépendant                   | Installer, accorder, créer/lire/modifier, isoler, révoquer, migrer, mettre à jour et désactiver |

## Périmètres et responsabilités

Le [Core](CORE.md) détient les services techniques ; les [modules](MODULES.md)
leurs données/règles/interfaces/migrations et cycles propres ; le [SDK](SDK.md)
les contrats publics. [ODA, ODG, ODP, ODE et ODS](DATA/README.md) sont des briques
logiques, sans microservices imposés. ODS est interne à ODG ; ODP transversal.
Les documents spécialisés portent les formats, sans doublons normatifs ici.

Plusieurs moteurs simultanés sont prévus : PostgreSQL, MariaDB, MySQL, SQLite,
MongoDB et Redis sont des candidats ; leur implémentation immédiate n’est pas
requise. Aucun moteur n’est promis sans qualification. Les modules déclarent
profils/capacités plutôt que des fournisseurs ; les destinations sont administrées.

## Préservation et transition

Préserver les neuf modules métier existants, le module démo, les acquis SDK UI,
QuickJS/WASM, jobs, audit et Store signé. Extraire progressivement, en commençant
par les contacts CRM, avec sauvegarde et vérification des références conservées.
Les restrictions France/EUR et le blocage de l’émission fiscale existants restent
en vigueur dans leurs modules. Ne pas annoncer stabilité, paie ou certification.
La stratégie est détaillée dans [REFACTORING.md](REFACTORING.md).

## Horizons ultérieurs et sujets ouverts

Connecteurs d’import/paiement/services, Low-Code, création No-Code et automatisation
inter-modules viennent après la stabilisation Core/SDK ; aucun fournisseur imposé.
La gratuité et l’open source sont l’orientation ; licence définitive, modèles Store,
financement et éventuel SaaS restent ouverts dans [GOVERNANCE.md](GOVERNANCE.md).
Le numéro d’une prochaine version majeure reste à valider.

## Livraison et preuve

[Roadmap](ROADMAP.md) avec dépendances, critères et parcours Contacts ;
[audit](AUDIT_PLATFORM_FIRST.md) pour l’écart présent/cible ;
[décisions](DECISIONS.md) pour les arbitrages ;
[bilan](REVIEW_PLATFORM_FIRST.md) pour les fichiers et contrôles de cette mission.
Aucun code, migration, dépendance, configuration, version, commit ou publication
n’est modifié par cette mission documentaire.
