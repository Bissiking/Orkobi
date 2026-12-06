# Roadmap Platform First

Révision du 3 décembre 2026. **Aucune phase de développement ci-dessous n’est
considérée terminée dans son ensemble.** Le premier noyau API Contacts/PostgreSQL
est implémenté et testé ; les cases précises ci-dessous distinguent cette tranche
de la cible complète. Voir le [guide DEV](DEV_PLATFORM_FIRST.md).
Pas de numéro de version future décidé. Les anciennes cases
cochées sont dans les [archives](../../2026-12-03/README.md) ; les preuves sont
datées dans [HISTORY](../../../HISTORY.md). L’[audit](AUDIT_PLATFORM_FIRST.md) est le point
de départ. Les phases historiques 0–7 ne sont pas renommées rétrospectivement.

## Dépendances et premier parcours vertical

La séquence du brief est ajustée pour ne pas extraire le code avant de disposer
de ports et d’un plan de migration. La spécification ODP/permissions vient avant
le découplage effectif ; compatibilité, connexions, migrations et runtime avancent
sur un sous-ensemble SQL nécessaire à Contacts. Pas d’attente d’un support universel
ou d’un éditeur No-Code pour prouver ce premier parcours.

```mermaid
flowchart LR
  P0[PF0 Documentation] --> P1[PF1 Inventaire et frontières]
  P1 --> P2[PF2 Noyau ODP et essais S1 S2 S3]
  P2 --> P3[PF3 Socle ODA ODG ODS ODE]
  P3 --> P4[PF4a Résolution et PostgreSQL]
  P4 --> P5[PF5a Adoption PostgreSQL]
  P5 --> P6[PF6 Runtime et SDK communs]
  P6 --> P7[PF7 UI API distribution]
  P7 --> P8[PF8 Contacts indépendant]
  P8 --> P9[PF9 Qualification verticale]
  P4 --> B4[PF4b MariaDB MySQL]
  B4 --> B5[PF5b Adoption et reprise SQL]
  B5 --> P9
  P9 --> P10[PF10 Autres modules et moteurs]
  P10 --> P11[PF11 Connecteurs Low-Code No-Code]
```

Les travaux UI/API déclaratifs et packaging peuvent être préparés dès PF2 sur
contrats, mais leur acceptation exige PF6. Les adaptateurs existants sont exercés
dès PF3. Les preuves de faisabilité et les mesures minimales de coût/concurrence
commencent en PF2 ; les nouveaux moteurs et optimisations avancées attendent le pilote.
Le lancement DEV valide ce séquencement expérimental (D23).

## PF0 — Refonte documentaire terminée, décisions initiales reçues

- [x] Audit de sources et écarts, contrats cibles, stratégie de transition et nouvelle
      organisation documentaire : voir [bilan daté](REVIEW_PLATFORM_FIRST.md).
- [x] Lancement DEV et orientations initiales D03/D05/D06/D17/D19/D22/D23
      reçus ; version conservée et remise en état autorisée. Voir [DECISIONS](../../../DECISIONS.md).

Acceptation documentaire datée dans le bilan. L’autorisation de développer vient
explicitement du lancement DEV, pas des anciennes cases documentaires.

## PF1 — Caractérisation et frontières du découplage

- [ ] Décrire graphe des imports, contrats métier, données partagées et références.
- [ ] Capturer tests de caractérisation des parcours existants et leurs garanties.
- [ ] Définir les ports publics de remplacement de BusinessPort et le chemin de
      bootstrap technique neuf / adoption historique, sans retirer le patrimoine.
- [ ] Préparer Contacts et inventaire `crm/contacts`, identité, droits et références.

Dépendance : PF0 revu. Sortie : plan de coupe vérifiable, données/URL conservées,
aucun retrait de migration/import présenté comme découplage suffisant.

## PF2 — ODP, manifestes et catalogue de capacités

- [ ] Figer un noyau de types/opérations utile à Contacts, JSON Schema fermés,
      erreurs, négociation et corpus positif/négatif.
- [ ] Schémas ODP Manifest/ODE Manifest et contributions UI/API/jobs.
- [ ] Préciser le noyau de capacités utilisé par Contacts et son langage machine de
      conditions/garanties. Conserver les autres clés parmi les 85 comme inventaire
      R&D `Unknown`, sans bloquer le pilote sur leur spécification exhaustive.
      Formaliser refus et émulations ciblées, sans fonctionnalité native hors contrat.
- [ ] Définir checksum/canonicalisation, révisions, permissions runtime/migration
      et provenance des opérations dérivées.

- [x] Preuve de faisabilité S1 : une action Contacts via guest isolé, plan borné,
      mutation/révision/audit/idempotence sur PostgreSQL, sans transaction ouverte
      pendant une exécution guest arbitraire. Injection, arrêt et résultat incertain
      testés avant de figer D03/D05.
- [x] Preuve S2 : amorçage des registres techniques sans boucle ODA/ODS et modèle de
      révocation/concurrence retenu, avant le cache de décisions de politique.
- [ ] Preuve S3 : liste/formulaire/action Contacts déclaratifs exprimables sans
      bundle tiers, et paquet consommable hors workspace. Ce n’est pas encore
      l’extraction complète des données historiques.

Dépendance : PF1 et mandat de développement distinct. Sortie : noyau revu et preuves
S1/S2/S3. Si l’un des risques invalide le contrat, réviser les propositions avant PF3,
pas attendre PF8 pour découvrir l’incompatibilité. Le reste du catalogue ne fait
pas partie du chemin critique. Le lancement DEV a validé le séquencement expérimental ; S3 reste à réaliser.

## PF3 — Fondation ODA, ODG, ODS et ODE

- [x] ODA et port JSON `odp/1` du pilote ; ODG lie contexte et valide/normalise.
- [x] ODS Runtime Guard du lot normalisé et de ses effets ; analyse des manifestes/migrations.
- [ ] Analyse statique générale du code et autres transformations ODP.
- [x] ODE exécute le sous-ensemble PostgreSQL avec limites/arrêt/résultats typés.
- [x] Tests de refus du pilote : contexte forgé, namespace réservé, champ interdit,
      effet dérivé, timeout et module désactivé ; aucune élévation officielle.

Dépendance : PF2. Sortie : flux complet sur ressource de test, aucune destination
ou autorisation contrôlée par le module. Toujours préserver les parcours legacy.

## PF4 — Connexions, affectations et compatibilité SQL

- [ ] Registres persistants, plusieurs connexions y compris même moteur, approbation
      et vue publique expurgée ; installation simple avec une base.
- [x] Matrice Core/SDK et probes pour les huit capacités PostgreSQL du pilote.
- [ ] Qualification du reste du catalogue par moteur/version/configuration.
- [ ] PF4a : qualifier d’abord le noyau PostgreSQL, deux connexions et deux
      organisations, bornes/contraintes, read-only, verrous et upsert exact.
- [ ] PF4b : qualifier le même noyau MariaDB/MySQL et leurs limites DDL. Les fixtures
      et tests de portabilité se préparent dès PF2/PF4a ; l’acceptation sur les trois
      moteurs est requise avant PF9, sans retarder la première preuve verticale
      PostgreSQL sur l’ensemble de la matrice universelle.
- [ ] Affectation stable après redémarrage/panne ; refus sans fallback ; caches RAM
      bornés/rechargeables, invalidation/révocation multi-instance démontrées.

Dépendance : PF3. Sortie : aucune cellule positive non justifiée ; aucun profil
inconnu accepté pour besoin obligatoire. SQLite/MongoDB/Redis non requis à ce jalon.

## PF5 — Migrations et conservation des garanties

- [ ] Migration déclarative par module/ressource/connexion, journal/checksum/verrou.
- [ ] Double chemin neuf/historique, adoption de baseline partagée `0011_business`,
      sans modifier les checksums ni rejouer le SQL.
- [ ] Sauvegarde/restauration, panne DDL et réparation explicite ; état `applying`
      bloque sur MySQL/MariaDB, suspension visible de la ressource.
- [x] Colocaliser audit/idempotence avec mutations du pilote ; aucune
      transaction multi-connexion autorisée avant qualification.

Dépendance : PF4a pour la première tranche PostgreSQL. Sortie incrémentale :
installation neuve/historique et reprise PostgreSQL, sans perte d’ID/données/droits.
La branche PF4b/PF5b fournit les preuves MariaDB/MySQL avant l’acceptation PF9.
Aucun chemin historique existant n’est retiré avant sa propre recette moteur.
Cette progression de qualification du **nouveau noyau** ne dispense jamais des
recettes de non-régression exigées par AGENTS : tout changement de dépôt SQL
existant passe `pnpm infra:test` et `pnpm sql:test` sur ses parcours historiques.
Un pilote PostgreSQL ne permet pas de reporter une régression MariaDB/MySQL à PF9.

## PF6 — SDK et runtime communs ; découplage du Core

- [x] Étendre le pont QuickJS/WASM au sous-ensemble `odp/1`, quotas, arrêt et
      atomicité du lot ; mêmes protections pour officiel/communautaire.
- [ ] Remplacer progressivement les ports privilégiés et registres compilés par
      contrats publics et chargement administré.
- [ ] Core compilable/installable sans sources ni paquet métier ; frontend/BFF et
      contrats techniques sans dépendance métier obligatoire.
- [x] Consommation SDK Contacts hors workspace à partir des archives locales.
- [ ] Jobs ODP et leurs tests de révocation ; API 1 historique conservée.

Dépendance : PF5. Sortie : parcours Core vide réel et chemin legacy encore exploitable ;
aucune suppression de code/données comme raccourci de validation.

## PF7 — Interfaces dynamiques et distribution

- [ ] Registres de routes/pages/menus/widgets/formulaires/API/actions autorisés ;
      rendu SDK UI sans bundle tiers dans la session.
- [ ] Installation locale et sources facultatives, intégrité/signature, revue
      permission/capacité/résolution, mise à jour désactivée et accords explicites.
- [ ] Conserver anciennes URL et identité visuelle ; UI ordinateur/mobile/clavier,
      FR/EN et clair/sombre avec états complets ; Core vide utilisable hors Store.

Dépendance : PF6 (préparation sur contrats PF2 possible). Sortie : nouvelle contribution
compatible sans modification spécifique Core/BFF/web et Store indisponible sans impact local.

## PF8 — Extraction du pilote Contacts

- [x] Paquet neuf `examples/contacts`, SDK public seul, installation/migration/CRUD
      en API via guest, isolation et révocation à l’admission sur PostgreSQL.

- [ ] Paquet et dépôt/cycle indépendants sur artefacts SDK uniquement, nommage validé.
- [ ] Liste/fiche/création/modification avec révisions/idempotence/droits explicites.
- [ ] Adoption des contacts CRM historiques avec inventaire des références et audit.
- [ ] Installer, migrer, activer, accorder, utiliser, mettre à jour, désactiver et
      réactiver en conservant les données ; aucune dépendance métier autre imposée.

Dépendance : PF7. Sortie : parcours vertical indépendant exploitable, aucune exception
runtime ou accès DB accordé au module parce qu’il est officiel.

## PF9 — Qualification du parcours indépendant

- [ ] Matrice de tests Core vide / Contacts neuf / Contacts adopté, trois moteurs SQL,
      deux organisations, deux connexions même moteur, redémarrage et panne.
- [ ] Refus/runtime dynamique, permissions de migration, nouveaux droits, révocation
      multi-instance, transfert explicite et restauration testée.
- [ ] SDK/plugin/Store/infrastructure/navigateur ; métriques de coût/latence sans
      labels sensibles et documentation de maintenance.

Dépendance : PF8 **et** PF4b/PF5b réussis. Sortie : preuves datées et limites, décision de poursuite ; pas de
stabilité, publication ou version majeure déduite automatiquement.

## PF10 — Autres modules et nouveaux adaptateurs

- [ ] Extraire les autres périmètres selon dépendances réelles, un par un, avec
      conservation des restrictions métier et des garanties transactionnelles.
- [ ] Étudier/qualifier SQLite, MongoDB, Redis stockage et émulations ciblées ;
      sélectionner selon capacités/admin, sans obligation de tous les implémenter.
- [ ] Procédures de transfert inter-moteurs, pas de réaffectation automatique.

Dépendance : PF9. Sortie par module/adaptateur : critères de conformité et preuve
propre ; aucun statut hérité de Contacts sans test.

## PF11 — Connecteurs, Low-Code et No-Code

- [ ] Imports, paiements et services sous connecteurs facultatifs.
- [ ] Low-Code puis création graphique et automatisation inter-modules distinctes.
- [ ] Même ODA/ODP/ODS, droits, arrêt, audit et limites de cohérence.

Dépendance : socle/SDK stabilisés et contrat événements démontré. Voir [NO_CODE](../../../PLATFORM/NO_CODE.md).
Chaque jalon futur reste soumis aux recettes de [AGENTS](../../../../AGENTS.md), à des preuves
réelles et aux autorisations explicites de livraison.

## Critères d’arrêt et risques transversaux

Le schéma linéaire en tête résume les jalons, pas un plan « tout construire avant
Contacts ». S1/S2/S3 sont des essais techniques précoces sur contrats provisoires ;
PF8 reste l’extraction finale indépendante avec adoption de données.
Ne pas annoncer de calendrier avant ces preuves. Arrêter la généralisation si
le runtime ne préserve pas les garanties, si la révocation choisie exige une
coordination incompatible avec le déploiement, ou si le renderer ne couvre pas
Contacts. Documenter l’alternative et demander un arbitrage ; ne pas créer un
port privilégié de secours. Les budgets p95/p99, mémoire, pool et verrous sont
mesurés dès la tranche minimale, sans fixer de chiffres produit non étayés.
