# Architecture du Core

État du 6 décembre 2026 : socle autonome, aucune application livrée.

## Frontières présentes

Le Core possède identité, organisations, sessions, rôles, permissions, audit,
registres, jobs et services techniques. Le BFF filtre le transport et les cookies ;
le Core reste l’autorité. Le shell ne dépend que des contrats et du SDK UI natif.
Les SDK ne contiennent ni modèles ERP ni port métier privilégié. Le registre
compilé est vide et aucune application n’est une dépendance du build.

```mermaid
flowchart TD
  Shell[Shell technique] --> BFF[BFF]
  BFF --> Core[Core : identité et administration]
  Guest[Paquet futur dans QuickJS] --> ODA[ODA : contrat SDK]
  ODA --> ODG[ODG : validation et résolution]
  ODG --> ODS[ODS : droits et effets normalisés]
  ODS --> ODE[ODE : plan ODP et adaptateur]
  Core --> Registry[Registres SQL techniques]
  ODG --> Registry
  ODE --> DB[Destination explicitement affectée]
```

Le bloc « paquet futur » n’est pas livré avec le Core ; seules les fixtures de
vérification exercent ce chemin aujourd’hui. ODP est le contrat transversal,
pas un service réseau. Les registres techniques s’amorcent directement avec les
migrations du Core, sans boucler via le runtime de paquets ou ses permissions.

## Accès aux données

Le Core fixe acteur, organisation, module et digest ; le guest n’impose aucune
identité, connexion ou destination. ODG valide un contrat fermé, ODS contrôle les
permissions métier futures, champs et effets techniques bornés. Les valeurs par
défaut sont normalisées avant autorisation. ODE exécute seulement le plan autorisé,
avec valeurs liées, contexte d’organisation et échéance ; aucune transformation
native ne peut élargir les effets après le garde.

Les lots déclaratifs ne gardent aucune transaction métier ouverte pendant du code
guest arbitraire. Dans le domaine SQL qualifié : mutation, audit de réussite et
idempotence atomiques ; refus/échecs journalisés séparément après rollback. Les
rejeux repassent les droits courants. Une réponse incertaine après commit reste
explicitement incertaine. Voir [DATA](../DATA/README.md) et [CORE](CORE.md).

Révocation à l’admission avec génération SQL sous barrière, cache RAM borné et
invalidation entre instances. Un lot déjà admis peut finir dans son budget de 5 s
au plus. Ni Redis ni une TTL ne deviennent l’autorité des permissions.

## Installations et histoire

Base neuve : migrations techniques seulement, registre vide, premier administrateur,
organisations et administration sans application. Base ancienne : historique reconnu
par checksums, anciennes applications neutralisées, données conservées hors accès
runtime. Aucune réécriture ni suppression automatique pour prétendre au découplage.
Voir [la transition et sauvegarde](../GUIDES/CORE_TRANSITION.md).

## Extensions futures

Le même paquet indépendant devra être installable depuis média embarqué, fichier
compressé ou Store. Présence dans le média ne vaut ni chargement ni autorisation.
Le [format proposé](PACKAGES.md), le lecteur ZIP, les contributions UI et les
profils hors ligne restent à développer. Le Store n’est pas une application présente.
Multi-SQL, NoSQL et plusieurs connexions restent des objectifs obligatoires ; la
matrice machine refuse toute capacité inconnue et aucune panne ne réaffecte une ressource.
