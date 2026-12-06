---
name: Orkobi
description: Un espace de gestion modulaire, clair et adaptable.
colors:
  page: '#f5f7fa'
  surface: '#fff'
  surface-soft: '#f1f4f8'
  ink: '#223047'
  muted: '#627087'
  line: '#e0e6ee'
  accent: '#2458bb'
  accent-hover: '#1c479a'
  accent-soft: '#eaf0fc'
  on-accent: '#fff'
  success: '#24704f'
  warning: '#81571b'
  warning-soft: '#fff6e7'
  ring: '#437ce4'
  dark-page: '#151b26'
  dark-surface: '#1c2432'
  dark-surface-soft: '#242e3f'
  dark-ink: '#e1e8f4'
  dark-muted: '#a2b0c5'
  dark-line: '#334156'
  dark-accent: '#91b6ff'
  dark-accent-hover: '#b0caff'
  dark-accent-soft: '#2a3b5d'
  dark-on-accent: '#142643'
  dark-success: '#8acbab'
  dark-warning: '#e4bb7a'
  dark-warning-soft: '#372d21'
  dark-ring: '#91b6ff'
typography:
  headline:
    fontFamily: "'Manrope Variable', sans-serif"
    fontSize: '27px'
    fontWeight: 750
    lineHeight: 1.35
    letterSpacing: '-0.035em'
  title:
    fontFamily: "'Manrope Variable', sans-serif"
    fontSize: '17px'
    fontWeight: 700
    letterSpacing: '-0.025em'
  body:
    fontFamily: "'Manrope Variable', sans-serif"
    fontSize: '12px'
    lineHeight: 1.75
  label:
    fontFamily: "'Manrope Variable', sans-serif"
    fontSize: '11px'
    fontWeight: 650
rounded:
  badge: '4px'
  control: '6px'
  navigation: '7px'
  option: '9px'
  panel: '12px'
spacing:
  xs: '4px'
  sm: '8px'
  control-gap: '10px'
  md: '12px'
  grid: '16px'
  mobile-gutter: '18px'
  panel-heading: '20px'
  lg: '24px'
  panel: '30px'
  desktop-gutter: '40px'
components:
  button-primary:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.on-accent}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: '10px 15px'
  button-primary-hover:
    backgroundColor: '{colors.accent-hover}'
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: '10px 15px'
  button-disabled:
    backgroundColor: '{colors.surface-soft}'
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: '10px 15px'
  search-field:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    rounded: '{rounded.navigation}'
    padding: '0 12px'
    width: '300px'
  navigation-active:
    backgroundColor: '{colors.accent-soft}'
    textColor: '{colors.accent}'
    rounded: '{rounded.navigation}'
    padding: '10px 12px'
  preparation-label:
    backgroundColor: '{colors.surface-soft}'
    textColor: '{colors.muted}'
    rounded: '{rounded.badge}'
    padding: '4px 7px'
  module-card:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    rounded: '{rounded.panel}'
    padding: '22px'
  theme-option-selected:
    backgroundColor: '{colors.accent-soft}'
    textColor: '{colors.ink}'
    rounded: '{rounded.option}'
    padding: '20px 18px'
---

# Design Orkobi — environnement modulaire

Révision du 3 décembre 2026. Ce document prescrit la cible UX ;
les mécanismes dynamiques restent à développer. Les tokens ci-dessus et
`sdk/ui/src/styles.css` conservent l’identité existante. Les preuves historiques
sont dans [REVIEW_UX](DOCS/ARCHIVE/PHASES/REVIEW_UX.md) ; aucun rendu n’est vérifié par cette mission.

## Direction conservée

Un espace de gestion clair, familier et dense avec mesure : Manrope Variable
auto-hébergée, bleu fonctionnel, encre ardoise, surfaces plates et bordures fines,
marque géométrique, sans ombres décoratives. Thèmes clair, sombre et système,
FR par défaut et EN disponibles. Les composants consomment les tokens sémantiques ;
la couleur d’état est toujours accompagnée d’un texte. Les anciennes tailles
compactes ne doivent pas être généralisées au texte courant. Ne pas changer
arbitrairement la palette, la marque ou l’échelle visuelle.

## Usage et hiérarchie

L’utilisateur vient accomplir une tâche dans une organisation donnée. L’en-tête
rend toujours ce contexte identifiable, avec changement contrôlé d’organisation.
La navigation distingue espace technique du Core, modules autorisés et préférences.
L’accueil sans métier expose organisations et accès autorisés, puis un état vide
utile : « Aucun module actif » et, si permis, une action vers le catalogue configuré.
Aucune statistique inventée, aucune installation requise, aucune grille figée des
neuf modules actuels comme socle de l’expérience.

Les modules déclarent menus, routes, pages, widgets, tableaux, formulaires, actions
et notifications dans un contrat contrôlé. Le shell compose les contributions
actives et permises ; installation seule ne signifie ni activation ni droit d’accès.
Les [contrats frontend/BFF](DOCS/PLATFORM/FRONTEND_BFF.md) portent validation et sécurité.
Le shell ne contient pas les règles métier ou traductions privées d’un module.

## Navigation, espaces et URL

Un titre décrit la tâche, un fil d’Ariane fournit le chemin réel et le module
reste identifiable. Recherche, filtres, pagination et section sont retrouvables
par URL. Les liens profonds restent stables ; une contribution désactivée renvoie
un état indisponible explicite sans fuite de données. Les anciennes URL métier
nécessitent un plan de compatibilité, pas une suppression silencieuse.
Les espaces clients, membres, salariés ou fournisseurs sont des contributions
optionnelles avec audiences explicites, distinctes des permissions du Core.
L’organisation ne choisit pas forcément ces quatre catégories.

## Composants et contenu

Utiliser [@orkobi/sdk-ui](DOCS/GUIDES/UI_SDK.md) et ses styles CSS natifs : Button, Field,
Notice, AppIcon, tableaux, champs, états vides, confirmations et contrôles
existants. Le squelette `Skeleton` reste actuellement applicatif dans
`apps/web/src/platform/components.tsx` ; ne pas le présenter comme export SDK.
Pas de framework CSS externe, CSS-in-JS ou kit concurrent. Le SDK reste
sans contexte plateforme et sans registre de traduction hôte ; l’appelant fournit
les libellés, données, validations métier et actions. `type="submit"` est explicite.
AppIcon/Papicons conserve licence MIT et provenance ; les icônes de navigation
existantes restent cohérentes. Aucun HTML, CSS, SVG ou bundle tiers arbitraire
n’est injecté dans la session authentifiée.

## États et transitions obligatoires

| Situation                          | Comportement attendu                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| Premier chargement                 | Squelette stable, `aria-busy`, aucune donnée fabriquée                        |
| Actualisation du même contexte     | Données conservées et état de rafraîchissement annoncé                        |
| Changement d’identité/organisation | Retirer les anciennes données et caches de vue avant chargement               |
| Liste vide                         | Explication et action pertinente si autorisée                                 |
| Connexion indisponible             | Erreur récupérable et reprise ; aucun changement automatique de stockage      |
| Permission refusée/révoquée        | Message approprié, données retirées, aucune confiance dans le menu masqué     |
| Module désactivé                   | État explicite et conservation des données côté stockage                      |
| Sauvegarde                         | Retour unique annoncé, erreurs de champs associées et résumé focalisé         |
| Modifications non enregistrées     | Indicateur visible et confirmation avant navigation/changement d’organisation |
| Action destructive                 | Dialogue natif, Annuler au focus initial, Échap/voile, retour du focus        |
| Catalogue ou Store inaccessible    | Socle et modules installés utilisables, message limité au catalogue           |

Les textes ne présentent jamais une préparation non fiscale comme une facture
émise, une compatibilité inconnue comme disponible ou une émulation comme native.
L’administrateur voit garanties, limites et nouveaux droits avant confirmation.
Les secrets et destinations physiques ne sont pas exposés aux utilisateurs de module.

## Clavier, responsive et accessibilité

Conserver lien d’évitement, landmarks, labels, focus visible et retour de focus,
titres de document localisés, `scope="col"`, erreurs reliées aux champs et annonce
des états sans couleur seule. Respecter `prefers-reduced-motion` ; aucune animation
nécessaire à la compréhension. Le drawer mobile utilise le dialogue natif,
Échap, fermeture sur navigation et bouton nommé avec `aria-expanded`.

Préserver les repères 620 / 879 / 1180 / 1600 px, vérifier à 320 et 390 px,
ordinateur et zoom. Sous 620 px, en-tête sur deux lignes sans mots tronqués.
Cibles tactiles existantes d’au moins 40 px ; les tableaux débordent dans leur
région nommée, jamais sur toute la page. La navigation et les actions essentielles
restent accessibles sans survol. Contenus longs et traductions ne cassent pas le shell.

## Preuves attendues avant une future livraison UI

Vérifier Core vide puis Contacts installé, refus/révocation, désactivation,
chargements et panne de catalogue en FR/EN, clair/sombre, clavier et mobile.
Séparer API synthétiques, vrais Core/BFF/SQL isolés et production.
Voir [ROADMAP_UX](ROADMAP_UX.md) et [l’audit](DOCS/ARCHIVE/PLATFORM_FIRST/2026-12-03/AUDIT_PLATFORM_FIRST.md).
