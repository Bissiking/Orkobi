# Core autonome

Référence courante, **6 décembre 2026**. Orkobi ne livre aucune application métier.

## Composants conservés

- Core NestJS et BFF, shell React d’installation et d’administration.
- Authentification locale/OIDC/MFA, comptes, organisations, sessions, rôles,
  permissions et audit technique.
- Registres génériques de modules, connexions, capacités et résolutions.
- SDK de types, services Core, kit UI natif et contrat de données `odp/1`.
- ODA → ODG/ODS → ODP → ODE, premier adaptateur PostgreSQL et refus des capacités
  non qualifiées. Les services techniques historiques restent compatibles MariaDB/MySQL.
- Runtime QuickJS/WASM, pont JSON borné, jobs génériques et cache technique facultatif.
- `lib/packages` : empreintes, signatures et validation des artefacts ; aucun service
  Store, catalogue public ou paquet métier chargé automatiquement.

`apps/core` ne dépend d’aucun paquet applicatif. Le registre compilé est vide ; les
handlers de jobs métier et le port SDK métier privilégié ont été retirés. Le web
ne référence plus de définition ERP compilée. Les types d’organisation historiques
`business|association` restent un choix de configuration du Core, pas deux applications.

## Composants retirés

Contacts indépendant, CRM, produits, devis/facturation, stock, projets, adhérents,
documents métier, rapports, RH, démonstration et prototype d’application Store.
Leurs routes, interfaces, modèles, dépendances et tests applicatifs sont retirés.
Aucun répertoire Clients, formulaire de devis ou autre remplacement n’est créé.
Les sources antérieures restent accessibles dans l’historique Git.

Le dépôt conserve seulement des fixtures sous `tests/fixtures`, pour éprouver
isolation, permissions, protocole, jobs et consommation du SDK hors workspace.
Elles ne sont ni des workspaces applicatifs, ni enregistrées lors du démarrage.

## Installation et initialisation sans application

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm typecheck
pnpm infra:init
# Examiner la configuration générée et choisir explicitement la base.
pnpm infra:up
```

La pile contient la base technique, le migrateur, le Core et le BFF. L’interface
`/setup` permet de créer le premier administrateur avec le jeton d’installation,
puis une organisation et ses rôles. `/modules` affiche un état vide. Aucune
application, source Store ou ressource métier n’est nécessaire à cette séquence.
Les jobs et Redis sont facultatifs. `/health` ne constitue pas un test SQL ; utiliser
la readiness. Voir [le guide d’exploitation](../GUIDES/INFRASTRUCTURE.md).

Une installation fraîche n’exécute plus `0004_module_demo` ni `0011_business` et ne
crée pas les schémas/tables applicatifs correspondants. Les identifiants des autres
migrations et leur SQL sont conservés : les trous dans la numérotation sont voulus.
Les empreintes des migrations retirées permettent de reconnaître un ancien historique
sans réintroduire leurs applications ; voir [la transition](../GUIDES/CORE_TRANSITION.md).

## Garanties techniques maintenues

Contexte serveur, isolation d’organisation et refus par défaut ; permissions métier
futures distinctes des champs et des effets auxiliaires. Révocation à l’admission
avec génération SQL sous barrière, invalidation entre Core et échéance maximale de
5 s pour un lot déjà admis. QuickJS compose un lot déclaratif ; aucune transaction
métier n’attend du code guest arbitraire. Mutation, réussite et idempotence partagent
une transaction SQL ; échecs/refus peuvent être journalisés séparément après rollback.
Un résultat potentiellement commité reste `outcome_unknown`, jamais une fausse
promesse d’annulation. Le cache ne remplace pas l’autorité SQL.

## Limites actuelles

Le protocole exécutable `odp/1` est réduit à des lots CRUD, chaînes/booléens/int32,
projections/filtres bornés, révisions et idempotence. PostgreSQL est le seul
adaptateur ODP qualifié ; Multi-SQL, NoSQL et plusieurs connexions restent des
objectifs obligatoires. Aucun lecteur ZIP, dépôt embarqué installable, boutique,
renderer applicatif universel ou mise à jour automatique n’est annoncé comme livré.
Le chargement JSON expérimental reste un port technique, pas le futur format paquet.

Les [preuves](../CORE_FOUNDATION_PROOFS.md) distinguent compilation, tests unitaires,
SQL réels isolés et navigateur. Aucune validation de production n’est déduite.
