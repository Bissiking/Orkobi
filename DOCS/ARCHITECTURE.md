# Architecture cible — Platform First

> Complément DEV du 3 décembre : le [noyau Contacts](DEV_PLATFORM_FIRST.md)
> décrit le sous-ensemble implémenté et ses limites ; les cibles générales et
> constats antérieurs ci-dessous ne valent pas comme statut de ce nouveau noyau.

Statut : exigences du brief + propositions de conception `draft-1`, 3 décembre 2026. **Non implémentée.** L’[audit](AUDIT_PLATFORM_FIRST.md) décrit l’existant.

## Fondations et frontières

Le Core doit pouvoir être compilé, installé, administré et exploité sans module
métier. Il possède identité, organisations, sessions, rôles, permissions, audit,
registres de modules/capacités/connexions, jobs et services techniques.
Les modules possèdent leurs règles, ressources, migrations et interfaces.
Les modules officiels et communautaires utilisent les mêmes contrats publics.
Le SDK constitue une frontière d’API ; l’environnement isolé et le pont contrôlé
constituent la frontière d’exécution. Un export TypeScript n’isole pas du code.

## Chaîne logique et contrat transversal

```mermaid
flowchart TD
  M[Modules / Low-Code / No-Code] --> A[ODA — SDK public]
  subgraph Core
    G[ODG — orchestration unique]
    S1[ODS — contrôle de la requête normalisée]
    T[Interpréteur et transformations ODP]
    S2[ODS — contrôle du plan produit]
    E[ODE — pools, adaptateurs, exécution]
    G --> S1 --> T --> S2 --> E
  end
  A --> G
  E --> D[Adaptateurs vers destinations SQL / documentaires / clé-valeur]
  P[ODP — contrat versionné transversal] -.-> A
  P -.-> G
  P -.-> T
  P -.-> E
```

Les deux étapes ODS utilisent la même autorité de sécurité. Ce diagramme décrit
l’ordre logique des contrôles, pas des appels où ODS invoquerait le planner ou ODE.
ODG orchestre chaque étape une seule fois ; un changement de révision exige une
replanification bornée ou un refus, jamais une boucle ouverte. Les résultats reviennent par
ODE → ODG → ODA. L’interpréteur est un mécanisme interne, pas une sixième brique
publique. ODP est la spécification, pas le moteur qui l’interprète.
Ces briques ne prescrivent aucun découpage en microservices. ODS est privilégié
à l’intérieur d’ODG ; aucun aller-retour réseau obligatoire pour chaque contrôle.

| Brique             | Possède                                                  | Ne décide pas                                   |
| ------------------ | -------------------------------------------------------- | ----------------------------------------------- |
| [ODA](DATA/ODA.md) | Construction déclarative, types et résultats SDK         | Secrets, stockage physique, autorisation finale |
| [ODG](DATA/ODG.md) | Contexte fiable, résolution persistante, orchestration   | Règles métier du module                         |
| [ODP](DATA/ODP.md) | Grammaire, sémantique, types et erreurs versionnés       | Choix d’un pilote ou exécution                  |
| [ODE](DATA/ODE.md) | Pools, traduction native, opérations et migrations       | Destination arbitraire, permissions métier      |
| [ODS](DATA/ODS.md) | Analyse préalable, autorisation de la demande et du plan | Confiance liée à l’origine officielle           |

## Contrôle et planification

Le Core lie l’identité utilisateur/organisation/module au point d’entrée.
ODG vérifie le contrat et normalise la requête ; ODS autorise cette requête.
L’interpréteur produit un plan borné avec capacités/garanties et provenance de
chaque opération. ODS autorise toutes ses opérations, y compris les actions
internes d’émulation, sur la même identité et affectation. ODE consomme un plan
lié aux révisions de politique, structure et affectation. Un changement avant
exécution provoque une nouvelle validation ou un refus. Voir [ODS](DATA/ODS.md).

## Stockage et cohérence

Les ressources déclarent profils et capacités ; l’administrateur approuve une
résolution compatible. Plusieurs connexions et plusieurs connexions d’un même
moteur sont prévues. Une affectation persistante détermine une seule destination
pour un périmètre. Une panne ne modifie jamais cette affectation.
Une installation simple conserve une seule base compatible.

Le stockage technique du Core reste distinct des ressources métier. La prise en
charge SQL actuelle n’est pas une preuve du protocole universel futur.
La matrice dépend du moteur/version/configuration/adaptateur et de tests.
Une transaction cible initiale ne traverse qu’une seule connexion ; aucune
atomicité multi-moteur n’est annoncée. Audit, idempotence et données nécessitant
l’atomicité doivent rester colocalisés ou disposer d’un protocole démontré avant
extraction. Voir [connexions](DATA/CONNECTIONS.md) et [migrations](DATA/MIGRATIONS.md).

## Interfaces, API et distribution

Le shell et le BFF chargent des déclarations validées et autorisées, sans table
métier à recompiler pour chaque module. Pas de JS/CSS/HTML tiers arbitraire dans
le shell authentifié ; le rendu déclaratif existant sert de socle à étendre.
Les jobs, événements, API et appels inter-modules passent par les contrats publics
et un contexte contrôlé. Le bus d’événements reste à concevoir.

Le Store indépendant propose des sources de paquets ; il n’intervient jamais
dans la décision courante de session ou de droit. Voir [SDK](SDK.md),
[modules](MODULES.md), [frontend/BFF](FRONTEND_BFF.md) et [Store](STORE.md).

## Décisions et progression

La cible est contractuelle. Découpage en packages, formats exacts, contrôles de
cache et évolution QuickJS sont des [propositions à valider](DECISIONS.md).
La [stratégie incrémentale](REFACTORING.md) conserve les données et le code ;
la [roadmap](ROADMAP.md) impose une preuve Contacts avant toute extraction générale.

## Dépendances autorisées et amorçage du Core

Le contrat ODP (types, schémas, erreurs et codecs purs) ne dépend ni du Core,
ni d’ODA, d’ODG, d’ODS, d’ODE, de React ou d’un pilote. ODA dépend de ce contrat
et d’un port de transport. ODS dépend du contrat et de ports internes de lecture
de politique ; il n’appelle ni ODA, ni ODG, ni ODE pour s’autoriser lui-même.
Le planner reçoit capacités/affectations validées en entrée ; ODE reçoit un plan
approuvé et n’appelle pas ODG pour en fabriquer un autre. ODG compose ces services.
Les adaptateurs ne remontent pas vers le SDK ou les modules. Cette règle porte sur
les dépendances runtime ; les échanges de résultats ne sont pas un cycle d’imports.

Les dépôts techniques du Core assurent l’amorçage des identités, politiques,
connexions, affectations et historiques. Ils ne passent pas par un manifeste de
module ou une autorisation ODS qui dépendrait des mêmes données encore indisponibles.
Ce chemin technique interne, minimal et contrôlé n’est accessible à aucun module,
officiel ou communautaire. Il ne permet pas de faire passer des ressources métier
pour des ressources techniques. Réutiliser des adaptateurs internes n’impose pas
d’appliquer le cycle ODA des modules à la lecture des métadonnées de contrôle.

Les migrations et mutations du registre de connexions exigent un accès technique
existant pour créer une future affectation ; cette asymétrie d’amorçage doit être
testée sur un Core vide, sans Store ni module. Les transitions ODS/planner/ODE
restent bornées : une traduction native ne peut ajouter une ressource ou un effet
sémantique après le dernier contrôle ODS.

## Limites non résolues par le découpage en cinq noms

Le modèle ne résout pas encore l’atomicité audit/données sur deux destinations,
la révocation jusqu’au commit distant, l’extension transactionnelle du guest ni
la complétude du rendu déclaratif. Ce sont des conditions d’acceptation, pas des
propriétés acquises par l’architecture. Voir [la revue critique](CRITIQUE_PLATFORM_FIRST.md)
et les décisions D03/D05/D06/D16–D22 dans [DECISIONS](DECISIONS.md).
