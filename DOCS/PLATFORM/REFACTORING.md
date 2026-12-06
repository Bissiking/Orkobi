# Découplage du Core

Le retrait du 6 décembre 2026 supprime les dépendances compilées vers les applications.
Le Core ne possède plus de définitions, règles ou handlers métier. Le BFF et le
shell ne contiennent plus de routes ERP ni de catalogue métier compilé.

Le port métier privilégié a été supprimé du SDK ; aucune façade de remplacement
n’est créée. Le SDK expose les services techniques et le contrat ODA/ODP générique.
Les futurs paquets utiliseront ces contrats et QuickJS/WASM avec les mêmes droits.

Les recettes de non-régression métier supprimées ne sont pas rebaptisées « tests Core ».
La couverture technique conservée et les nouveaux tests vérifient explicitement
l’absence d’application, les fondations, les refus et la cohérence des migrations.
Les fixtures génériques ne s’enregistrent jamais au démarrage.

Les historiques SQL applicatifs restent archivés, leur reconnaissance ne recharge
aucun code ni schéma métier sur une base neuve. Une ancienne base conserve ses
données en quarantaine ; voir [la procédure](../GUIDES/CORE_TRANSITION.md).

La suite concerne la stabilité du Core, les contrats génériques et le
[futur installateur de paquets](PACKAGES.md), puis les applications indépendantes.
