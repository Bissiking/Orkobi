# Frontend et BFF extensibles

> **6 décembre 2026 : Core sans application.** Les anciens pilotes et modules métier
> ont été retirés. Voir le [Core courant](CORE.md) et les paquets futurs ;
> les contrats généraux ci-dessous ne promettent pas une application embarquée.

Statut : shell technique livré et contributions futures `draft-1` ; ancien audit dans l’[audit](../ARCHIVE/PLATFORM_FIRST/2026-12-03/AUDIT_PLATFORM_FIRST.md).

## Existant et frontières à conserver

`apps/web` utilise React/Vite, `apps/bff` NestJS distinct du Core. Le navigateur
contacte `/api` sur sa propre origine ; Vite relaie au BFF. Le BFF sert aussi le
frontend compilé et le repli SPA. Le Core reste l’autorité de session/permissions.
Le relais ferme les routes, cookies et en-têtes admis ; les anciens endpoints
`business` et Store sont retirés. Ne pas élargir le proxy pour installer un paquet. Préserver CSRF, contrôle d’origine, token interne, filtrage des
réponses et absence de relai d’Authorization/Host/X-Forwarded utilisateur arbitraire.

## Contributions publiques proposées

Le module déclare, par format versionné et schéma fermé :

| Contribution       | Champs/logique à contractualiser                                                          |
| ------------------ | ----------------------------------------------------------------------------------------- |
| Route/page/menu    | ID namespacé, chemin relatif, libellés FR/EN, icône du catalogue, audience et permissions |
| Formulaire         | Champs typés, règles d’affichage, requête/action nommée, erreurs associées                |
| Tableau/widget     | Source logique, projections, colonnes, tri/pagination et bornes                           |
| Action             | ID, paramètres/sortie, permission, état, confirmation si nécessaire                       |
| Notification       | Message localisé, type, audience, destination autorisée et rétention                      |
| API                | Méthode/route logique, contrat d’entrée/sortie, permission/scopes, quota et échéance      |
| Espace utilisateur | Audience explicite et navigation autorisée, sans rôle Core implicite                      |

Le Core valide les contributions à l’installation et compose un registre lié au
module/digest/organisation actifs. Le BFF et le shell consultent une vue autorisée.
Les routes sont préfixées/namespacées ; conflits, réservations système, traversées,
redirections externes non permises et paramètres ambigus sont rejetés avant activation.
Une API déclarée n’est accessible que si l’API d’intégration correspondante est
activée et l’utilisateur/jeton autorisé ; pas de publication externe automatique.
Le format exact des routes génériques est à décider, pas disponible actuellement.

## Runtime et rendu

Le host rend les déclarations avec [SDK UI](../GUIDES/UI_SDK.md), sans JS/CSS/HTML externe
arbitraire. Aucune importation d’un bundle plugin dans la session authentifiée.
Les handlers backend utilisent le runtime isolé et le pont SDK ; chaque requête
est autorisée côté Core même si la navigation est masquée. Les règles métier restent
au module et au serveur, pas dans le kit UI ni le routeur hôte.

Le contrat doit permettre un nouveau module compatible sans changement spécifique
au Core, BFF ou frontend principal. Les pages actuelles `/business/:module/:entity?/:id?`
et le rendu tiers API 1 servent de patrimoine, pas de format universel déjà suffisant.
Prévoir un mapping d’anciennes URL et de permissions sans casser les liens existants.

## UX et invalider le contexte

Suivre [DESIGN](../../DESIGN.md) : navigation dynamique, titres, menus autorisés,
états chargement/vide/erreur, révocation, modules indisponibles, FR/EN, thèmes,
clavier et mobile. Un changement utilisateur/organisation retire les données de
l’ancien contexte et invalide caches de vues avant chargement. Les brouillons et
changements non sauvegardés exigent une confirmation de navigation adaptée.
Un module absent/désactivé ne donne pas une erreur opaque ou un accès résiduel.

## Validation et exploitation

Ordinateur/mobile, 320/390 px et grand écran, FR/EN et clair/sombre, clavier,
longs libellés, routes conflictuelles, deep links, module retiré, changement de rôle
et de contexte pendant la requête. Vérifier le BFF avec entrées malformées et routes
non déclarées. Distinguer navigateur synthétique et vrais Core/BFF/SQL isolés.
Le [guide infrastructure](../GUIDES/INFRASTRUCTURE.md) conserve les commandes actuelles et
les [archives](../ARCHIVE/2026-12-03/README.md) l’ancien guide frontend.
