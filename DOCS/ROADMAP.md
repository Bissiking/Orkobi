# Roadmap du Core et des futurs paquets

Révision du **6 décembre 2026**. La demande « Core uniquement » remplace le pilote
Contacts et les anciens jalons d’adoption CRM. Les anciennes roadmaps sont archivées.
Aucun module métier de remplacement n’est développé dans cette étape.

## Fondation actuelle

- [x] Retirer les workspaces métier, Contacts et démonstration ; aucune dépendance
      de compilation du Core ou du web vers un paquet applicatif.
- [x] Retirer routes, formulaires, modèles, port SDK métier privilégié et application Store.
- [x] Conserver identité, organisations, permissions, sessions, administration,
      audit, runtime isolé, jobs et accès générique aux données.
- [x] Retirer les migrations applicatives du catalogue neuf, conserver leurs
      checksums et leur SQL archivé pour reconnaître les anciennes bases.
- [x] Preuves d’installation vide, transition et conservation des
      données sur PostgreSQL, MariaDB et MySQL ; shell réel desktop/mobile vérifié.
- [x] Ranger documentation active, guides et archives ; actualiser les directives.

## Stabilisation du Core

- [x] Qualifier les contrats fondamentaux SDK/API et le shell sur un registre vide.
- [ ] Qualifier le protocole ODP sur les autres SQL ; conserver NoSQL et plusieurs
      connexions comme objectifs obligatoires, sans simuler un fournisseur.
- [ ] Mesurer coût/concurrence du garde, du cache et des workers, sans affaiblir
      révocation, isolation, effets contrôlés ou délais.
- [ ] Documenter sauvegarde/restauration et migration opérateur sur base représentative.

## Distribution future

- [ ] Figer le format [`.orkobi.zip`](PLATFORM/PACKAGES.md), signatures, limites,
      dépendances, manifests et règles de migration.
- [ ] Import local hors réseau avec quarantaine, revue administrateur et recette
      de reprise après panne ; paquet de test uniquement.
- [ ] Dépôt embarqué facultatif et profils d’initialisation ; Core seul par défaut.
- [ ] Prouver une installation entièrement hors ligne avec tous les prérequis locaux.
- [ ] Construire le futur Store comme autre source du même installateur.
- [ ] Développer ensuite les applications indépendantes via ces seuls contrats.

Une application embarquée dans un média n’est jamais compilée dans le Core,
installée pour toutes les organisations ou autorisée implicitement. Aucun numéro
produit futur, licence définitive, publication ou déploiement décidé ici.
