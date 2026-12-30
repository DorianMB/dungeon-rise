# Dungeonrise — Game Design Document

- **Version du document :** 1.1
- **Version du jeu ciblée :** V1.1
- **Statut :** règles de la V1.1 appliquées ; équilibrage existant des monstres de Forgotten Caverns conservé
- **Langue de ce document :** français
- **Langue du jeu :** anglais

> Ce document constitue le cahier des charges du prototype. Les principes de gameplay et les grandes orientations techniques reprennent les décisions validées. Les valeurs chiffrées du chapitre 12 et les conventions signalées comme provisoires sont des propositions de départ, à ajuster en jouant. Les fonctionnalités futures du chapitre 13 sont exclues de la V1.

---

## 1. Vision du jeu

### 1.1. Concept général
Dungeonrise est un jeu de rôle incrémental solo jouable dans un navigateur. Le joueur incarne un explorateur qui s'aventure dans des donjons, affronte des monstres, récolte du butin, le revend et investit ses ressources dans son équipement et ses talents.

Les affrontements sont automatiques, mais le joueur dirige ses explorations : après chaque salle terminée, il doit choisir de sécuriser ses gains ou de poursuivre sa progression en prenant davantage de risques.

### 1.2. Genre et expérience recherchée
- RPG fantasy incrémental, orienté exploration, combat automatique et optimisation.
- Jeu solo, accessible depuis un navigateur, sans compte utilisateur ni serveur.
- Les décisions du joueur comptent davantage que sa rapidité d'exécution.
- Les animations de combat rendent la progression et les dangers perceptibles, même lorsque le joueur n'effectue aucune action.

### 1.3. Univers et contexte narratif
Le joueur débute comme un explorateur indépendant sans fortune ni renommée. Des donjons peuplés de créatures et renfermant des trésors constituent sa principale source de revenus.

Pour la V1, ce contexte suffit. L'histoire détaillée du monde, les factions et la géographie seront développées ultérieurement.

### 1.4. Objectifs du joueur
- Survivre à des salles de plus en plus difficiles.
- Accumuler de l'or et de l'expérience.
- Acquérir de meilleurs équipements et développer des talents permanents.
- Vaincre le premier boss et terminer le premier donjon.

La première victoire contre le boss constitue l'objectif de validation de la V1, mais ne termine pas définitivement la partie. Le joueur peut continuer à rejouer le donjon.

### 1.5. Piliers du gameplay
1. Exploration volontaire, salle par salle.
2. Combat automatique, lisible et animé.
3. Risque et récompense : continuer ou rentrer avec le butin.
4. Double progression : l'or améliore l'équipement et l'expérience débloque des talents.
5. Automatisation progressive à terme, sans supprimer l'intérêt de l'exploration personnelle.

### 1.6. Vision à long terme
Le rôle du joueur évoluera d'explorateur indépendant vers fondateur, puis maître de guilde. Les employés fourniront progressivement des revenus et de l'expérience automatiques. Le joueur se concentrera alors sur les nouveaux donjons et les boss à butin prestigieux.

### 1.7. Périmètre de la V1
La V1 comprend un personnage, un donjon de cinq salles, trois types de salles, quatre monstres classiques, un boss, un marchand, un inventaire, des armes, des armures, un consommable, un arbre de talents minimal et une sauvegarde locale.

La guilde, les employés, les revenus automatisés, les quêtes, le crafting, les classes, les enchantements, les effets de statut, les résistances et la génération aléatoire de statistiques d'équipement sont hors périmètre.

---

## 2. Architecture technique

### 2.1. Stack technique

| Technologie | Rôle |
|---|---|
| React | Interface utilisateur |
| TypeScript (strict) | Moteur de jeu, modèles et logique |
| Vite | Développement et compilation |
| Tailwind CSS | Style de l'interface |
| Lucide React | Icônes |
| Zustand | État du jeu |
| Zod | Validation des données persistées |
| Web Crypto API | Chiffrement AES-256-GCM des sauvegardes |
| localStorage | Persistance locale |
| Vercel | Hébergement statique prévu |

Le projet est une SPA entièrement front-end. Aucun backend, compte, API externe ou base de données distante n'est requis. La Web Crypto API et localStorage sont natifs du navigateur. Les vérifications seront réalisées manuellement en jouant ; Vitest est installé mais les tests unitaires ne sont pas un livrable de la V1. Git pourra être initialisé ultérieurement.

### 2.2. Structure du projet
Organisation recommandée, à créer uniquement au fur et à mesure des besoins :

```text
src/
├── components/             # Composants réutilisables
├── pages/                  # Écrans du jeu
├── game/
│   ├── engine/             # Horloge et orchestration
│   ├── models/             # Types du domaine
│   ├── formulas/           # Calculs purs
│   └── systems/
│       ├── combat/
│       ├── exploration/
│       ├── loot/
│       ├── inventory/
│       ├── economy/
│       └── progression/
├── data/                   # Définitions et paramètres statiques
├── stores/                 # État Zustand et actions
├── services/
│   ├── save/
│   └── encryption/
├── hooks/
└── utils/
```

### 2.3. Architecture du moteur
Le moteur TypeScript est indépendant des composants React. React affiche les données et déclenche des actions ; il ne possède pas les règles métier. Les systèmes appliquent les transitions de l'état et calculent les récompenses.

Les combats utilisent un temps logique écoulé et non le nombre d'itérations d'un intervalle. Les animations suivent l'état du moteur, sans déterminer les dégâts ou l'issue des combats. Les calculs peuvent recevoir un temps et une source d'aléatoire en paramètre pour faciliter la reproduction des comportements.

Prévoir des états explicites : ville, préparation/transition de salle, combat, salle terminée, bilan d'expédition. Une seule expédition personnelle et un seul combat peuvent être actifs simultanément.

### 2.4. Gestion de l'état global
Zustand conserve l'état du joueur et de son expédition, les actions métier et les éléments nécessaires à la reprise de la progression permanente. Un rechargement abandonne toute expédition encore active. Les animations éphémères, les effets CSS et les sélections purement visuelles ne font pas partie de la sauvegarde.

Les récompenses, dépenses et modifications d'inventaire doivent être appliquées atomiquement à l'état afin d'éviter les doubles attributions. Une action interdite dans l'état courant doit être refusée par le moteur, même si elle est normalement masquée dans l'interface.

### 2.5. Modèles de données minimaux

| Modèle | Informations principales |
|---|---|
| PlayerState | Niveau, XP cumulée, points disponibles, or, talents, équipements possédés et équipés, inventaire sécurisé |
| CombatStats | PV max, attaque, défense, intervalle d'attaque (ms) |
| CombatantState | Identifiant, statistiques calculées, PV actuels, progression de l'attaque |
| MonsterDefinition | ID stable, nom, stats, XP, or, table de loot, indicateur de boss, IDs de passifs |
| DungeonDefinition | ID, nom, nombre de salles, ensembles de rencontres par position, boss |
| ItemDefinition | ID, nom, catégorie, prix, bonus ou effet, empilement |
| TalentDefinition | ID, nom, branche, coût en points, prérequis, bonus |
| LootTable | Entrées d'objets, probabilités et quantités |
| ExpeditionState | ID du donjon, salles tirées, position, PV, or et loot temporaires, XP obtenue, temps écoulé, état de salle/combat |
| SaveData | Version, joueur, progression des donjons, expédition éventuellement active, bilan non acquitté si nécessaire, métadonnées |

Les références aux objets, monstres, donjons et talents utilisent leurs identifiants stables, jamais leurs libellés. Les valeurs affichées (statistiques finales, valeur de l'inventaire, pourcentages) sont dérivées des données lorsque possible.

### 2.6. Configuration et équilibrage
Les définitions et valeurs d'équilibrage résident dans des fichiers TypeScript structurés. Ne pas disperser les prix, probabilités et valeurs de statistiques dans le code des écrans. Les formules sont centralisées et les objets de contenu sont référencés par ID.

### 2.7. Conventions de développement
- Variables, identifiants et noms de fichiers en anglais ; interface et noms de contenu en anglais. Le document de conception reste en français.
- Unités explicites : or, XP, PV, millisecondes.
- Dégâts, PV, prix, XP et quantités sont des entiers non négatifs ; l'intervalle d'attaque est strictement positif.
- Respecter les invariants d'inventaire, de paiement, de prérequis et de progression.
- Les règles non définies par le document ne doivent pas être inventées silencieusement : retenir une convention minimale provisoire et la signaler si nécessaire.

### 2.8. Évolutivité
Le système de combat oppose deux entités génériques et n'est pas couplé au personnage principal. Les récompenses et la progression peuvent être attribuées depuis différentes sources. La réussite personnelle d'un donjon est enregistrée pour pouvoir autoriser les futures expéditions de guilde. Ne pas implémenter la guilde ou une simulation AFK dans la V1.

---

## 3. Boucle de gameplay

### 3.1. Boucle principale

```text
Ville → Préparation → Entrée dans le donjon
                  → Salle / combat automatique / récompenses
                  → Choix : continuer ou rentrer en ville
                  → Si boss vaincu : retour victorieux
                  → Si défaite : retour forcé
Ville → Vente du butin → Achat et équipement → Talents
      → Nouvelle expédition
```

### 3.2. Première partie
Le joueur arrive en ville avec son équipement de départ et aucun or ni XP. Le premier donjon est accessible immédiatement. Il débute une expédition, affronte un ennemi faible, puis décide s'il poursuit. Une sortie volontaire sécurise les gains récoltés. Après plusieurs expéditions, il peut financer un équipement plus puissant et débloquer ses premiers talents. Sa portée dans le donjon augmente jusqu'à la victoire contre le boss. Un exemple chiffré est donné au chapitre 12.

### 3.3. Exploration active
Le joueur choisit de lancer une expédition et confirme l'entrée dans chaque nouvelle salle. Il ne contrôle pas les attaques. Il décide de continuer ou de se retirer entre les salles et peut utiliser un consommable entre deux combats. Il ne peut ni changer d'équipement, ni acheter, ni dépenser ses points de talent pendant une expédition.

### 3.4. Risque et récompense
La difficulté des rencontres augmente globalement avec la profondeur. Les PV ne sont pas réinitialisés entre les salles. Les objets et PO récoltés ne sont sécurisés qu'au retour volontaire ou après la victoire contre le boss. Une défaite fait perdre ces gains temporaires, mais pas les gains antérieurs.

Le prochain type de salle est annoncé à la fin de la salle précédente. S'il s'agit d'une rencontre de combat, le nom et les statistiques de l'adversaire sont visibles avant la décision. Le résultat exact du combat n'est pas affiché en avance.

### 3.5. Progression économique
Le joueur obtient des PO directement et grâce à la vente des objets de butin. Il achète armes, armures et consommables avec cette monnaie. Il peut revendre les équipements achetés et non équipés à 50 % de leur prix d'achat. Chaque amélioration d'équipement doit rendre l'exploration plus efficace ou plus sûre.

### 3.6. Progression personnelle
L'expérience des monstres vaincus est conservée immédiatement, même en cas de défaite ultérieure. Elle permet de monter de niveau et d'obtenir des points à dépenser dans des talents permanents.

### 3.7. Victoire et défaite
- **Salle réussie :** récompenses attribuées, accès à la décision suivante.
- **Sortie volontaire :** récompenses temporaires transférées dans les ressources sécurisées et retour en ville.
- **Boss vaincu :** donjon terminé, récompenses du boss et gains temporaires sécurisés, marqueur de réussite personnelle sauvegardé.
- **Défaite :** perte de tout le loot et des PO temporaires de l'expédition, conservation de l'XP, de l'équipement et des ressources déjà sécurisées ; retour en ville.
- **Abandon d'une expédition :** fermer ou recharger la page alors qu'une expédition est active entraîne les mêmes pertes que la défaite. À la prochaine ouverture, le joueur est en ville ; l'XP déjà acquise, les équipements et les ressources sécurisées sont conservés.
- Dans tous les cas de retour en ville, le joueur récupère tous ses PV.

### 3.8. Rythme de progression
Le premier combat doit être aisément réalisable avec l'équipement initial ; la deuxième salle est potentiellement accessible, alors que les suivantes nécessitent des améliorations.

Le repère envisagé est de 30 à 60 minutes pour la première victoire contre le boss. Il s'agit d'un objectif indicatif à mesurer et non d'une durée garantie par les chiffres provisoires.

---

## 4. Personnage

### 4.1. Initialisation
Un seul personnage jouable, sans choix de classe, création complexe ou personnalisation obligatoire. Il commence niveau 1, avec 0 XP, 0 PO, 0 point de talent, une arme et une armure basiques automatiquement équipées.

### 4.2. Statistiques de base

| Statistique | Fonction |
|---|---|
| PV max | Capacité de survie |
| Attaque | Dégâts bruts d'une attaque |
| Défense | Réduction fixe des dégâts entrants |
| Intervalle d'attaque | Temps nécessaire entre deux attaques ; plus il est faible, plus l'entité attaque vite |

### 4.3. Calcul des statistiques finales
Statistique finale = valeur de base du personnage + bonus des équipements équipés + bonus permanents des talents. Pour la V1, les bonus sont additifs. L'intervalle d'attaque reste fixe pour le joueur ; le modèle permet de futures variations.

Les statistiques de base et bonus concrets sont définis au chapitre 12. Une montée de niveau n'accorde pas directement de statistiques, seulement un point de talent.

### 4.4. Points de vie et récupération
Les PV actuels sont conservés au cours d'une expédition, y compris entre deux salles. Ils ne peuvent dépasser les PV maximum ni devenir négatifs. Le retour en ville soigne intégralement le personnage, sans frais ni délai. Les consommables permettent de récupérer des PV avant une prochaine rencontre.

### 4.5. Équipement
Deux emplacements : arme et armure, chacun contenant au maximum un objet de la catégorie correspondante. Un équipement acheté reste possédé après remplacement. L'équipement est modifiable uniquement en ville. Aucun objet ne se détériore.

### 4.6. Inventaire personnel
Contient les objets sécurisés, les consommables et les équipements possédés. Les objets identiques empilables sont regroupés par ID et quantité. Règle validée pour la V1 : inventaire et sac d'exploration de capacité illimitée, sans poids ni gestion manuelle des emplacements. Le joueur peut consulter les objets et leur valeur de vente quand applicable.

### 4.7. Sac d'exploration
Le loot et l'or obtenus pendant une expédition sont conservés séparément de l'inventaire et du solde sécurisés. L'interface affiche la valeur de revente du loot temporaire et les PO temporaires. À la sortie, le contenu est transféré une seule fois ; en cas de défaite ou d'abandon, il est supprimé.

Les consommables utilisés sont déduits immédiatement de l'inventaire sécurisé, y compris si l'expédition se termine ensuite par une défaite.

---

## 5. Système de combat

### 5.1. Fonctionnement général
Un combat oppose le joueur à un seul monstre. Les deux entités attaquent automatiquement selon leur intervalle d'attaque. Pas de clic pour attaquer, de compétences actives, de critiques, d'esquive, de magie ou de multiplicateurs élémentaires en V1.

### 5.2. Déroulement
1. À l'entrée dans la salle de combat, le monstre est initialisé avec tous ses PV. Le joueur conserve ses PV de la salle précédente.
2. Les deux jauges d'attaque partent de zéro.
3. Lorsque le temps d'attente d'une entité atteint son intervalle, elle attaque, puis sa jauge recommence.
4. Le moteur applique les dégâts, met à jour les PV et génère un événement de combat.
5. Le combat cesse immédiatement lorsqu'une entité atteint zéro PV.

Le temps du premier coup est égal à l'intervalle d'attaque. Convention provisoire : lorsque deux attaques sont dues exactement au même instant, le joueur attaque en premier ; si sa cible est vaincue, celle-ci ne riposte pas.

### 5.3. Vitesse d'attaque
L'intervalle de chaque entité est exprimé en millisecondes. Une jauge se remplit de 0 à 100 % grâce au temps écoulé depuis sa dernière attaque. Exemple : un intervalle de 2 000 ms signifie une attaque toutes les deux secondes, tant que le combat est actif.

Les événements dus doivent être traités dans leur ordre chronologique, même lorsque le navigateur ralentit. Aucun résultat de combat ne doit dépendre du taux de rafraîchissement de l'interface.

### 5.4. Calcul des dégâts
Calcul fixe et déterministe validé pour la V1. Formule de départ :

```text
Dégâts effectifs = max(1, attaque de l'attaquant - défense de la cible)
PV cible après attaque = max(0, PV cible avant attaque - dégâts effectifs)
```

Les dégâts sont fixes : aucune variation aléatoire en V1. Une attaque inflige au moins 1 point de dégât, même contre une défense très élevée. Exemple : 8 ATQ contre 2 DEF inflige 6 dégâts.

### 5.5. Fin du combat et récompenses
- Si le monstre atteint zéro PV : victoire ; tirer le loot une seule fois, attribuer l'XP directement et placer l'or/loot dans le sac temporaire. Afficher le résultat de la salle.
- Si le joueur atteint zéro PV : défaite ; aucune récompense pour le monstre non vaincu, appliquer les règles de perte et afficher le bilan, puis retourner en ville.
- La salle de boss suit les mêmes règles et termine le donjon en cas de victoire.

### 5.6. Interface, animations et retours visuels
Pour chaque combattant, afficher simultanément :
- Nom et portrait.
- PV actuels / PV max et barre de vie animée.
- Attaque, défense et vitesse (secondes entre deux attaques).
- Jauge indépendante de prochaine attaque, remplie continuellement, avec retour à zéro après chaque coup.
- Dégâts effectifs visibles lors de chaque impact (nombre flottant, flash et/ou léger tremblement du portrait).
- État du combat et résultat.

Les illustrations peuvent être statiques ; les animations CSS et transitions d'interface suffisent. Aucun moteur graphique dédié n'est nécessaire. Les barres et chiffres sont toujours fondés sur l'état réel du moteur. Prévoir des animations courtes, lisibles et respectant les préférences de réduction des mouvements.

### 5.7. Journal et rythme
Afficher les derniers événements : attaque du joueur, attaque adverse, soin et résultat. Le journal est borné (par exemple les 10 derniers événements) et ne doit pas grossir indéfiniment. Le retour visuel est immédiat, sans ralentir la simulation.

Cible indicative : 5 à 20 secondes pour un combat classique correctement équilibré, plus longtemps pour un boss. Il n'y a pas de limite artificielle de durée de combat dans la V1.

### 5.8. Interruption
Si le joueur ferme ou recharge la page durant une expédition active, l'expédition est considérée comme abandonnée au prochain chargement, qu'un combat soit en cours ou que le joueur se trouve entre deux salles. Perdre le butin et les PO temporaires, conserver l'XP et les ressources permanentes déjà sauvegardées, puis retourner en ville avec tous ses PV. Aucun combat ne reprend après rechargement.

Une simple bascule vers un autre onglet, sans fermeture ni rechargement, ne constitue pas un abandon : convention V1, le combat est mis en pause tant que la page est masquée, puis reprend en mémoire au retour, sans gains pendant l'absence.

---


### 5.9. Capacités passives des monstres

Les passifs sont des définitions permanentes typées, référencées par ID depuis chaque monstre. Le moteur crée une liste d'états temporaires à chaque nouveau combat. Les déclenchements et leurs événements sont résolus par le moteur déterministe, indépendamment de React, de la vitesse globale et du nombre de frames. Les états temporaires ne sont jamais sauvegardés.

| Monstre | Capacité | Déclenchement et effet |
|---|---|---|
| Giant Rat | Aucune | Aucun passif; statistiques et récompenses inchangées. |
| Goblin | Frenzy | Quand les PV passent strictement sous 50 %, l'intervalle courant est multiplié par 0,8. La progression relative de l'attaque est conservée. Le passif ne s'active qu'une fois. |
| Skeleton | Bone Armor | Réduit de 2, au minimum sans faire descendre les dégâts finaux sous 1, la première attaque reçue. Cette attaque consomme l'armure même si la réduction appliquée vaut 0. L'état passe de Ready à Consumed. |
| Hobgoblin | Heavy Strike | Chaque troisième attaque réellement exécutée utilise `floor(ATQ × 1,5)`. Le compteur est propre au combat; aucune statistique permanente ni attaque supplémentaire n'est créée. |
| Goblin Chief | Enrage | Quand ses PV passent strictement sous 50 %, son ATQ effective augmente de 3. Le bonus est ajouté une fois et ne change pas son intervalle. |
| Rat Matriarch | Aucune | Aucun passif; statistiques et récompenses inchangées. |

Le calcul de dégâts du Heavy Strike précède la défense du joueur, puis les réductions de Brace, Boss Ward ou Veteran Guard s'appliquent normalement avec un minimum final de 1. Opening Strike est d'abord inclus dans les dégâts du joueur, puis Bone Armor applique sa réduction. Intimidation modifie d'abord l'intervalle du monstre; Frenzy multiplie ensuite cet intervalle effectif par 0,8 (2 500 × 1,10 × 0,80 = 2 200 ms). Swift Expeditions multiplie séparément le delta temporel simulé et ne modifie aucun paramètre de capacité.

Les activations et absorptions génèrent des événements uniques dans le journal. Le panneau Passive Ability affiche l'icône, le nom, la description et l'état courant; Heavy Strike montre trois segments et annonce son prochain coup après deux attaques normales. Les statistiques temporaires d'ATQ et d'intervalle sont mises en évidence. Le prochain monstre révélé affiche son passif dans Next Encounter; les salles encore inconnues ne révèlent rien. Les flashs orange, bleus, rouges et l'impact doré du Heavy Strike sont cosmétiques et suivent les préférences de réduction des mouvements.

## 6. Donjons

### 6.1. Structure générale
Un donjon possède une longueur fixe configurable de 1 à 10 salles. Le premier donjon de la V1 contient cinq salles. Un donjon d'une seule salle contient uniquement son boss.

Une expédition commence toujours à la première salle ; il n'existe pas de point de reprise au milieu du donjon après sortie volontaire, défaite ou abandon.

### 6.2. Génération
Au lancement d'une expédition, générer une suite de salles et de rencontres à partir de la configuration du donjon. La conserver jusqu'à la fin de l'expédition tant que la page reste ouverte. Un rechargement termine l'expédition par abandon et ne permet pas de relancer le tirage d'une salle. Le joueur n'observe que la salle courante et, après résolution de celle-ci, la prochaine rencontre. Il ne peut pas relancer le tirage d'une salle.

Pour les donjons de plusieurs salles :
- La première salle est toujours une salle de combat.
- Les salles intermédiaires sont tirées dans des tables pondérées dépendant de leur position.
- La dernière salle contient toujours le boss défini.
- Les rencontres deviennent globalement plus difficiles à mesure que le joueur avance.

### 6.3. Types de salles

| Type | Fonctionnement |
|---|---|
| Combat | Un monstre classique, combat automatique et récompenses à sa victoire |
| Trésor | Récompenses sans combat, attribuées à l'entrée ; pas d'XP |
| Boss | Combat contre le boss, récompenses supérieures et fin du donjon si victoire |

Pas de carte, de déplacement libre, de pièges, d'énigmes ni de choix de chemins.

### 6.4. Transition entre les salles
Après une salle résolue, afficher le résultat, les PV actuels, la valeur du sac temporaire, les PO temporaires et la prochaine rencontre. Le joueur peut utiliser une potion s'il en possède, entrer dans la salle suivante ou rentrer en ville avec ses gains.

La première salle démarre à l'entrée dans le donjon. Chaque salle suivante démarre seulement après confirmation du joueur.

### 6.5. Boss, retraite et défaite
Le boss apparaît uniquement dans la dernière salle. Sa table de loot est distincte et plus lucrative. Après sa victoire, l'expédition se termine automatiquement. La réussite personnelle du donjon est enregistrée de manière permanente ; les victoires ultérieures restent possibles.

La retraite volontaire est disponible après chaque salle résolue, mais pas pendant un combat. Une défaite provoque automatiquement le retour en ville ; l'XP déjà acquise reste conservée, le sac temporaire est perdu. La fermeture ou le rechargement de la page pendant une expédition active provoque l'abandon de cette expédition avec les mêmes conséquences.

### 6.6. Bilan d'expédition
Afficher le résultat (retraite, boss vaincu, défaite ou abandon), le nombre de salles résolues, le nombre de monstres vaincus, l'XP acquise, les PO et objets récupérés ou perdus, leur valeur de vente totale et la durée active de l'expédition. Les PV temporaires sont remis au maximum en ville.

### 6.7. Déblocage
Le premier donjon est accessible dès le début. La structure de données prend en charge les futurs niveaux de donjons et mémorise les donjons terminés. Aucun deuxième donjon n'est nécessaire pour valider la V1.

---

## 7. Objets

### 7.1. Structure
Chaque définition d'objet possède un ID stable, un nom, une catégorie, un prix d'achat et/ou de vente lorsque applicable, un indicateur d'empilement et éventuellement des bonus statistiques ou un effet de consommation.

### 7.2. Catégories

| Catégorie | Usage |
|---|---|
| Arme | Augmente l'attaque en étant équipée |
| Armure | Augmente la défense en étant équipée |
| Consommable | Applique un effet lors de son utilisation |
| Butin | Destiné à être revendu au marchand |

### 7.3. Équipements
Quatre armes et quatre armures sont prévues, équipements initiaux compris. Les objets équipables ont des statistiques fixes et sont exclusivement obtenus auprès du marchand, à l'exception des équipements initiaux attribués à la création du personnage. Les équipements possédés sont uniques par ID et non empilables. Acheter un équipement déjà possédé est refusé.

Règle validée : les récompenses de combat, y compris le boss, fournissent uniquement de l'or et des objets de butin destinés à la vente en V1. Les équipements trouvés directement dans les donjons pourront être ajoutés ultérieurement si souhaité.

### 7.4. Consommables
Une potion de soin est disponible. L'utilisation restaure un nombre fixe de PV sans dépasser le maximum et consomme une unité. Elle est utilisable seulement entre les salles, impossible à PV maximum, et jamais pendant un combat automatique. Elle peut être achetée et stockée en ville sans limite d'empilement.

### 7.5. Butin et tables de loot
Chaque monstre et salle de trésor possède une configuration de récompenses. Une entrée de loot indique une probabilité indépendante entre 0 et 100 % et une quantité fixe (ou une plage entière si un besoin apparaît). Une probabilité de 100 % assure une récompense.

Toutes les récompenses sont déterminées une seule fois lors de la résolution victorieuse de la salle. Les quantités des objets identiques s'additionnent dans le sac temporaire.

### 7.6. Raretés
Hors périmètre de la V1 : pas de système de rareté, de bonus aléatoires, d'enchantements, de durabilité ni de création d'objet. Le butin du boss se distingue simplement par un objet exclusif à sa table et sa valeur de vente plus élevée.

---

## 8. Économie

### 8.1. Monnaie et sources de revenus
Une seule monnaie : les pièces d'or (PO). Le joueur gagne de l'or directement lors des rencontres et indirectement en revendant son butin sécurisé. Il n'existe aucun revenu passif dans la V1.

### 8.2. Marchand
Un marchand unique en ville propose le catalogue des équipements et de la potion. Le stock est illimité. Les prix sont fixes et issus de la configuration.

### 8.3. Achat
L'interface montre le prix et les bonus avant achat. Une action d'achat n'est autorisée qu'en ville, si le solde de PO sécurisé est suffisant et si l'équipement n'est pas déjà possédé. Déduire le coût et ajouter l'objet dans une même action. Le joueur équipe ensuite l'objet depuis son inventaire ou l'écran du personnage.

### 8.4. Vente
Le joueur peut vendre les objets de butin de son inventaire sécurisé, individuellement, par quantité ou via une action « Sell All Loot » limitée aux objets de butin. La vente rapporte exactement le prix unitaire multiplié par la quantité.

Les équipements achetés peuvent être revendus à 50 % de leur prix d'achat (arrondi à l'entier inférieur si nécessaire). La vente retire l'équipement de la liste des équipements possédés et crédite l'or dans une seule action. Le joueur peut racheter ultérieurement un équipement vendu.

Conventions V1 : seuls les équipements non équipés sont revendables, afin que le joueur conserve toujours une arme et une armure. Les équipements de départ, attribués gratuitement, n'ont pas de prix de rachat. Les consommables achetés ne sont pas revendables. « Sell All Loot » n'inclut jamais les équipements ou consommables. Le sac temporaire ne peut jamais être vendu.

### 8.5. Équilibrage économique
Les revenus augmentent lorsqu'un explorateur accède à des salles plus profondes. Les prix des améliorations progressent par paliers. La première amélioration utile doit être financièrement accessible après quelques expéditions courtes. Les prix, plafonds éventuels et gains seront équilibrés lors des sessions de jeu.

---

## 9. Progression du personnage

### 9.1. Expérience et niveaux
Seuls les monstres vaincus accordent de l'expérience dans la V1. L'XP est attribuée immédiatement, y compris lors d'une expédition qui échoue ensuite. Les niveaux sont déterminés par des seuils cumulés. Le joueur commence au niveau 1.

Formule provisoire : XP nécessaire pour passer du niveau N au niveau N+1 = 50 + 30 × (N - 1). Ainsi, les seuils cumulés pour atteindre les niveaux 2, 3 et 4 sont respectivement 50, 130 et 240 XP. Toute XP excédentaire est conservée ; plusieurs montées de niveau peuvent intervenir sur une seule récompense.

### 9.2. Points de talent
Chaque nouveau niveau accorde exactement 1 point de talent. Les points non dépensés restent disponibles. Les talents peuvent être acquis uniquement en ville, lorsque le joueur possède suffisamment de points et remplit tous les prérequis. Une acquisition déduit son coût et ajoute définitivement ses bonus.

Les talents sont uniques et non répétables dans la V1. Il n'existe pas de réinitialisation de l'arbre. Le niveau et l'XP peuvent continuer à augmenter après l'acquisition des six talents ; les points supplémentaires sont conservés pour une extension future.

### 9.3. Arbre initial
Trois branches de deux talents chacune : offensive, vitalité et défense. Le talent de rang II d'une branche exige l'acquisition de son rang I. Tous coûtent 1 point. Consulter le chapitre 12 pour les bonus exacts.

Les bonus des trois branches peuvent se cumuler. Aucun choix n'interdit une autre branche ; aucun gain de statistique ne provient directement du niveau.

---

## 10. Sauvegardes

### 10.1. Contenu

La sauvegarde contient la progression permanente du joueur : or sécurisé, XP cumulée, niveau dérivé, talents acquis, équipements et inventaires sécurisés, consommables et donjons terminés. Elle contient également un marqueur d'expédition active réduit : identifiant unique, donjon, salles terminées, or temporaire, butin temporaire, XP déjà acquise et durée active. Les jauges d'attaque, effets visuels et états internes du combat ne sont jamais restaurés.

Les récompenses et transferts sont finalisés dans une seule écriture logique : le marqueur d'expédition est retiré dans la même sauvegarde que le transfert ou la perte des ressources temporaires. La version de schéma et la date d'écriture sont conservées dans la sauvegarde.

### 10.2. Stockage et chiffrement

Utiliser localStorage et Web Crypto API avec AES-256-GCM. Sérialiser l'état en JSON, chiffrer avant stockage, puis encoder le ciphertext et le vecteur d'initialisation dans une enveloppe JSON. Utiliser un IV aléatoire de 12 octets différent à chaque chiffrement sous la même clé.

L'enveloppe contient la version du schéma, l'IV et le ciphertext authentifié. La clé de chiffrement existante reste stable afin de conserver la compatibilité des sauvegardes exportées. Aucune sauvegarde de secours n'est créée.

Le chiffrement dissuade les modifications naïves et détecte l'altération du ciphertext. Il ne peut pas empêcher véritablement la triche : toute la logique s'exécute sur la machine du joueur. Aucun classement compétitif ou enjeu multijoueur ne doit reposer sur cette protection.

### 10.3. Sauvegarde automatique

Sauvegarder avant le démarrage effectif d'une expédition et attendre la réussite de l'écriture du marqueur avant de lancer le premier combat. Pendant une expédition, actualiser la sauvegarde après chaque monstre vaincu, salle de trésor terminée et potion consommée. Les XP acquises restent permanentes, tandis que l'or et le butin de l'expédition restent marqués comme temporaires.

Sauvegarder également après les achats, ventes, changements d'équipement, acquisitions de talents, retraites, défaites et victoires contre le boss. La retraite, la défaite et la victoire contre le boss finalisent le résultat et retirent le marqueur actif dans la même sauvegarde que le transfert ou la perte des ressources temporaires.

Sérialiser les écritures asynchrones, y compris le chiffrement, afin qu'une opération plus ancienne ne puisse pas remplacer un état plus récent. La fermeture brutale de l'onglet ne garantit pas la persistance d'une action dont l'écriture n'a pas terminé.

### 10.4. Chargement, validation et migration

Au lancement ou lors de l'import : lire l'enveloppe, déchiffrer son contenu, identifier la version, appliquer les migrations compatibles, puis valider le schéma avec Zod avant de restaurer le joueur. Les sauvegardes v1 sont migrées vers le schéma courant en conservant les données disponibles et en initialisant les champs ajoutés avec des valeurs vides appropriées. Les versions inconnues ou incompatibles sont refusées sans modifier ni supprimer la sauvegarde.

Si une sauvegarde contient un marqueur d'expédition active, l'expédition est considérée comme abandonnée. Perdre son or et son butin temporaires, conserver l'XP déjà enregistrée, les consommables restants, les équipements et toute progression sécurisée, puis retourner en ville avec les PV maximum. Ne jamais reprendre le combat ni attribuer une deuxième fois les XP. Retirer le marqueur et enregistrer immédiatement l'état finalisé avant de permettre une nouvelle expédition. Afficher « Expedition Abandoned » avec une explication.

Une sauvegarde absente démarre une nouvelle partie. Un onglet ou une fenêtre masqués ne provoquent pas d'abandon ; seul le chargement d'une page trouve et traite un marqueur actif.

### 10.5. Export, import et réinitialisation

Depuis Settings, l'export attend la sauvegarde réussie de la progression actuelle, puis télécharge l'enveloppe chiffrée existante avec sa version. Le contenu lisible du joueur n'est jamais exporté.

L'import lit et valide entièrement le fichier, le déchiffre, applique ses migrations et vérifie son schéma avant de demander confirmation. L'annulation ne modifie rien. Après confirmation, remplacer la progression et les données de sauvegarde. Si le fichier contenait une expédition active, appliquer les règles d'abandon, conserver uniquement sa progression permanente déjà sauvegardée, retirer son marqueur et retourner en ville.

La réinitialisation demande une confirmation explicite, attend les écritures déjà lancées, puis supprime uniquement la clé localStorage `dungeonrise-save`. Réinitialiser les stores joueur, expédition et combat aux valeurs de départ, puis retourner en ville. Ne jamais appeler `localStorage.clear()`.

### 10.6. Limites

Les sauvegardes appartiennent au navigateur et à l'origine web. Elles peuvent disparaître si les données du navigateur sont supprimées ; l'export chiffré permet de les conserver ou de les déplacer. Aucune sauvegarde de secours automatique, aucune progression hors ligne et aucun système antifraude serveur ne sont prévus en V1.
## 11. Interface utilisateur

### 11.1. Direction artistique
Fantasy médiévale, interface sobre, lisible et orientée gestion RPG. Le design définitif et les illustrations finales ne doivent pas bloquer le gameplay. Utiliser des portraits/illustrations temporaires originaux ou autorisés, ou des placeholders. Pas de reproduction d'assets de jeux existants.

### 11.2. Structure et navigation
Nom Dungeonrise visible, état permanent du joueur accessible (niveau, or sécurisé et statistiques principales) et navigation simple entre les écrans. Pendant une expédition, conserver uniquement les actions autorisées ; la ville et le marchand ne sont pas accessibles directement.

### 11.3. Écrans nécessaires

| Écran | Informations et actions |
|---|---|
| Ville | Donjon disponible, démarrer une expédition, accès au personnage, marchand et talents |
| Personnage / inventaire | Statistiques finales, XP et niveau, équipements portés/possédés, objets et quantités, équiper un objet |
| Donjon / combat | Nom du donjon, index de salle, deux combattants, barres de PV et d'attaque, dégâts, statistiques, journal |
| Résultat de salle | Récompenses, PV, sac temporaire, prochaine rencontre, soin consommable, continuer ou partir |
| Bilan d'expédition | Résultat, salles, monstres, gains conservés/perdus, XP, valeur, durée ; retour ville |
| Marchand | Catalogue, prix, comparaison de statistiques, achat, revente des équipements non équipés et vente globale du butin sécurisé |
| Talents | Points disponibles, branches, nœuds acquis/déblocables, prix, bonus et prérequis, acquisition |
| Paramètres | Export, import, réinitialisation confirmée de sauvegarde |

L'interface de combat doit présenter les deux entités en même temps sur ordinateur, rapprocher chaque jauge de son portrait et différencier clairement les PV de la jauge d'attaque. La progression du combat doit rester observable même sans lire le journal.

### 11.4. Ergonomie
Afficher uniquement les actions disponibles ou les désactiver avec une explication utile. Les décisions importantes (retrait, défaite, boss, achat, talents) ont un retour visuel clair. Montrer les valeurs réelles des gains et leur statut temporaire ou sécurisé. Les actions normales sont courtes et ne nécessitent pas de dialogue inutile.

### 11.5. Responsive et langue
Priorité à une interface desktop, lisible sur une fenêtre d'ordinateur classique. Éviter les débordements sur les formats plus étroits ; une adaptation mobile détaillée est hors périmètre. Règle validée : interface, libellés, noms des objets et monstres, messages de combat et paramètres intégralement en anglais. La monnaie est affichée comme « Gold » (PO dans ce document). Pas de système multilingue en V1. Le GDD reste en français.

---

## 12. Contenu initial de la V1

> Toutes les valeurs de ce chapitre sont **provisoires**. Elles forment une configuration de départ utilisable pour coder et jouer, pas un équilibrage final. Les noms fantasy sont également temporaires. Une fois la boucle jouable, les ajustements se feront dans les fichiers de données.

### 12.1. État initial du joueur

| Paramètre | Valeur |
|---|---:|
| Niveau | 1 |
| XP / PO / points de talent | 0 / 0 / 0 |
| PV max de base | 50 |
| Attaque de base hors équipement | 0 |
| Défense de base hors équipement | 0 |
| Intervalle d'attaque | 2 000 ms |
| Arme équipée | Rusty Sword (+5 ATQ) |
| Armure équipée | Worn Clothes (+1 DEF) |
| Inventaire | Équipements initiaux, aucun autre objet |
| Donjons terminés | Aucun |

Statistiques finales initiales : 50 PV, 5 ATQ, 1 DEF, une attaque toutes les deux secondes.

### 12.2. Donjon de la V1
ID : `forgotten-caverns` — Nom : **Forgotten Caverns**.

Cinq salles, générées selon les tables suivantes. Les pondérations d'une même salle totalisent 100 %. Les salles sont tirées au lancement.

| Salle | Rencontres possibles |
|---|---|
| 1 | Giant Rat : 100 % |
| 2 | Goblin : 75 % ; squelette : 10 % ; trésor : 15 % |
| 3 | Skeleton : 75 % ; hobgobelin : 10 % ; trésor : 15 % |
| 4 | Hobgoblin : 70 % ; squelette : 15 % ; trésor : 15 % |
| 5 | Goblin Chief (boss) : 100 % |

### 12.3. Monstres et boss

| ID | Monstre | PV | ATQ | DEF | Intervalle (s) | XP | PO |
|---|---|---:|---:|---:|---:|---:|---:|
| giant-rat | Giant Rat | 20 | 3 | 0 | 2,5 | 10 | 6 |
| goblin | Goblin | 30 | 6 | 2 | 2,5 | 18 | 10 |
| skeleton | Skeleton | 40 | 8 | 2 | 2,2 | 30 | 16 |
| hobgoblin | Hobgoblin | 60 | 10 | 3 | 2,4 | 45 | 24 |
| goblin-chief | Goblin Chief (boss) | 110 | 14 | 4 | 2,5 | 100 | 60 |

### 12.4. Armes

| ID | Nom | Bonus ATQ | Achat (PO) | Revente (PO) |
|---|---|---:|---:|---:|
| rusty-sword | Rusty Sword | 5 | Initiale | Non revendable |
| iron-sword | Iron Sword | 8 | 40 | 20 |
| steel-sword | Steel Sword | 12 | 100 | 50 |
| reinforced-sword | Reinforced Sword | 18 | 250 | 125 |

### 12.5. Armures

| ID | Nom | Bonus DEF | Achat (PO) | Revente (PO) |
|---|---|---:|---:|---:|
| worn-clothes | Worn Clothes | 1 | Initiale | Non revendable |
| leather-armor | Leather Armor | 3 | 65 | 32 |
| chainmail | Chainmail | 5 | 140 | 70 |
| reinforced-armor | Reinforced Armor | 8 | 320 | 160 |

### 12.6. Consommables

| ID | Nom | Effet | Prix (PO) |
|---|---|---|---:|
| health-potion | Health Potion | Restaure jusqu'à 20 PV | 25 |

### 12.7. Objets de butin

| ID | Nom | Valeur de vente unitaire (PO) |
|---|---|---:|
| rat-tooth | Giant Rat Tooth | 4 |
| goblin-ear | Goblin Ear | 6 |
| skeleton-bone | Skeleton Bone | 8 |
| hobgoblin-badge | Hobgoblin Badge | 22 |
| chief-brooch | Goblin Chief Brooch | 90 |
| ancient-coin | Ancient Coin | 12 |
| crystal-shard | Crystal Shard | 20 |
| metal-scrap | Metal Scrap | 5 |

### 12.8. Tables de loot
Chaque ligne indique la récompense garantie puis un ou plusieurs bonus tirés indépendamment. Les XP et PO des monstres proviennent du tableau 12.3, en complément de ces objets.

| Rencontre | Butin garanti | Butin bonus |
|---|---|---|
| Giant Rat | 2 dents de rat | 20 % : 1 débris de métal |
| Goblin | 2 oreilles de gobelin | 25 % : 1 débris de métal |
| Skeleton | 2 os de squelette | 20 % : 1 pièce ancienne |
| Hobgoblin | 1 insigne de hobgobelin | 30 % : 1 fragment de cristal |
| Goblin Chief | 1 broche du chef gobelin | 50 % : 1 fragment de cristal |
| Trésor | 1 pièce ancienne et 12 PO | 30 % : 1 fragment de cristal |

### 12.9. Arbre de talents

| ID | Talent | Bonus permanent | Coût | Prérequis |
|---|---|---|---:|---|
| strength-1 | Strength I | +2 ATQ | 1 | Aucun |
| strength-2 | Strength II | +3 ATQ | 1 | Strength I |
| vitality-1 | Vitality I | +10 PV max | 1 | Aucun |
| vitality-2 | Vitality II | +20 PV max | 1 | Vitality I |
| protection-1 | Protection I | +1 DEF | 1 | Aucun |
| protection-2 | Protection II | +2 DEF | 1 | Protection I |

### 12.10. Catalogue du marchand
Le marchand vend toutes les armes et armures non initiales du chapitre 12, ainsi que la potion de soin à stock illimité. Il rachète les huit objets de butin aux prix définis ci-dessus et les équipements achetés, non équipés, à 50 % de leur prix d'achat. Il ne revend pas les objets de butin aux joueurs. Les équipements de départ sont possédés dès la création, sans achat.

### 12.11. Exemple concret des premières expéditions
Exemple déterministe de rencontres choisies pour expliquer la boucle ; le tirage réel et les bonus de loot peuvent différer.

**Expédition 1 (rat puis gobelin, sans butin bonus) :**
- Le rat géant est vaincu en 8 secondes. Le joueur reçoit 10 XP, 6 PO temporaires et 2 dents.
- Le joueur a encore 44 PV. Il choisit de combattre le gobelin.
- Le gobelin est vaincu en 20 secondes ; il reste 9 PV au joueur. Il obtient 18 XP, 10 PO temporaires et 2 oreilles.
- Le joueur quitte le donjon. Il conserve 28 XP et sécurise 16 PO, 2 dents et 2 oreilles.
- Il vend le butin pour 20 PO, ce qui lui donne 36 PO au total. Il conserve son équipement initial faute de pouvoir acheter l'épée en fer.

**Expédition 2 (mêmes deux rencontres et aucun bonus, à titre d'exemple) :**
- Le joueur reproduit la sortie volontaire après deux salles, puis revend son butin.
- Le solde atteint 72 PO et l'XP cumulée 56.
- Il atteint le niveau 2 et reçoit 1 point de talent.
- Il achète une épée en fer pour 40 PO, l'équipe et choisit Strength I. Il reste 32 PO.
- Son attaque finale monte de 5 à 10. Il termine les anciens combats plus rapidement et peut envisager la troisième salle.

Les futures améliorations lui permettront de progresser vers le boss. La séquence exacte et le temps jusqu'à sa victoire dépendent des choix, des récompenses et de l'équilibrage.

### 12.12. Critères de validation et ordre de développement
Vérifier manuellement les fonctionnalités en jouant, sans exiger de tests unitaires :
1. Combat contre le rat : les statistiques, les jauges, les dégâts et le résultat sont cohérents.
2. Enchaînement réel des salles, annonce de la prochaine rencontre et perte progressive de PV.
3. Retraite : aucun gain perdu, transfert unique des ressources temporaires.
4. Défaite : seul le sac temporaire est perdu, toutes les XP acquises restent disponibles.
5. Vente et achat : impossible de vendre du loot temporaire, de payer au-delà du solde ou de dupliquer les objets. Un équipement non équipé et acheté doit être revendu à exactement 50 % de son prix d'achat (arrondi inférieur).
6. Talents : points attribués une seule fois par niveau, bonus et prérequis corrects.
7. Boss : récompenses et réussite personnelle attribuées une seule fois par expédition.
8. Sauvegarde : reprise de la progression permanente en ville ; un rechargement au milieu d'une expédition doit l'abandonner, supprimer seulement le sac temporaire et n'attribuer aucune nouvelle récompense.
9. Jeu complet : les améliorations rendent les premières salles plus rapides, et une succession d'expéditions permet de vaincre le boss.

Ordre recommandé : modèles et données → combat visuel → donjon → loot et inventaire → économie → XP et talents → sauvegarde → équilibrage. Un petit panneau de développement facultatif (or, XP, réinitialisation, rencontre forcée) peut faciliter le réglage sans être exposé dans la version de jeu normale.

---

## 13. Évolutions futures (hors V1)

Cette section préserve la vision à long terme sans imposer de développement supplémentaire au prototype.

- **Phase I — Explorateur indépendant :** le joueur effectue lui-même chaque expédition (périmètre de la V1).
- **Phase II — Fondateur de guilde :** recrutement et affectation d'explorateurs salariés. Le joueur continue personnellement à découvrir des donjons plus difficiles. Les employés apportent de l'or, du butin et de l'XP au joueur automatiquement.
- **Phase III — Maître de guilde :** la majorité des revenus et de l'expérience provient de l'automatisation. Les explorations personnelles servent principalement aux nouveaux défis, aux boss et aux butins légendaires.

**Règle validée pour les futures versions :** un donjon doit avoir été terminé personnellement avant que le joueur puisse y envoyer ses explorateurs salariés.

Le rendement d'un employé sera inférieur au rendement individuel du joueur à difficulté comparable, mais le rendement cumulé des équipes doit largement dépasser celui du joueur seul au fil de la progression.

Les systèmes de guilde, recrutement, salaires, expéditions, gains AFK/hors ligne, économie avancée, nouveaux contenus et équipements légendaires seront spécifiés seulement lorsque leur développement sera prévu. Aucun détail ou valeur de ces systèmes n'est requis pour la V1.

---

## Décisions validées pour la V1

- Acquisition des équipements : uniquement auprès du marchand (hors équipements initiaux).
- Revente des équipements : 50 % du prix d'achat.
- Inventaire et sac d'exploration illimités.
- Dégâts fixes et déterministes.
- Fermeture ou rechargement de la page pendant une expédition : abandon de l'expédition, sans reprise de combat.
- Langue du jeu : anglais.

Restent provisoires les valeurs chiffrées d'équilibrage, les conventions de détail signalées dans le document et les noms/illustrations de contenu. Ces éléments ne bloquent pas le développement.


---

## 14. Mise à jour V1.1 — Donjons et talents

Cette section complète et remplace les règles V1 incompatibles des sections précédentes. La vision de guilde de la section 13 reste inchangée.

### 14.1. Donjons et progression

La progression personnelle utilise des définitions de donjons comprenant un identifiant stable, un nom, une description, une difficulté, un nombre de salles compris entre 1 et 10, des rencontres configurées par salle et une liste de prérequis de déblocage. Un donjon devient accessible si tous ses prérequis sont terminés. Un donjon terminé reste accessible et rejouable. La dernière salle de chaque donjon est toujours son boss; aucune salle antérieure ne peut être une salle de boss.

| Donjon | Difficulté | Salles | Déblocage |
|---|---|---:|---|
| Rat Nest | Beginner | 2 | Accessible au début |
| Forgotten Caverns | Intermediate | 5 | Terminer Rat Nest |

Rat Nest possède des rencontres fixes : salle 1, Giant Rat; salle 2, Rat Matriarch (boss). Les statistiques et récompenses existantes du Giant Rat ne changent pas.

Rat Matriarch est un boss sans capacité passive : 30 PV, 4 ATQ, 1 DEF, intervalle de 2 500 ms, récompense de 5 PO et 12 XP. Son butin garanti est un Matriarch's Fang (Common, valeur de vente 8 PO); aucune récompense bonus n'est définie.

Avec le Rusty Sword et les Worn Clothes, sans potion ni talent, le parcours est déterministe : le joueur termine Rat Nest à 26 PV, reçoit 11 PO et 22 XP, et sécurise au moins 16 PO de butin. Après vente du butin, la valeur totale minimale est 27 PO.

Les conditions de déblocage restent déclaratives dans les définitions de donjon. Les identifiants déjà terminés dans une sauvegarde sont conservés; un ancien joueur ayant terminé Forgotten Caverns ne perd donc pas son accès.

### 14.2. Progression et coûts des talents

La courbe d'XP existante reste inchangée : chaque niveau gagné accorde un point de talent. Un talent coûte un point, ne peut être acquis qu'une fois et reste permanent. Les XP cumulés ne sont jamais dépensés. L'achat est permis uniquement en ville; il vérifie les prérequis et sauvegarde la progression après réussite. Aucun choix n'est exclusif. Le joueur de niveau 1 commence sans talent et sans point disponible.

L'arbre contient exactement 58 talents : Offense (14), Protection (14), Vitality (14) et Exploration (16). Chaque branche commence par une racine obligatoire, puis expose deux chemins indépendants, statistiques et talents spéciaux. Chaque talent d'un chemin dépend du précédent sur ce chemin; un talent spécial ne dépend pas des rangs statistiques qui suivent la racine.

#### Offense — 14 talents — #DC5B5B — Swords

| Chemin | Talents et effets | Prérequis |
|---|---|---|
| Statistiques | Strength I à X : +1 ATQ par rang, soit +10 au total | Le rang précédent; Strength I est la racine |
| Spécial | Quick Strikes : −10 % intervalle; Boss Hunter : +3 ATQ contre les boss; Opening Strike : +3 dégâts à la première attaque de chaque combat; Quick Strikes II : −10 % additionnels | Chaîne Quick Strikes → Boss Hunter → Opening Strike → Quick Strikes II, rattachée à Strength I |

Les deux réductions d'intervalle sont additives : 2 000 ms deviennent 1 800 ms, puis 1 600 ms.

#### Protection — 14 talents — #5A9CE8 — Shield

| Chemin | Talents et effets | Prérequis |
|---|---|---|
| Statistiques | Defense I à X : +1 DEF par rang, soit +10 au total | Le rang précédent; Defense I est la racine |
| Spécial | Brace : −2 au premier coup reçu; Boss Ward : −2 à chaque coup d'un boss; Intimidation : +10 % à l'intervalle de tous les ennemis; Veteran Guard : −1 contre les monstres ordinaires | Chaîne Brace → Boss Ward → Intimidation → Veteran Guard, rattachée à Defense I |

Les réductions applicables se cumulent. Une attaque inflige au minimum 1 dégât après les réductions. Les statistiques configurées des monstres ne sont jamais modifiées; les intervalles sont ajustés à l'initialisation du combat.

#### Vitality — 14 talents — #36A269 — Heart

| Chemin | Talents et effets | Prérequis |
|---|---|---|
| Statistiques | Constitution I à X : +5 PV maximum par rang, soit +50 au total | Le rang précédent; Constitution I est la racine |
| Spécial | Potion Mastery : +5 PV rendus par potion; Second Wind : +3 PV après une victoire contre un monstre ordinaire; Resting Place : +5 PV en entrant dans une salle au trésor; Herbalist : potions −20 % (Health Potion à 20 PO) | Chaîne Potion Mastery → Second Wind → Resting Place → Herbalist, rattachée à Constitution I |

Les soins sont plafonnés aux PV maximum et n'ont lieu que si le joueur est vivant. Second Wind ne s'applique ni à un boss ni à une défaite. Chaque activation réussie est affichée dans le résumé de salle avec le nom du talent.

#### Exploration — 16 talents — #D4AF65 — Compass

| Chemin | Ordre exact et effets | Prérequis |
|---|---|---|
| Adventurer's Knowledge | Prosperity I, Wisdom I, Prosperity II, Wisdom II, Prosperity III, Wisdom III, Prosperity IV, Wisdom IV, Prosperity V, Wisdom V. Chaque Prosperity donne +1 PO par monstre vaincu; chaque Wisdom donne +1 XP par monstre vaincu. Maximum : +5 PO et +5 XP par monstre, boss compris. | Chaîne dans l'ordre indiqué; Prosperity I est la racine |
| Spécial | Swift Expeditions I : débloque x1.5; Appraiser : +10 % à la valeur de vente totale du loot; Treasure Hunter : 1 Ancient Coin garantie par salle au trésor; Swift Expeditions II : débloque x2; Scavenger : +10 points aux chances de loot bonus; Gold Hunter : +20 % aux PO de monstres | Chaîne dans l'ordre indiqué, rattachée à Prosperity I |

Les bonus Prosperity/Wisdom ne s'appliquent pas directement aux salles au trésor. Les PO supplémentaires suivent les règles de sécurisation et de perte de l'expédition. Gold Hunter s'applique aux monstres et boss, jamais aux ventes ni à l'or direct des trésors. Appraiser concerne uniquement les ventes de loot, pas les équipements ou potions; son calcul se fait une fois sur la somme de la transaction avant arrondi inférieur. Scavenger modifie uniquement les jets bonus indépendants, jamais la quantité garantie, avec un plafond de 100 %.

Les vitesses disponibles sont x1 par défaut, x1.5 après Swift Expeditions I et x2 après Swift Expeditions II. Le sélecteur de combat affiche toujours les trois choix et désactive les vitesses non débloquées.

#### 14.2.1. Vitesse du combat

La vitesse choisie multiplie le delta simulé par le moteur de combat : x1, x1.5 ou x2. Elle accélère les attaques et le temps logique du combat sans changer les statistiques, dégâts, récompenses ni règles de résolution. Changer de vitesse en cours de combat traite d'abord le temps écoulé avec l'ancienne vitesse, puis applique la nouvelle vitesse sans réinitialiser les compteurs d'attaque ou l'état des combattants.

Le réglage est conservé dans la sauvegarde chiffrée et restauré entre les combats, en ville et au lancement d'une nouvelle expédition. Une valeur absente, invalide ou non débloquée revient à x1. Les anciennes sauvegardes sont compatibles et reçoivent x1. Le changement de vitesse ne sécurise aucune progression d'expédition.

Les intervalles, compte-à-rebours et durées actives affichés sont exprimés en temps réel; la barre de progression suit le temps simulé. Les animations cosmétiques d'attaque, d'impact et de dégâts flottants sont accélérées proportionnellement. Lorsque l'onglet du jeu est masqué, le combat est suspendu et aucun temps hors écran n'est rattrapé au retour. Le réglage reste utilisable avec la préférence système de réduction des animations.
### 14.3. Formules et intégration des effets

Les bonus déverrouillés sont agrégés par le système de progression, puis consommés par les systèmes concernés. Les formules sont :

```text
ATQ = base + équipement + Strength
DEF = base + équipement + Defense
PV max = base + Constitution
Intervalle joueur = base × (1 − somme des réductions Quick Strikes)
Dégâts du joueur = max(1, ATQ effective − DEF ennemie) + Opening Strike si première attaque
Dégâts reçus = max(1, dégâts initiaux − Brace si premier coup − réduction boss/ordinaire)
PO monstre = floor((PO de base + Prosperity) × 1.20 si Gold Hunter)
XP monstre = XP de base + Wisdom
Prix d'achat potion = floor(prix de base × 0.80 si Herbalist)
Valeur d'une vente de loot = floor(somme des prix de base × 1.10 si Appraiser)
Chance de butin bonus = min(100 %, chance de base + 10 points si Scavenger)
```

Opening Strike est ajouté après le calcul du minimum de dégâts. Les attaques simultanées restent départagées en faveur du joueur; le combat s'arrête dès qu'un combattant tombe à 0 PV. Les compteurs de première attaque sont réinitialisés uniquement au lancement d'un nouveau combat. Aucun bonus ne peut accorder plusieurs fois une récompense suite à un rendu React.

Les statistiques montrées en combat sont celles effectivement utilisées : Quick Strikes pour l'intervalle joueur, Intimidation pour l'intervalle ennemi et Boss Hunter pour l'ATQ du joueur en boss. Les aperçus de récompenses calculables reflètent Prosperity, Wisdom et Gold Hunter.

### 14.4. Migration des sauvegardes

Le chiffrement, la clé de stockage et l'enveloppe existante sont conservés. Le schéma courant est v4. Les sauvegardes v1 et v2 sont validées puis migrées en remboursant une seule fois les talents legacy; les sauvegardes v3 conservent leurs talents V1.1 et reçoivent x1 comme vitesse initiale. Les sauvegardes v4 valident la vitesse parmi x1, x1.5 et x2. Une vitesse invalide ou non débloquée revient à x1. XP, niveau, or, inventaire et quantités, équipements, consommables, donjons terminés et autres données permanentes sont conservés. Les états de combat et passifs temporaires ne sont jamais persistés.

Une sauvegarde corrompue n'est pas effacée et n'est pas remplacée par une nouvelle partie. Les expéditions interrompues ne sont jamais reprises.

### 14.5. Architecture des systèmes futurs

Les règles de déblocage sont stockées dans les définitions des donjons. Les effets de talents utilisent des configurations typées par effet et un agrégat central de bonus. Les futures fonctionnalités d'automatisation pourront s'appuyer sur les identifiants de donjon terminés, les définitions de rencontres, les bonus déclaratifs et les résultats de transactions, sans coupler leurs règles aux composants d'écran. Cela conserve la vision long terme de guilde : les explorateurs salariés ne pourront être affectés qu'à un donjon terminé personnellement.

Hors périmètre de cette mise à jour : transition et répétition automatiques, guilde, gains hors ligne, réinitialisation de talents, équipements, potions ou donjons additionnels. La vitesse de combat et les passifs de monstres sont implémentés.


### 14.6. Capacités passives des monstres

Les quatre passifs, leurs seuils, multiplicateurs, dégâts et couleurs sont définis dans les données statiques. Les monstres sans passif (Giant Rat et Rat Matriarch) gardent exactement leurs réglages. Les événements réels du moteur portent un ID unique et décrivent activation, consommation et Heavy Strike; un état séparé par passif est recréé au début de chaque combat.

Les effets s'appliquent dans l'ordre des attaques : le joueur conserve la priorité en cas de simultanéité; les capacités de seuil s'activent après les dégâts reçus seulement si le monstre survit. Frenzy conserve la progression relative de sa jauge et se combine multiplicativement avec Intimidation. Bone Armor est consommée après le calcul de l'attaque du joueur, dont Opening Strike, puis le minimum de 1 dégât est garanti. Heavy Strike et Enrage modifient l'ATQ effective du monstre avant la défense et les réductions défensives du joueur. Les compteurs et états sont temporaires, indépendants de la vitesse x1/x1.5/x2 et exclus de la sauvegarde.

L'interface affiche les passifs actifs ou disponibles sur la carte du monstre et dans l'aperçu de la prochaine salle révélée. Les rats sans capacité n'affichent pas de panneau vide. Les événements de capacités alimentent le Combat Log et leurs effets visuels restent cosmétiques.

#### Identifiants stables de la V1.1

Tous les talents coûtent 1 Talent Point. Les identifiants fonctionnels sont stables et les prérequis suivent les chaînes décrites ci-dessus.

| Branche | Chemin statistique | Chemin spécial |
|---|---|---|
| Offense | `strength-1` à `strength-10` | `quick-strikes` → `boss-hunter` → `opening-strike` → `quick-strikes-ii` |
| Protection | `defense-1` à `defense-10` | `brace` → `boss-ward` → `intimidation` → `veteran-guard` |
| Vitality | `constitution-1` à `constitution-10` | `potion-mastery` → `second-wind` → `resting-place` → `herbalist` |
| Exploration | `prosperity-i`, `wisdom-i`, `prosperity-ii`, `wisdom-ii`, `prosperity-iii`, `wisdom-iii`, `prosperity-iv`, `wisdom-iv`, `prosperity-v`, `wisdom-v` | `swift-expeditions-i` → `appraiser` → `treasure-hunter` → `swift-expeditions-ii` → `scavenger` → `gold-hunter` |

