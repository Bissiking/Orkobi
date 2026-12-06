# Décisions courantes

## Retenu le 6 décembre 2026

Le porteur demande un **Core seul**, entièrement autonome, sans aucune application
métier ni démonstration. La décision remplace le pilote Contacts, l’adoption CRM et
la conservation des anciennes applications dans le produit. Aucun remplacement
Clients/devis/facturation n’est à créer. Les applications seront réalisées plus tard
sous forme de paquets indépendants.

Conserver le Core, le BFF/shell et les SDK fondamentaux. Les anciens SQL appliqués
ne sont ni modifiés ni rejoués : archives, reconnaissance par checksums exacts,
catalogue neuf technique et migration de mise en quarantaine sans effacement de
données. La suppression physique de données existantes reste soumise à inventaire,
sauvegarde restaurable et autorisation explicite. Voir [la transition](GUIDES/CORE_TRANSITION.md).

La distribution future doit accepter dépôt embarqué, fichier local compressé et
Store via un seul mécanisme d’installation. Le format ZIP et ses limites sont une
[proposition concrète](PLATFORM/PACKAGES.md), pas un lecteur déjà implémenté.

## Garanties techniques maintenues du lancement DEV

- Mutation, réussite et idempotence partagent une transaction SQL qualifiée.
- Échecs et refus peuvent être journalisés indépendamment après rollback.
- Révocation à l’admission : génération courante obligatoire pour tout nouveau lot ;
  lots déjà admis bornés à 5 s au plus. Aucune promesse de fencing au commit.
- QuickJS produit des lots déclaratifs, sans transaction ouverte pendant du code
  guest arbitraire. Aucune exception d’exécution pour des paquets officiels.
- Droits métier futurs, champs et effets techniques auxiliaires distincts ; les
  transformations et valeurs par défaut sont contrôlées avant exécution.
- Multi-SQL, NoSQL et multi-connexion restent obligatoires comme objectifs.
- Produit `0.3.0-dev.2`, pas de mise à jour arbitraire de dépendance ou d’Impeccable,
  ni de publication/déploiement implicite.

## À qualifier avant le futur installateur

Bibliothèque ZIP et limites mesurées ; format/signature exacts du manifeste ; clés
approuvées et expiration hors ligne ; résolution des dépendances ; profils de média ;
évolutions de structure, suspension/drainage et désinstallation sans perte de données.
Les licences, financement et gouvernance restent ouverts dans [GOVERNANCE](GOVERNANCE.md).
Les [anciens arbitrages](ARCHIVE/PLATFORM_FIRST/2026-12-03/DECISIONS.md) datent la R&D ;
ils n’autorisent pas la réintroduction d’une application supprimée.
