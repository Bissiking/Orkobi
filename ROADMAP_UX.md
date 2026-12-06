# Roadmap UX — plateforme extensible

Révision documentaire du 3 décembre 2026, cible non implémentée. L’identité et
les primitives existantes sont conservées dans [DESIGN](DESIGN.md) et
[UI_SDK](DOCS/GUIDES/UI_SDK.md). Les lots UX terminés en novembre restent dans
[l’archive](DOCS/ARCHIVE/2026-12-03/README.md) et [REVIEW_UX](DOCS/ARCHIVE/PHASES/REVIEW_UX.md) ;
ils ne valident pas les interfaces dynamiques futures.

| Lot                              | Dépendance roadmap plateforme | Critère de validation                                                                                               |
| -------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| UX1 — Core sans métier           | PF1/PF6                       | Accueil utile avec registre vide ; organisation, administration et préférences accessibles                          |
| UX2 — Contrats de contributions  | PF2/PF7                       | Pages/menus/routes/actions/tables/formulaires nommés, localisés et autorisés ; aucun code tiers arbitraire          |
| UX3 — Administration des besoins | PF4/PF7                       | Permissions, garanties et émulations expliquées ; connexion choisie et persistée ; aucun secret dans la vue module  |
| UX4 — Contacts vertical          | PF8                           | Liste, fiche et édition par SDK UI ; URL, révision, brouillons, retours de sauvegarde et refus cohérents            |
| UX5 — Cycle et pannes            | PF9                           | Module désactivé, droit révoqué, connexion/Store indisponibles, conflit de révision et migration incomplète traités |
| UX6 — Espaces optionnels         | Après PF9                     | Audience client/membre/salarié/fournisseur déclarée si utile, sans taxonomie métier imposée au Core                 |

- [ ] UX1 à UX3 spécifiés, implémentés et vérifiés sur contrats stabilisés.
- [ ] UX4 et UX5 démontrés avec Contacts indépendant et vrais services isolés.
- [ ] UX6 étudié selon besoins des modules, sans bloquer le pilote.

Pour chaque lot : SDK UI/CSS natif, FR/EN, clair/sombre/système, clavier/focus,
chargement/vide/erreur et changement de contexte ; 320/390 px et ordinateur,
libellés longs, zoom, absence de débordement global. Distinguer recette à API
synthétiques et pile Core/BFF/SQL isolée. Aucun écran n’est modifié ou rendu
pendant la mission documentaire actuelle. Voir [la roadmap](DOCS/ROADMAP.md).

## Point de contrôle avancé proposé

La preuve S3 de la [roadmap plateforme](DOCS/ROADMAP.md) vérifie dès PF2 que Contacts
est exprimable par les contributions déclaratives et le SDK UI. Elle précède
l’implémentation complète d’UX2/UX4 et ne valide pas toutes les interfaces futures.
Le détail et les limites sont soumis à D20/D23 ; aucun bundle tiers n’est introduit
pour contourner un renderer insuffisant.
