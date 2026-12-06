# Diagnostic pnpm, npm et versions — 3 décembre 2026

> Mise à jour DEV : les versions privées ont été réalignées à `0.3.0-dev.2` et
> l’installation verrouillée rétablie. Voir les [preuves courantes](DEV_PLATFORM_FIRST_PROOFS.md).
> Le diagnostic ci-dessous conserve les causes et essais antérieurs à cette réparation.

Diagnostic en lecture seule, sans correction de dépendance, lockfile, configuration,
certificat, version ou image. Branche `matheo`, HEAD
`4433d0279fadc4f5852048bb47c2a4e3b2a0f8b9`. Ces problèmes sont distincts.

## 1. Pourquoi une commande de vérification contacte npm

Le projet déclare pnpm `12.16.1` ; `pnpm --version` renvoie bien `12.16.1`.
Les scripts de `package.json` n’appellent pas directement `npm install`.
Les journaux de la première revue contiennent pourtant, avant le script :

```text
Scope: all 18 workspace projects
Lockfile is up to date, resolution step is skipped
Error: ERR_PNPM_TARBALL_FETCH_TARBALL
[WARN] The install that runs before scripts failed ...
Set "verifyDepsBeforeRun: false" to skip this install.
```

La [documentation pnpm](https://pnpm.io/settings/build#verifydepsbeforerun) décrit
`verifyDepsBeforeRun` avec valeur par défaut `install` : avant `run`/`exec`, une
installation peut être lancée si les dépendances ne sont pas prêtes ; en cas
d’échec, un avertissement est émis et le script peut quand même s’exécuter.
C’est exactement la séquence des journaux, pas une décision métier d’Orkobi.

`pnpm config get verifyDepsBeforeRun` et `pnpm config get storeDir` renvoient
`undefined` : aucune valeur explicite n’est retournée par cette lecture, ce qui
n’infirme pas les valeurs par défaut du moteur. Ne pas traiter `undefined` comme
un `false` effectif. Aucun paramètre n’a été écrit pour éviter l’installation.

## 2. Cause observée de l’échec réseau

Le journal donne des erreurs `dns error: failed to lookup address information`,
avant toute réponse HTTP du registre. Comparaison effectuée dans cette revue :

| Test en lecture seule                                                                    | Résultat                                  |
| ---------------------------------------------------------------------------------------- | ----------------------------------------- |
| `socket.getaddrinfo('registry.npmjs.org', 443)` dans le sandbox                          | Échec, `gaierror`, errno 8                |
| Même test pour `example.com` dans le sandbox                                             | Même échec                                |
| Même requête DNS hors sandbox                                                            | Résolution réussie pour les deux domaines |
| `curl --head --connect-timeout 5 --max-time 12 https://registry.npmjs.org/` hors sandbox | HTTP 200, sans téléchargement de paquet   |

La différence est donc reproductible entre l’environnement confiné de cette
session et l’exécution hors sandbox. Cela établit l’origine immédiate des échecs
DNS observés ici. Ce n’est pas une preuve d’une panne générale de npm, d’un problème
d’authentification, d’une version de paquet inexistante ou d’une panne réseau de
la machine entière. La disponibilité de chaque tarball n’a pas été vérifiée.

Un essai HTTPS `urllib` hors sandbox a rencontré séparément
`SSL: CERTIFICATE_VERIFY_FAILED: unable to get local issuer certificate`.
Le client curl a ensuite obtenu HTTP 200 en conservant ses vérifications TLS.
Ce problème de confiance du client Python n’est **pas** établi comme cause des
échecs pnpm initiaux, lesquels s’arrêtaient au DNS. Aucun certificat/CA/proxy ou
mode TLS n’a été modifié, et aucune vérification TLS n’a été désactivée.

## 3. Pourquoi `tsc` est introuvable

État réellement constaté : `node_modules` existe mais ni `.bin/tsc` ni le répertoire
`.pnpm` ne sont présents. Le store local contient un seul fichier, pas une installation
exploitable des workspaces. Les logs de `pnpm typecheck` continuent après l’échec
d’installation automatique, puis affichent :

```text
lib/contracts build$ tsc -p tsconfig.json
sdk/ui build$ tsc -p tsconfig.json && node build.mjs
sdk/ui build: sh: tsc: command not found
lib/contracts build: sh: tsc: command not found
```

Le typage n’a pas commencé : ce n’est pas une erreur TypeScript du code.
Les logs indiquent aussi que le store global n’a pas pu être utilisé par hardlink
et qu’un store local a été choisi. Cela augmente le besoin de récupérer les paquets,
mais la raison système exacte de l’échec de hardlink n’est pas établie ici.
Les restes de métadonnées de workspace ne prouvent pas que les binaires sont installés.
L’origine antérieure de l’état incomplet de `node_modules` reste inconnue : aucune
suppression, nettoyage ou action d’une personne n’est attribuée sans preuve.

## 4. Origine exacte de la divergence de versions

Le commit **`4433d0279fadc4f5852048bb47c2a4e3b2a0f8b9`**, daté du
**5 novembre 2026 à 09:17:59 +01:00**, a pour titre `0.3.0-dev.2`.
Son diff `package.json` contient ce changement unique de version :

```diff
-  "version": "0.3.0-dev.1",
+  "version": "0.3.0-dev.2",
```

Les 17 manifests enfants et les quatre étiquettes d’images locales n’ont pas été
synchronisés dans ce commit. Le parent indique `dev.1` à la racine ; HEAD indique
`dev.2` à la racine et toujours `dev.1` pour ces autres éléments. L’écart est donc
commité et antérieur à la refonte documentaire. Aucune intention ou raison personnelle
n’est déduite du titre du commit.

| Élément actuel                                                        | Valeur observée                  |
| --------------------------------------------------------------------- | -------------------------------- |
| `package.json` racine, l.3                                            | `0.3.0-dev.2`                    |
| 17 manifests privés sous apps/lib/sdk/modules/examples et tests/types | Tous `0.3.0-dev.1`               |
| `compose.yaml`, l.4                                                   | `orkobi-local:0.3.0-dev.1`       |
| `compose.mysql.yaml`, l.4                                             | `orkobi-local:0.3.0-dev.1`       |
| `compose.sql-test.yaml`, l.31                                         | `orkobi-sql-test:0.3.0-dev.1`    |
| `compose.store.yaml`, l.5                                             | `orkobi-store-local:0.3.0-dev.1` |

La [vérification de versions](../../../../scripts/check-versions.mjs), l.32–57, compare
successivement manifests privés, images et titre README. Le premier écart l’arrête
sur `tests/types/package.json`, l.36, avant le contrôle des images. Cela ne signifie
pas que les images seraient correctes : leur divergence a été vérifiée séparément.

`node scripts/check-versions.mjs` a été relancé dans cette revue et échoue à nouveau
avec actual `0.3.0-dev.1`, expected `0.3.0-dev.2`, sans aucune dépendance npm.
L’échec de version est donc **indépendant du problème DNS et du compilateur absent**.
La version `0.1.0` des manifestes fonctionnels de modules est un autre cycle et ne
doit pas être remplacée pour résoudre cet écart de manifests privés.

## 5. Périmètre et vérifications à reprendre plus tard

Aucun `pnpm install`, `npm install`, changement de registre, `verifyDepsBeforeRun`,
certificat ou version n’a été appliqué dans cette revue. `pnpm check` et
`pnpm typecheck` ne sont pas relancés avec leur comportement d’installation
implicite : leurs échecs précédents sont conservés et le blocage de versions est
reproduit directement. Les contrôles documentaires sont indépendants de ces outils.

Une future correction devra traiter séparément environnement d’installation et
synchronisation de version, puis relancer les contrôles complets. Il ne faut ni
masquer l’assertion, ni déclarer le typecheck réussi avec un compilateur absent,
ni modifier toutes les versions de plugins/migrations par remplacement global.
La décision D15 reste ouverte ; cette mission n’effectue aucune réparation.
