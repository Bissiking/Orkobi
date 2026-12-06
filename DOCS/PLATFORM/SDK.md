# SDK fondamental

Le SDK ne dépend d’aucune application. `@orkobi/sdk-types` expose les types techniques ;
`@orkobi/sdk-core` les services d’identité, organisations, droits, capacités, audit,
données génériques et jobs ; `@orkobi/sdk-ui` les primitives et CSS natif.
Le port privilégié `BusinessPort` et les modèles ERP ont été supprimés.

`@orkobi/sdk-data` fournit ODA, les validateurs fermés, erreurs et types `odp/1`, ainsi
que la matrice exécutable du premier adaptateur PostgreSQL. Ni connexion, secret,
SQL ou autorité d’organisation n’est fourni au guest. Les appels passent par le
garde du Core. Le SDK API 1 QuickJS reste un port technique, sans application par défaut.

`pnpm sdk:test` empaquette et consomme les exports publics hors workspace, avec
une fixture de contrat ODP. Les archives SDK sont des artefacts développeur locaux,
pas le futur paquet applicatif ZIP ni une publication sur un registre.
Les futurs packages et contributions sont décrits dans [PACKAGES](PACKAGES.md) ;
les garanties et limites exécutables dans [CORE](CORE.md).
