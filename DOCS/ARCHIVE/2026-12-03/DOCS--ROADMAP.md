# Archive documentaire — DOCS/ROADMAP.md

Instantané avant la refonte du 3 décembre 2026. Non normatif.
Le bloc conserve le texte source, y compris ses références relatives originales.

<!-- prettier-ignore -->
`````text
# ROADMAP.md

# Orkobi — Roadmap de développement

**Slogan :** Orkobi s'adapte à vous.  
**Version cible :** 0.3.0-dev.1<br>
**Statut :** Développement initial  
**Architecture :** ERP modulaire, multi-organisation  
**Projet :** Indépendant de LUMA

---

## Vision

Orkobi est un ERP modulaire, extensible et adaptable aux entreprises, associations et autres organisations.

Le Core fournit les services essentiels : identité, sécurité, administration, organisations, accès aux données et infrastructure technique.

Les fonctionnalités métier sont apportées par des modules indépendants utilisant des contrats et un SDK contrôlés.

**Principes fondamentaux :**

- Sécurité dès la conception.
- Multi-organisation natif.
- Modularité sans dépendances inutiles.
- Fonctionnement autonome sans Store ni service cloud obligatoire.
- Compatibilité avec plusieurs moteurs SQL à terme.
- Interfaces françaises et anglaises.
- APIs externes désactivables.
- Maintenance, observabilité et évolutivité.

---

# Phase 0 — Fondations techniques

**Objectif :** disposer d'un monorepo reproductible et d'applications capables de démarrer.

## 0.1 — Initialisation

- [x] Initialiser Git.
- [x] Configurer pnpm Workspaces.
- [x] Créer le monorepo.
- [x] Configurer TypeScript et les outils de qualité.
- [x] Configurer ESLint et Prettier.
- [x] Ajouter `.gitignore` et `.env.example`.
- [x] Définir les conventions de développement des bibliothèques et du SDK.
- [x] Préparer les scripts communs de développement et de test (pile démarrable via `pnpm dev`, Core seul via `pnpm dev:core`).

## 0.2 — Backend Core

- [x] Initialiser NestJS.
- [x] Mettre en place la configuration des environnements.
- [x] Créer un gestionnaire d'erreurs commun.
- [x] Implémenter la journalisation structurée.
- [x] Créer `/health` (vitalité du processus uniquement).
- [x] Initialiser la documentation OpenAPI interne (activation explicite).
- [x] Préparer les interfaces des services du Core (contrats applicatifs, injection NestJS et adaptation vers le SDK ; services métier explicitement indisponibles).

## 0.3 — Frontend et BFF

- [x] Initialiser React avec Vite.
- [x] Configurer le routage frontend.
- [x] Créer le BFF NestJS.
- [x] Définir le contrat BFF ↔ Core.
- [x] Configurer les échanges et la gestion des erreurs.
- [x] Créer le layout principal Orkobi.
- [x] Préparer les thèmes clair et sombre.
- [x] Configurer l'internationalisation FR/EN.

## 0.4 — Infrastructure

- [x] Configurer PostgreSQL.
- [x] Créer le système de migrations.
- [x] Configurer Docker Compose.
- [x] Configurer les volumes persistants.
- [x] Ajouter les contrôles de santé des services.
- [x] Vérifier le redémarrage complet de l'environnement.
- [x] Documenter la procédure d'installation.

---

# Phase 1 — Orkobi Core 0.1.0-EXP

**Objectif :** première plateforme administrable et multi-organisation fonctionnelle.

## 1.1 — Installation initiale

- [x] Détecter si une instance est déjà initialisée.
- [x] Créer un assistant d'installation.
- [x] Vérifier la connexion SQL.
- [x] Créer le premier administrateur plateforme.
- [x] Bloquer les nouvelles initialisations après installation.
- [x] Journaliser les opérations sensibles.

## 1.2 — Identity Manager

- [x] Créer les identifiants uniques des utilisateurs.
- [x] Implémenter l'authentification locale.
- [x] Sécuriser le stockage des mots de passe.
- [x] Implémenter les sessions serveur.
- [x] Configurer les cookies sécurisés et protections CSRF.
- [x] Implémenter connexion et déconnexion.
- [x] Implémenter l'expiration et la révocation des sessions.
- [x] Créer la page Profil.
- [x] Préparer le modèle des identités OIDC externes.

## 1.3 — Organization Manager

- [x] Créer les identifiants uniques d'organisation.
- [x] Permettre la création d'une entreprise ou association.
- [x] Implémenter les appartenances utilisateur/organisation.
- [x] Permettre plusieurs organisations par utilisateur.
- [x] Gérer la sélection de l'organisation active.
- [x] Séparer les paramètres de chaque organisation.
- [x] Vérifier l'isolation des données entre organisations.

## 1.4 — Security Manager

- [x] Créer les rôles et permissions.
- [x] Séparer administrateur plateforme et administrateur organisation.
- [x] Implémenter les contrôles d'accès côté Core.
- [x] Refuser par défaut les opérations non autorisées.
- [x] Implémenter l'audit des actions sensibles.
- [x] Protéger les endpoints administratifs.
- [x] Tester les accès inter-organisations non autorisés.

## 1.5 — Administration

- [x] Créer le dashboard administratif minimal.
- [x] Gérer les utilisateurs.
- [x] Gérer les organisations.
- [x] Gérer les appartenances et rôles.
- [x] Afficher l'état des services.
- [x] Afficher la version d'Orkobi.
- [x] Consulter les journaux d'audit.

### Critères de validation V0.1.0

- [x] Installation initiale réussie.
- [x] Administrateur local fonctionnel.
- [x] Connexion et déconnexion fonctionnelles.
- [x] Création de deux organisations.
- [x] Gestion des utilisateurs et de leurs appartenances.
- [x] Isolation des organisations vérifiée par tests.
- [x] Redémarrage sans perte de données.
- [x] Tests automatisés essentiels réussis.

---

# Phase 2 — Orkobi Core 0.2.0-EXP

**Objectif :** poser les bases du fonctionnement modulaire.

## 2.1 — Module Manager

- [x] Définir le manifeste standard des modules.
- [x] Créer un registre central des modules.
- [x] Déclarer les dépendances entre modules.
- [x] Gérer les versions compatibles.
- [x] Gérer activation et désactivation.
- [x] Permettre l'activation par organisation.
- [x] Bloquer la désactivation en cas de dépendance critique.
- [x] Conserver les données lors d'une désactivation.

## 2.2 — Capability Registry

- [x] Créer le catalogue officiel des capabilities.
- [x] Distinguer capabilities, exigences et permissions.
- [x] Définir les capacités obligatoires et facultatives.
- [x] Détecter les capacités disponibles.
- [x] Gérer les fonctionnalités limitées.
- [x] Documenter les contrats du Core.

## 2.3 — Data Access Manager

- [x] Créer les abstractions d'accès SQL du SDK.
- [x] Contrôler les accès aux données par organisation.
- [x] Définir la propriété des ressources par module.
- [x] Préparer la déclaration des tables.
- [x] Préparer les migrations propres aux modules.
- [x] Refuser les opérations non autorisées.

## 2.4 — Premier module officiel

- [x] Créer un module de démonstration.
- [x] Déclarer son manifeste.
- [x] Déclarer ses permissions.
- [x] Créer ses ressources via le Core.
- [x] Intégrer ses pages au frontend.
- [x] Tester activation, désactivation et conservation des données.

### Critères de validation V0.2.0-EXP

- [x] Manifeste démo valide et synchronisé au démarrage des opérations modules.
- [x] Activation plateforme puis activation par organisation avec contrôle des dépendances.
- [x] Données de module isolées par organisation et conservées après désactivation.
- [x] Audit des opérations de module.
- [x] Interface modules et notes de démonstration fonctionnelles.
- [x] Tests unitaires et d'intégration réussis.

---

# Phase 3 — Orkobi Core 0.3.0

**Objectif :** renforcer les services d'identité et d'infrastructure.

## 3.1 — Authentification avancée

- [x] Ajouter les fournisseurs OIDC externes.
- [x] Permettre la liaison des identités.
- [x] Ajouter la MFA locale.
- [x] Prévoir les mécanismes de récupération sécurisés.
- [x] Gérer les sessions actives depuis le profil.

## 3.2 — API Access Manager

- [x] Séparer les API internes des API d'intégration.
- [x] Autoriser la désactivation globale des intégrations.
- [x] Ajouter les restrictions par organisation.
- [x] Gérer les identités et jetons d'intégration.
- [x] Définir scopes, expiration et révocation.
- [x] Journaliser les appels sensibles.
- [x] Sécuriser l'authentification BFF ↔ Core.

## 3.2-BIS — Erreurs et composants partagés

- [x] Unifier les filtres d'erreurs HTTP du Core et du BFF (`publicHttpError`).
- [x] Capturer les exceptions et rejets non interceptés côté interface.
- [x] Centraliser le mapping code d'erreur → message affiché.
- [x] Ajouter une bannière d'erreurs activable en développement.
- [x] Créer les composants réutilisables `Button`, `Field`, `Notice` (`@orkobi/sdk-ui`, source `sdk/ui/`).
- [x] Migrer les usages de boutons et messages du frontend.
- [x] Fournir notre propre kit UI/CSS natif, sans framework CSS externe, intégré au SDK.
- [x] Documenter les composants, thèmes, icônes Papicons et consignes pour les futurs prompts et IA.

## 3.3 — Services optionnels

- [x] Ajouter un adaptateur Redis.
- [x] Gérer le cache avec ou sans Redis.
- [x] Préparer un système de files de tâches.
- [x] Mesurer les performances et identifier les besoins d'optimisation.

## 3.4 — Job Engine

- [x] Créer le planificateur interne.
- [x] Permettre aux modules de déclarer leurs tâches.
- [x] Ajouter les tâches ponctuelles et récurrentes.
- [x] Contrôler les permissions et l'organisation d'exécution.
- [x] Gérer erreurs, retries et timeouts.
- [x] Éviter les exécutions concurrentes involontaires.
- [x] Journaliser les exécutions.
- [x] Suspendre les tâches lors de la désactivation d'un module.

---

# Phase 4 — Orkobi SDK 0.4.0

**Objectif :** permettre le développement d'extensions externes contrôlées.

- [x] Distribuer les contrats du SDK dans les exports et archives locales versionnées (registre externe distinct).
- [x] Fournir une documentation développeur.
- [x] Définir le manifeste des plugins tiers.
- [x] Déclarer tables, migrations et ressources.
- [x] Déclarer permissions et capabilities.
- [x] Déclarer dépendances et versions compatibles.
- [x] Mettre en place l'isolation d'exécution des plugins.
- [x] Contrôler tous les accès aux ressources sensibles.
- [x] Préparer un validateur de plugins.
- [x] Définir les règles de compatibilité frontend.
- [x] Implémenter installation et retrait sécurisés.
- [x] Tester un plugin externe de démonstration.

---

# Phase 5 — Compatibilité et services avancés

**Objectif :** étendre les capacités sans compromettre le fonctionnement minimal.

Guide : [PHASE_5.md](PHASE_5.md), [preuves de revue](REVIEW_PHASE_5.md).
Les cases « étudier/évaluer » renvoient aux [décisions de services](SERVICES_ADVANCED.md) ;
les fournisseurs NoSQL, S3 et Aion restent non implémentés et indisponibles.

## Moteurs SQL

- [x] Développer l'adaptateur MariaDB.
- [x] Développer l'adaptateur MySQL.
- [x] Tester les migrations sur chaque moteur.
- [x] Détecter les capabilities propres aux moteurs.
- [x] Afficher les limitations dans l'administration.
- [x] Refuser les modules dont les exigences obligatoires sont absentes.

## Autres services

- [x] Étudier l'intérêt réel d'un moteur NoSQL facultatif.
- [x] Limiter initialement son usage aux services techniques globaux.
- [x] Étudier le stockage objet compatible S3.
- [x] Ajouter les outils de diagnostic système.
- [x] Améliorer la supervision et les métriques.
- [x] Évaluer l'intégration d'Aion comme orchestrateur externe.

---

# Phase 6 — Orkobi Store

**Objectif :** distribuer et maintenir les extensions.

Guide : [PHASE_6.md](PHASE_6.md), [preuves de revue](REVIEW_PHASE_6.md).
API indépendante exécutée localement en Docker ; aucune ouverture d’un registre
Internet officiel ou publication npm implicite. Les racines de confiance sont
configurées par l’opérateur, sans source distante prédéfinie.

- [x] Définir le registre public des plugins.
- [x] Définir les catalogues de versions.
- [x] Héberger l'API Store indépendamment du Core.
- [x] Permettre les dépôts officiels et communautaires.
- [x] Vérifier provenance, intégrité et signatures.
- [x] Afficher permissions, tables et dépendances.
- [x] Ajouter la compatibilité Core / SDK / SQL.
- [x] Gérer les mises à jour et les demandes de nouveaux droits.
- [x] Ajouter les dépôts privés.
- [x] Garantir le fonctionnement d'Orkobi sans Store accessible.

---

# Phase 7 — Modules métier et premières versions stables

**Objectif :** transformer le Core en ERP réellement exploitable.

Périmètre livré en expérimental : [guide Phase 7](PHASE_7.md),
[règles, preuves et limites](REVIEW_PHASE_7.md). France et EUR confirmés par le
porteur ; aucune plateforme agréée configurée.

- [x] CRM : contacts, prospects/clients, coordonnées et archives.
- [x] Catalogue : biens/services, références uniques, prix et TVA.
- [x] Ventes : devis chiffrés, numérotés et figés, accord/refus, préparation de facture non fiscale.
- [ ] Facturation fiscale : plateforme agréée, mentions complètes, formats, transmission et réception, avoirs et conservation à traiter.
- [x] Stocks : entrepôts, soldes, mouvements immuables et compensation, refus du négatif.
- [x] Projets : projets, budgets indicatifs et tâches, clôture protégée.
- [x] Associations : adhérents, cotisations uniques par période et règlement enregistré.
- [x] Documents : pièces SQL bornées, intégrité et téléchargement autorisé.
- [x] Rapports : agrégats SQL complets filtrés selon les droits et modules actifs.
- [x] RH administratif : annuaire et congés, approbation distincte ; hors paie et déclarations.
- [x] Permissions explicites, références liées à l'organisation, révisions, idempotence,
      audit atomique, migrations sur trois moteurs, écrans SDK UI FR/EN et recettes.

Les cases cochées concernent ce premier périmètre décrit dans le guide ; elles
n'annoncent pas des modules exhaustifs ni certifiés. S3, archivage probant,
valorisation des stocks, comptabilité, paie et automatisation RGPD restent hors
périmètre. Les données de test sont synthétiques dans des services SQL locaux réels.

Conditions encore ouvertes avant une première version stable :

- [ ] Recette utilisateur sur des processus réels et reprise des données existantes.
- [ ] Validation métier/réglementaire des documents, conservation et données personnelles.
- [ ] Intégration et recette de la plateforme agréée avant toute émission fiscale.
- [ ] Qualification de charge, sauvegarde/restauration et exploitation de l'environnement cible.
- [ ] Décision explicite de version stable et de déploiement.

La sortie stable sera décidée à partir de la fiabilité réelle du produit, pas
uniquement du nombre de fonctionnalités disponibles.

---

# Règles de développement

1. Le Core reste indépendant des modules métier.
2. Une opération métier doit respecter le contexte d'organisation autorisé.
3. Aucun plugin externe ne reçoit d'accès direct illimité aux ressources système.
4. Les opérations destructrices nécessitent une validation explicite.
5. Les migrations doivent être versionnées et testées.
6. Les permissions ne sont jamais accordées implicitement.
7. Les API d'intégration restent désactivées par défaut.
8. PostgreSQL est le moteur de référence.
9. Redis, NoSQL et le Store ne sont jamais des dépendances obligatoires du Core minimal.
10. Toute fonctionnalité annoncée comme terminée doit être testée et vérifiable.

---

# Prochaine étape

**Phases 0 à 6 traitées ; premier périmètre Phase 7 livré en expérimental.**

La suite porte sur la recette métier et les conditions de stabilité ci-dessus,
avec la facturation fiscale maintenue bloquée sans fournisseur.

La version produit est **0.3.0-dev.1**, canal de développement, sans publication stable implicite.
Voir les [notes de version](RELEASE_0_3_0_DEV_1.md) ; les preuves historiques restent datées.
Le [Store de Phase 6](PHASE_6.md) ajoute la distribution signée et privée ;
les [preuves](REVIEW_PHASE_6.md) distinguent recettes locales et hébergement public.
La [Phase 5](PHASE_5.md) fournit les moteurs alternatifs et le diagnostic ;
son [rapport](REVIEW_PHASE_5.md) distingue les tests réels et les services étudiés.
Le [guide Phase 3](PHASE_3.md) décrit identité et intégrations ; le
[Job Engine](JOB_ENGINE.md) décrit cache mémoire/Redis et tâches durables.
Le [kit UI SDK](UI_SDK.md) fixe les règles CSS natives et les icônes Papicons
pour les futures extensions. Les [preuves de revue](REVIEW_PHASE_3.md) distinguent
les contrôles unitaires, SQL/Redis réels, navigateur synthétique et les limites
qui restent propres au déploiement.

La [Phase 4](PHASE_4.md) fournit les extensions tierces contrôlées, la documentation
développeur et les archives SDK locales. Les [preuves de revue](REVIEW_PHASE_4.md)
précisent les tests, la frontière d’exécution et ses limites.

Les conditions de publication sur un registre externe et de production restent distinctes.

Le [guide de Phase 2](PHASE_2.md) décrit le Module Manager, le Capability
Registry, le Data Access Manager et le module `orkobi.demo`, avec leurs tests.

Les preuves et limites du Core figurent dans [CORE.md](CORE.md) et la
[revue 0.1/0.2](REVIEW_PHASE_0.md). Le [guide frontend/BFF](FRONTEND_BFF.md)
décrit la livraison 0.3, ses tests HTTP et navigateur, et les services métier
qui restent indisponibles.

Le [guide infrastructure](INFRASTRUCTURE.md) décrit PostgreSQL, les migrations,
Compose et la recette réelle de redémarrage avec conservation des données.

Le [guide de Phase 1](PHASE_1.md) décrit installation, identité, organisations,
délégation et administration ; les [preuves de sécurité](PHASE_1_SECURITY.md)
précisent l'isolation applicative et les conditions restant ouvertes.

**Orkobi s'adapte à vous.**
`````
