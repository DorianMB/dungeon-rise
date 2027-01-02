# Dungeonrise — Game Design Document

- **Version du document :** 1.8.2
- **Dernière mise à jour :** 2 janvier 2027
- **Version du jeu validée :** V1.7.2 — Town & Exploration Overhaul (§46)
- **Version cible du jeu :** V1.8.2 — Permanent Talisman Bonuses (§56)
- **Statut :** V1.7.2 validée par le joueur ; les versions V1.7.3 à V1.8.2 sont documentées et compilées, en attente de playtest (§47–56). Versions précédentes conservées dans l’historique de ce document.
- **Source de départ :** GDD v1.3 conservé, issu du dépôt DorianMB/dungeon-rise, branche master, commit cbd274a ; complété par les décisions et confirmations du joueur
- **Langue de ce document :** français
- **Langue du jeu :** anglais

> Ce document constitue le cahier des charges de Dungeonrise. Les §1–28 conservent les règles historiques V1.0–V1.4.3 ; les §29–35 spécifient V1.5, les §36–42 couvrent les lots V1.6.0–V1.6.6, le §43 définit la fondation des assets artistiques V1.6.7.0, le §44 décrit Illustration & Shared UI Components V1.7.1, le §45 le correctif Visual Foundation V1.7.1.1, le §46 l'overhaul Town & Exploration V1.7.2, le §47 l'overhaul Combat & Expedition V1.7.3, le §48 l'overhaul Inventory, Merchant, Blacksmith & Guild V1.7.4, le §49 le hotfix V1.7.4.1, le §50 le hotfix visuel V1.7.4.2, le §51 la refonte des talents V1.7.5, le §52 le correctif visuel de l'arbre de talents V1.7.5.1, le §53 les correctifs visuels V1.7.6.1, le §54 les améliorations UX V1.7.6.2, le §55 la finalisation responsive et performance V1.7.6.3 et le §56 la fondation des talismans légendaires V1.8.1. Les règles plus récentes priment sur les règles incompatibles uniquement à compter du lot correspondant ; garder toutes les autres règles, tables et fonctionnalités. Respecter l'ordre des lots. Ne pas développer des lots futurs par anticipation. Les chiffres de contenu nouveaux sont le calibrage initial proposé pour le playtest : ils ne représentent pas des résultats mesurés. Vérifier les fichiers réels et leurs IDs avant chaque édition. Les modifications locales éventuellement postérieures à la dernière version de ce GDD doivent être fusionnées, jamais écrasées sans examen.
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
- Vaincre les boss et débloquer de nouveaux donjons dans l'ordre de progression.
- V1.2–V1.4 (historique) : terminer Abandoned Mines pour créer la guilde. En V1.5, la fondation sera déplacée après Emberfall Keep (§30).
- À terme, faire des revenus des explorateurs un levier de progression incrémentale.

La première victoire contre Rat Matriarch est une victoire d'introduction, pas la fin de la partie. Les donjons terminés restent rejouables.

### 1.5. Piliers du gameplay
1. Exploration volontaire, salle par salle.
2. Combat automatique, lisible et animé.
3. Risque et récompense : continuer ou rentrer avec le butin.
4. Double progression : l'or améliore l'équipement et l'expérience débloque des talents.
5. Automatisation progressive à terme, sans supprimer l'intérêt de l'exploration personnelle.

### 1.6. Vision à long terme
Le rôle du joueur évoluera d'explorateur indépendant vers fondateur, puis maître de guilde. Les employés fourniront progressivement des revenus et de l'expérience automatiques. Le joueur se concentrera alors sur les nouveaux donjons et les boss à butin prestigieux.

### 1.7. Périmètre et état du projet

| Version | Contenu | Statut |
|---|---|---|
| V1.0 | Boucle personnelle, combat, inventaire, marchand, équipement, potion, XP, talents initiaux, sauvegarde | Historique, validée |
| V1.1 | Rat Nest, deux donjons, six monstres, 58 talents, vitesse de combat ×1/×1,5/×2, capacités passives ennemies | Implémentée et validée |
| V1.2.0 | Abandoned Mines et Sunken Crypt, huit monstres, huit équipements, huit loots, quatre nouvelles potions (deux soins et deux buffs), trésors par donjon, catalogue verrouillable | Implémentée et validée (§15) |
| V1.2.1 | Guilde achetable, six explorateurs, affectations, récompenses aléatoires, commission et collecte manuelle, progression AFK onglet ouvert | Implémentée et validée (§16) |
| V1.2.2 | Hub Town, écran Exploration distinct, retour unique après bilan | Implémentée et validée (§18) |
| V1.3.0 | Recrutement aléatoire, capacité dynamique, renvoi et renommage | Implémentée et validée (§19) |
| V1.3.1 | XP, niveaux et bonus individuels | Implémentée et validée (§20) |
| V1.3.2 | Quatre améliorations de guilde | Implémentée et validée (§21) |
| V1.3.3 | Progression hors ligne de la guilde, limitée à 24 heures | Implémentée et validée (§22) |
| V1.4.0 | Auto Advance, Safe Passage, réglages globaux, activité onglet inactif | Implémentée et validée (§24) |
| V1.4.1 | Auto Healing et Auto Buff Potions | Implémentée et validée (§25) |
| V1.4.2 | Repeat Expedition et suivi de session | Implémentée et validée (§26) |
| V1.4.3 | Auto Sell, Auto Restock, Auto Claim | Implémentée et validée (§27) |
| V1.5.0–V1.5.4 | Économie, 10 donjons, 40 équipements, 11 consommables, 128 talents, forge | Implémentées et validées (§29–33) |
| V1.5.5 | Rééquilibrage de forge et vérification de progression | Implémentée et validée (§34) |
| V1.6.0 | UI Foundation — migration SCSS, design system, navbar fixe, navigation drawer et composants partagés | Implémentée (§36) |
| V1.6.1 | Town & Exploration Overhaul — dashboard Town, catalogue de donjons filtrable et drawer d'automatisation | Implémentée (§37) |
| V1.6.2 | Combat & Expedition Overhaul — cartes de combat, piste de salles, intermission, résumé et panneau de session automatique | Implémentée (§38) |
| V1.6.3 | Inventory, Merchant & Blacksmith Overhaul — vues partagées, filtres et présentation responsive | Implémentée (§39) |
| V1.6.4 | Talent Tree Overhaul — arbre compact basé sur les prérequis, sélection et panneau de détails séparé | Implémentée (§40) |
| V1.6.5 | Explorer’s Guild Overhaul — dashboard persistant, gestion par onglets et interfaces de roster, recrutement, améliorations et récompenses | Implémentée (§41) |
| V1.6.6 | UX/UI Finalization — Income Statistics, Settings, offline summary, notifications, responsive and accessibility refinements | Implémentée (§42) |

Hors périmètre de V1.4 : progression personnelle hors ligne, automatisation de la première victoire d'un donjon, équipement et simulation de combat des employés, nouveaux donjons, nouveaux objets, crafting, classes et enchantements.

---

## 2. Architecture technique

### 2.1. Stack technique

| Technologie | Rôle |
|---|---|
| React | Interface utilisateur |
| TypeScript (strict) | Moteur de jeu, modèles et logique |
| SCSS | Styles personnalisés et architecture graphique |
| Vite | Développement et compilation |
| Tailwind CSS | Utilitaires CSS, conservés dans une entrée CSS distincte |
| Lucide React | Icônes |
| Zustand | État du jeu |
| Zod | Validation des données persistées |
| Web Crypto API | Chiffrement AES-256-GCM des sauvegardes |
| localStorage | Persistance locale |
| Vercel | Hébergement statique prévu |

Le projet est une SPA entièrement front-end. Aucun backend, compte, API externe ou base de données distante n'est requis. La Web Crypto API et localStorage sont natifs du navigateur. Les vérifications sont réalisées manuellement en jouant ; Vitest est installé mais les tests unitaires ne sont pas un livrable demandé. Le projet est versionné dans le dépôt GitHub DorianMB/dungeon-rise. Vérifier la compilation avec le script existant (sur Windows : `npm.cmd run build`).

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
| DungeonDefinition | ID, nom, difficulté, nombre de salles, ensembles de rencontres par position, boss, prérequis, table de trésor optionnelle (V1.2.0) |
| ItemDefinition | ID, nom, catégorie, prix, bonus ou effet, empilement, prérequis d’achat optionnels (V1.2.0) |
| TalentDefinition | ID, nom, branche, coût en points, prérequis, bonus |
| LootTable | Entrées d'objets, probabilités et quantités |
| ExpeditionState | ID du donjon, salles tirées, position, PV, or et loot temporaires, XP obtenue, temps écoulé, état de salle/combat, buffs de potion propres à l’expédition (V1.2.0) |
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
Le système de combat oppose deux entités génériques et n'est pas couplé au personnage principal. Les récompenses et la progression peuvent être attribuées depuis différentes sources. La réussite personnelle d'un donjon est enregistrée pour pouvoir autoriser les futures expéditions de guilde. La V1.2.1 a ajouté un système d’expéditions de guilde séparé du moteur de combat personnel (§16). La V1.3 l'étend sans le remplacer (§19 à §22).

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
Le joueur arrive en ville avec son équipement de départ et aucun or ni XP. Le premier donjon est accessible immédiatement. Il débute une expédition, affronte un ennemi faible, puis décide s'il poursuit. Une sortie volontaire sécurise les gains récoltés. Après plusieurs expéditions, il peut financer un équipement plus puissant et débloquer ses premiers talents. Sa portée dans le donjon augmente jusqu'à la victoire contre le boss. Rat Nest peut être terminé dès la première expédition avec l’équipement initial (voir §14.1). Le chapitre 12 contient les exemples historiques de la V1.0.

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
- Dans tous les cas de retour en ville, le joueur récupère tous ses PV et, à partir de V1.2.0, les buffs d’expédition sont retirés.

### 3.8. Rythme de progression
Rat Nest est volontairement très facile et réalisable dès la première tentative ; l’objectif est une première victoire en moins de deux minutes, puis l’amélioration progressive du personnage pour terminer Forgotten Caverns.

En V1.2.0, les donjons III et IV demandent des investissements supplémentaires en équipement, talents et potions. La guilde ne doit pas rendre inutile l’exploration personnelle dès son acquisition. Le temps de progression et les valeurs de récompenses restent à évaluer en playtest.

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
Statistique finale = valeur de base du personnage + bonus des équipements équipés + bonus permanents des talents + éventuels bonus temporaires applicables. Les bonus d’ATQ, DEF et PV sont additifs. L’intervalle d’attaque peut être réduit par Quick Strikes ; la vitesse globale de combat reste un multiplicateur de temps indépendant (§14.2.1).

Les valeurs de base historiques figurent au §12.1, les talents et formules V1.1 au §14.3, et les effets temporaires de potions prévus en V1.2.0 au §15.6. Une montée de niveau n’accorde pas directement de statistiques, seulement un point de talent.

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

Une simple bascule vers un autre onglet, sans fermeture ni rechargement, ne constitue pas un abandon : le **combat personnel** est mis en pause tant que la page est masquée, puis reprend en mémoire au retour, sans progression personnelle de combat pendant l’absence. Depuis V1.2.1, cette pause ne s’applique pas aux expéditions de guilde (voir §16.7). À partir de V1.3.3, la guilde bénéficie également du rattrapage hors ligne (§22). Exception V1.4.0 : une exploration personnelle automatisée explicitement activée peut progresser dans un onglet masqué, tant que le même document reste ouvert (§24). En mode manuel, la pause reste inchangée. Aucun rattrapage personnel après rechargement, fermeture ou import.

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
Un donjon possède une longueur fixe configurable de 1 à 10 salles. Rat Nest contient deux salles ; Forgotten Caverns en contient cinq. Les nouveaux donjons prévus en V1.2.0 possèdent six et sept salles. Un donjon d’une seule salle contient uniquement son boss.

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
Après une salle résolue, afficher le résultat, les PV actuels, la valeur du sac temporaire, les PO temporaires et la prochaine rencontre. Le joueur peut utiliser une potion compatible s’il en possède, entrer dans la salle suivante ou rentrer en ville avec ses gains. En V1.2.0, afficher également les buffs actifs et les potions de statistiques (§15.6).

La première salle démarre à l'entrée dans le donjon. Chaque salle suivante démarre seulement après confirmation du joueur.

### 6.5. Boss, retraite et défaite
Le boss apparaît uniquement dans la dernière salle. Sa table de loot est distincte et plus lucrative. Après sa victoire, l'expédition se termine automatiquement. La réussite personnelle du donjon est enregistrée de manière permanente ; les victoires ultérieures restent possibles.

La retraite volontaire est disponible après chaque salle résolue, mais pas pendant un combat. Une défaite provoque automatiquement le retour en ville ; l'XP déjà acquise reste conservée, le sac temporaire est perdu. La fermeture ou le rechargement de la page pendant une expédition active provoque l'abandon de cette expédition avec les mêmes conséquences.

### 6.6. Bilan d'expédition
Afficher le résultat (retraite, boss vaincu, défaite ou abandon), le nombre de salles résolues, le nombre de monstres vaincus, l'XP acquise, les PO et objets récupérés ou perdus, leur valeur de vente totale et la durée active de l'expédition. Les PV temporaires sont remis au maximum en ville.

### 6.7. Déblocage
Rat Nest est accessible dès le début. Forgotten Caverns se débloque après Rat Nest. En V1.2.0, Abandoned Mines se débloque après Forgotten Caverns, puis Sunken Crypt après Abandoned Mines. Les prérequis sont déclaratifs ; un donjon terminé reste rejouable. La progression personnelle déjà enregistrée est conservée. L’accès à Sunken Crypt ne dépend pas de la création de la guilde.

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
La V1.1 contient quatre armes et quatre armures, équipements initiaux compris ; la V1.2.0 en ajoutera quatre de chaque type. Les objets équipables ont des statistiques fixes et sont exclusivement obtenus auprès du marchand, à l’exception des équipements initiaux. Les équipements possédés sont uniques par ID et non empilables. Acheter un équipement déjà possédé est refusé. Le catalogue complet est visible dès le début ; les nouveaux paliers ne sont achetables qu’après validation de leur donjon prérequis (§15.5).

Règle validée : les récompenses de combat, y compris le boss, fournissent uniquement de l'or et des objets de butin destinés à la vente en V1. Les équipements trouvés directement dans les donjons pourront être ajoutés ultérieurement si souhaité.

### 7.4. Consommables
La V1.1 dispose de Health Potion. La V1.2.0 prévoit Greater Health Potion, Superior Health Potion, Attack Potion et Defense Potion. Les potions de soin restaurent un nombre fixe de PV sans dépasser le maximum ; elles ne sont pas utilisables à PV maximum. Les potions de statistiques confèrent un bonus temporaire jusqu’à la fin de l’expédition en cours. Les consommables sont utilisés entre les salles, jamais pendant un combat, et leur consommation est définitive même en cas d’échec. Stock illimité, aucun prix de revente. Voir §15.6 pour les effets et cumuls.

### 7.5. Butin et tables de loot
Chaque monstre et salle de trésor possède une configuration de récompenses. À partir de V1.2.0, les nouveaux donjons peuvent définir une table de trésor spécifique, avec la table historique comme valeur par défaut. Une entrée de loot indique une probabilité indépendante entre 0 et 100 % et une quantité fixe (ou une plage entière si un besoin apparaît). Une probabilité de 100 % assure une récompense.

Toutes les récompenses sont déterminées une seule fois lors de la résolution victorieuse de la salle. Les quantités des objets identiques s'additionnent dans le sac temporaire.

### 7.6. Raretés
Jusqu’à V1.2 incluse : pas de système de rareté ayant un effet gameplay, de bonus aléatoires d’équipement, d’enchantements, de durabilité ni de création d’objet. Le butin du boss se distingue simplement par un objet exclusif à sa table et sa valeur de vente plus élevée.

---

## 8. Économie

### 8.1. Monnaie et sources de revenus
Une seule monnaie : les pièces d’or (PO). Le joueur gagne de l’or directement lors des rencontres et indirectement en revendant son butin sécurisé. Il n’existe pas encore de revenu passif jusqu’à la V1.2.0 incluse ; la V1.2.1 introduira les revenus de guilde avec commission et collecte manuelle (§16).

### 8.2. Marchand
Un marchand unique en ville propose le catalogue des équipements et des potions. Le stock est illimité. Les prix de base et les prérequis de déblocage proviennent des configurations. À partir de V1.2.0, afficher le catalogue complet dès le début, y compris les objets non achetables, avec leur condition de déblocage.

### 8.3. Achat
L’interface montre le prix, les bonus et le prérequis avant achat. Une action d’achat n’est autorisée qu’en ville si le solde de PO sécurisé est suffisant, le prérequis de donjon est satisfait (si applicable), et l’équipement n’est pas déjà possédé. Les consommables restent empilables. Déduire le coût et ajouter l'objet dans une même action. Le joueur équipe ensuite l'objet depuis son inventaire ou l'écran du personnage.

### 8.4. Vente
Le joueur peut vendre les objets de butin de son inventaire sécurisé, individuellement, par quantité ou via une action « Sell All Loot » limitée aux objets de butin. La vente rapporte la somme des prix unitaires multipliés par les quantités, éventuellement majorée par Appraiser (+10 %, arrondi inférieur sur le total de la transaction, §14.3).

Les équipements achetés peuvent être revendus à 50 % de leur prix d'achat (arrondi à l'entier inférieur si nécessaire). La vente retire l'équipement de la liste des équipements possédés et crédite l'or dans une seule action. Le joueur peut racheter ultérieurement un équipement vendu.

Conventions V1 : seuls les équipements non équipés sont revendables, afin que le joueur conserve toujours une arme et une armure. Les équipements de départ, attribués gratuitement, n'ont pas de prix de rachat. Les consommables achetés ne sont pas revendables. « Sell All Loot » n'inclut jamais les équipements ou consommables. Le sac temporaire ne peut jamais être vendu.

### 8.5. Équilibrage économique
Les revenus augmentent lorsqu'un explorateur accède à des salles plus profondes. Les prix des améliorations progressent par paliers. La première amélioration utile doit être financièrement accessible après quelques expéditions courtes. Les prix, plafonds éventuels et gains seront équilibrés lors des sessions de jeu.

---

## 9. Progression du personnage

### 9.1. Expérience et niveaux
Jusqu’à V1.2.0 incluse, seuls les monstres vaincus accordent de l’expérience. L’XP personnelle est attribuée immédiatement, y compris lors d’une expédition qui échoue ensuite. En V1.2.1, la guilde attribuera aussi de l’XP au moment de la collecte manuelle des récompenses. Les niveaux sont déterminés par des seuils cumulés. Le joueur commence au niveau 1.

Formule provisoire : XP nécessaire pour passer du niveau N au niveau N+1 = 50 + 30 × (N - 1). Ainsi, les seuils cumulés pour atteindre les niveaux 2, 3 et 4 sont respectivement 50, 130 et 240 XP. Toute XP excédentaire est conservée ; plusieurs montées de niveau peuvent intervenir sur une seule récompense.

### 9.2. Points de talent
Chaque nouveau niveau accorde exactement 1 point de talent. Les points non dépensés restent disponibles. Les talents peuvent être acquis uniquement en ville, lorsque le joueur possède suffisamment de points et remplit tous les prérequis. Une acquisition déduit son coût et ajoute définitivement ses bonus.

Les talents sont uniques et non répétables. Il n’existe pas de réinitialisation de l’arbre. Le niveau et l’XP peuvent continuer à augmenter après l’acquisition des 58 talents ; les points supplémentaires sont conservés pour une extension future.

### 9.3. Arbre actuel
Quatre branches : Offense (14), Protection (14), Vitality (14) et Exploration (16), soit 58 talents. Chaque branche possède une racine et deux voies indépendantes reliées par des prérequis. Tous coûtent 1 point. La définition exacte est au §14.2 ; l’ancien arbre de six talents au §12.9 est conservé comme référence historique de migration.

Les bonus des quatre branches peuvent se cumuler. Aucun choix n’interdit une autre branche ; aucun gain de statistique ne provient directement du niveau. La V1.2 et la V1.3 conservent les 58 talents historiques. V1.4 en ajoute huit, progressivement selon les lots (§24.2), pour un total cible de 66.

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

Les sauvegardes appartiennent au navigateur et à l'origine web. Elles peuvent disparaître si les données du navigateur sont supprimées ; l'export chiffré permet de les conserver ou de les déplacer. Aucune sauvegarde de secours automatique ni aucun système antifraude serveur ne sont prévus. Jusqu'à V1.3.2 incluse, la guilde ne progresse que tant que le jeu est ouvert (§16). V1.3.3 ajoute une progression hors ligne plafonnée à 24 heures, exclusivement pour la guilde (§22). Le chiffrement reste inchangé et ne peut pas garantir une protection contre la manipulation de l'horloge.
## 11. Interface utilisateur

### 11.1. Direction artistique
Fantasy médiévale, interface sobre, lisible et orientée gestion RPG. Le design définitif et les illustrations finales ne doivent pas bloquer le gameplay. Utiliser des portraits/illustrations temporaires originaux ou autorisés, ou des placeholders. Pas de reproduction d'assets de jeux existants.

### 11.2. Structure et navigation
Nom Dungeonrise visible, Gold, XP et Settings dans la navbar globale. Depuis V1.2.2, Town est un hub central avec cinq grandes cartes cliquables (Exploration, Inventory, Merchant, Talents, Explorer's Guild). La liste des donjons est sur un écran Exploration indépendant. Les bilans d'expédition ne contiennent qu'une action de navigation, Return to Town (§18). Pendant une expédition, conserver uniquement les actions autorisées ; la ville et le marchand ne sont pas accessibles directement.

### 11.3. Écrans nécessaires

| Écran | Informations et actions |
|---|---|
| Town | Hub : Exploration, Inventory, Merchant, Talents, Explorer's Guild |
| Exploration | Liste dynamique des donjons, prérequis, Start Expedition, Back to Town |
| Personnage / inventaire | Statistiques finales, XP et niveau, équipements portés/possédés, objets et quantités, équiper un objet |
| Donjon / combat | Nom du donjon, index de salle, deux combattants, barres de PV et d'attaque, dégâts, statistiques, journal |
| Résultat de salle | Récompenses, PV, sac temporaire, prochaine rencontre, soin consommable, continuer ou partir |
| Bilan d'expédition | Résultat, salles, monstres, gains conservés/perdus, XP, valeur, durée ; retour ville |
| Marchand | Catalogue, prix, comparaison de statistiques, achat, revente des équipements non équipés, vente globale du butin sécurisé ; prérequis visibles sur les articles verrouillés en V1.2.0 |
| Talents | Points disponibles, branches, nœuds acquis/déblocables, prix, bonus et prérequis, acquisition |
| Paramètres | Export, import, réinitialisation confirmée de sauvegarde |
| Guilde (V1.2.1+) | Création, recrutement, affectation, temps restant, récompenses cumulées, commission, collecte et rappel ; à partir de V1.3 : modale de recrutement, renvoi, renommage, niveaux, Upgrades et bilan hors ligne selon les lots |

L'interface de combat doit présenter les deux entités en même temps sur ordinateur, rapprocher chaque jauge de son portrait et différencier clairement les PV de la jauge d'attaque. La progression du combat doit rester observable même sans lire le journal. Sur ordinateur, les deux cartes côte à côte ont la même hauteur dynamique, leur contenu est aligné en haut et leurs portraits, titres, jauges et statistiques sont alignés. Une carte plus courte conserve du vide en bas. L’icône d’épées centrale reste centrée ; sur mobile, les cartes empilées conservent leur hauteur naturelle.

### 11.4. Ergonomie
Afficher uniquement les actions disponibles ou les désactiver avec une explication utile. Les décisions importantes (retrait, défaite, boss, achat, talents) ont un retour visuel clair. Montrer les valeurs réelles des gains et leur statut temporaire ou sécurisé. Les actions normales sont courtes et ne nécessitent pas de dialogue inutile.

### 11.5. Responsive et langue
Priorité à une interface desktop, lisible sur une fenêtre d'ordinateur classique. Éviter les débordements sur les formats plus étroits ; une adaptation mobile détaillée est hors périmètre. Règle validée : interface, libellés, noms des objets et monstres, messages de combat et paramètres intégralement en anglais. La monnaie est affichée comme « Gold » (PO dans ce document). Pas de système multilingue en V1. Le GDD reste en français.

---

## 12. Contenu initial de la V1 — référence historique

> Historique de la V1.0 : les valeurs inchangées de Forgotten Caverns, du personnage, des objets et de l’économie restent utiles. Pour toutes les règles incompatibles (premier donjon, ancien arbre de six talents, exemples de progression), se référer au §14 (V1.1 implémentée). Les ajouts V1.2.0 sont spécifiés au §15 et la guilde au §16. Ne pas réintroduire l’ancien arbre ni verrouiller Rat Nest.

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

La première guilde est implémentée et validée (§16). La V1.3 définit le recrutement aléatoire, la montée de niveau des employés, les améliorations de guilde et les gains hors connexion (§19 à §22). Les équipements légendaires et l’automatisation des expéditions personnelles restent des évolutions ultérieures.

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

Cette section décrit la V1.1 implémentée et validée. Elle complète et remplace les règles V1 incompatibles des sections précédentes. Les chapitres 15 et 16 décrivent les ajouts futurs ; ne pas modifier la configuration V1.1 sauf là où ces spécifications l’exigent.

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

Le chiffrement, la clé de stockage et l'enveloppe existante sont conservés. Dans la V1.1 validée, le schéma courant est v4. Les sauvegardes v1 et v2 sont validées puis migrées en remboursant une seule fois les talents legacy; les sauvegardes v3 conservent leurs talents V1.1 et reçoivent x1 comme vitesse initiale. Les sauvegardes v4 valident la vitesse parmi x1, x1.5 et x2. Une vitesse invalide ou non débloquée revient à x1. XP, niveau, or, inventaire et quantités, équipements, consommables, donjons terminés et autres données permanentes sont conservés. Les états de combat et passifs temporaires ne sont jamais persistés.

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

---

## 15. V1.2.0 — Content Expansion (historique, implémentée et validée)

### 15.1. Objectifs et périmètre

Le deuxième playtest de la V1.1 est concluant. La priorité est de prolonger la boucle personnelle avant d'introduire la guilde.

**Décisions validées :**

- Ajouter Abandoned Mines et Sunken Crypt, avec huit nouveaux monstres, huit nouveaux équipements et huit nouveaux objets de loot.
- Ajouter Greater Health Potion, Superior Health Potion, Attack Potion et Defense Potion.
- Débloquer l'achat des nouveaux objets après validation du donjon précédent, tout en affichant le catalogue complet dès le début. Les objets déjà disponibles en V1.1 ne sont pas reverrouillés.
- Prévoir l'accès à la guilde après la première victoire personnelle dans Abandoned Mines ; la guilde coûtera 500 PO mais son achat et son fonctionnement seront développés uniquement en V1.2.1 (§16).
- Conserver les 58 talents et les réglages actuels de Rat Nest et Forgotten Caverns, leurs monstres, leurs récompenses et les objets existants.
- Réutiliser les quatre passifs existants. Ne pas ajouter de nouvelles catégories d'équipement, de passifs complexes ni de système de rareté ou de statistiques aléatoires.

Les statistiques, coûts détaillés et probabilités retenus ci-dessous constituent l'équilibrage initial à vérifier par playtest. Le nom, le coût et les conditions de création de la guilde sont des décisions validées ; les valeurs détaillées de son fonctionnement sont traitées dans le lot suivant. 

### 15.2. Progression des donjons

| Rang | ID | Nom | Difficulté | Salles | Condition d'accès |
|---:|---|---|---|---:|---|
| 1 | `rat-nest` | Rat Nest | Beginner | 2 | Disponible au début |
| 2 | `forgotten-caverns` | Forgotten Caverns | Intermediate | 5 | Terminer Rat Nest |
| 3 | `abandoned-mines` | Abandoned Mines | Advanced | 6 | Terminer Forgotten Caverns |
| 4 | `sunken-crypt` | Sunken Crypt | Expert | 7 | Terminer Abandoned Mines |

Description Abandoned Mines : *Once a prosperous mining complex, its depths are now inhabited by twisted creatures and ancient stone guardians.*

Description Sunken Crypt : *Beneath the ruins of an ancient sanctuary, restless spirits and cursed warriors protect a forgotten burial chamber.*

Les quatre donjons sont visibles depuis la ville dès le début. Un donjon inaccessible affiche son état Locked et le prérequis, un donjon accessible affiche Unlocked, un donjon terminé affiche Completed et reste rejouable. Les définitions existantes doivent être étendues, pas remplacées par une logique spécifique à chaque donjon. Les victoires personnelles déjà sauvegardées ne sont jamais annulées.

**Point important :** Sunken Crypt et les nouveaux paliers du marchand sont accessibles dès la validation d'Abandoned Mines, même sans acheter la guilde. Le joueur choisira librement d'investir son or dans son équipement ou dans ses futurs employés.

#### Abandoned Mines — rencontres

| Salle | Rencontres possibles | Total |
|---:|---|---:|
| 1 | Cave Spider : 100 % | 100 % |
| 2 | Cave Spider : 65 % ; Miner Revenant : 20 % ; Treasure : 15 % | 100 % |
| 3 | Miner Revenant : 70 % ; Stone Guardian : 15 % ; Treasure : 15 % | 100 % |
| 4 | Stone Guardian : 65 % ; Miner Revenant : 20 % ; Treasure : 15 % | 100 % |
| 5 | Stone Guardian : 80 % ; Miner Revenant : 10 % ; Treasure : 10 % | 100 % |
| 6 | Deepstone Golem (Boss) : 100 % | 100 % |

#### Sunken Crypt — rencontres

| Salle | Rencontres possibles | Total |
|---:|---|---:|
| 1 | Bone Knight : 100 % | 100 % |
| 2 | Bone Knight : 60 % ; Wraith : 25 % ; Treasure : 15 % | 100 % |
| 3 | Wraith : 70 % ; Bone Knight : 15 % ; Treasure : 15 % | 100 % |
| 4 | Crypt Sentinel : 70 % ; Wraith : 15 % ; Treasure : 15 % | 100 % |
| 5 | Crypt Sentinel : 45 % ; Wraith : 40 % ; Treasure : 15 % | 100 % |
| 6 | Crypt Sentinel : 80 % ; Wraith : 10 % ; Treasure : 10 % | 100 % |
| 7 | Crypt Warden (Boss) : 100 % | 100 % |

Utiliser les règles actuelles de tirage pondéré des rencontres (valeurs 0–1 dans les configurations), génération au lancement, révélation progressive, conservation des PV, choix de poursuivre ou de se retirer et résolution finale du boss. Aucun nouveau type de salle.

### 15.3. Monstres et capacités passives

| ID | Monstre | PV max | ATQ | DEF | Intervalle (ms) | XP | Gold | Passif | Boss |
|---|---|---:|---:|---:|---:|---:|---:|---|---|
| `cave-spider` | Cave Spider | 65 | 12 | 3 | 2 000 | 55 | 30 | Frenzy | Non |
| `miner-revenant` | Miner Revenant | 90 | 15 | 5 | 2 500 | 75 | 45 | Bone Armor | Non |
| `stone-guardian` | Stone Guardian | 125 | 19 | 8 | 3 200 | 105 | 65 | Heavy Strike | Non |
| `deepstone-golem` | Deepstone Golem | 220 | 24 | 10 | 3 200 | 250 | 160 | Enrage | Oui |
| `bone-knight` | Bone Knight | 150 | 24 | 11 | 2 500 | 120 | 75 | Bone Armor | Non |
| `wraith` | Wraith | 125 | 26 | 8 | 1 800 | 145 | 90 | Frenzy | Non |
| `crypt-sentinel` | Crypt Sentinel | 210 | 32 | 15 | 3 200 | 190 | 120 | Heavy Strike | Non |
| `crypt-warden` | Crypt Warden | 380 | 40 | 19 | 3 000 | 450 | 300 | Enrage | Oui |

Réutiliser les IDs existants `frenzy`, `bone-armor`, `heavy-strike` et `enrage` exactement tels que définis au §5.9 et au §14.6. Aucun changement de leur seuil, de leurs dégâts ou de leur multiplicateur. Le nom du monstre réel doit figurer dans le Combat Log et non le nom du monstre pour lequel le passif avait été initialement conçu. Enrage ajoute +3 ATQ au boss concerné, et non un pourcentage. Les récompenses d'XP et Gold du tableau sont les valeurs de base, avant les talents.

Icônes Lucide proposées : Bug (Cave Spider), Skull (Miner Revenant), Shield (Stone Guardian), Mountain (Deepstone Golem), Shield (Bone Knight), Ghost (Wraith), Swords (Crypt Sentinel), Crown (Crypt Warden). Associer les couleurs et les icônes au monstre réel dans le système de présentation centralisé. Les capacités sont affichées en combat et dans Next Encounter selon les règles actuelles.

### 15.4. Loot et trésors

#### Nouveaux objets

| ID | Objet | Prix de revente unitaire (PO) | Source |
|---|---|---:|---|
| `spider-silk` | Spider Silk | 12 | Cave Spider |
| `rusted-pickaxe-head` | Rusted Pickaxe Head | 35 | Miner Revenant |
| `guardian-core` | Guardian Core | 60 | Stone Guardian, bonus Deepstone Golem |
| `deepstone-heart` | Deepstone Heart | 220 | Deepstone Golem, exclusif au boss |
| `tarnished-emblem` | Tarnished Emblem | 30 | Bone Knight |
| `ectoplasm` | Ectoplasm | 75 | Wraith, bonus Crypt Sentinel et trésor |
| `engraved-rune` | Engraved Rune | 110 | Crypt Sentinel, bonus Crypt Warden et trésor |
| `wardens-crown` | Warden's Crown | 450 | Crypt Warden, exclusif au boss |

Tous sont des objets de catégorie loot empilables et revendables au marchand ; ce ne sont pas des équipements. Ne pas introduire de système de rareté ayant un effet gameplay.

#### Tables de loot des monstres

| Monstre | Loot garanti | Loot bonus (jets indépendants) |
|---|---|---|
| Cave Spider | 2 Spider Silk | 20 % : 1 Crystal Shard |
| Miner Revenant | 1 Rusted Pickaxe Head | 25 % : 2 Metal Scrap |
| Stone Guardian | 1 Guardian Core | 30 % : 1 Crystal Shard |
| Deepstone Golem | 1 Deepstone Heart | 50 % : 1 Guardian Core |
| Bone Knight | 2 Tarnished Emblem | 25 % : 1 Guardian Core |
| Wraith | 1 Ectoplasm | 25 % : 1 Crystal Shard |
| Crypt Sentinel | 1 Engraved Rune | 30 % : 1 Ectoplasm |
| Crypt Warden | 1 Warden's Crown | 50 % : 1 Engraved Rune |

Scavenger augmente de 10 points de pourcentage les seuls jets bonus, plafond 100 %. Prosperity, Wisdom et Gold Hunter s'appliquent comme auparavant aux monstres et boss. Appraiser s'applique à la revente des objets de loot, indépendamment de leur donjon d'origine.

#### Tables de trésor par donjon

| Donjon | Gold garanti | Loot garanti | Loot bonus | XP |
|---|---:|---|---|---:|
| Rat Nest | — | — | — | — |
| Forgotten Caverns | 12 | 1 Ancient Coin | 30 % : 1 Crystal Shard | 0 |
| Abandoned Mines | 30 | 2 Ancient Coin | 30 % : 1 Crystal Shard | 0 |
| Sunken Crypt | 60 | 1 Engraved Rune | 30 % : 1 Ectoplasm | 0 |

Rat Nest ne contient aucune salle de trésor. Forgotten Caverns conserve la table historique. Pour les deux nouveaux donjons, définir les récompenses de trésor dans la configuration du donjon, ou via une référence à une table déclarative, avec la table historique comme valeur par défaut lorsque la table est absente. Ne pas modifier le modèle de résolution des salles.

Treasure Hunter donne 1 Ancient Coin supplémentaire dans chaque salle de trésor ; Resting Place rend jusqu'à 5 PV ; Scavenger augmente les chances des loots bonus. Prosperity, Wisdom et Gold Hunter ne modifient pas les récompenses directes des salles de trésor. Les récompenses d'une salle ne peuvent être attribuées qu'une fois.

Le dépôt V1.1 contient des définitions de loot et de tables réparties entre `src/data/equipment.ts`, `src/data/loot.ts` et `src/data/monsters.ts`. Avant édition, vérifier quelles définitions sont effectivement utilisées par les systèmes de génération, de prix, de validation de sauvegarde et d'affichage. Conserver une source de vérité pour chaque propriété ou dériver les différentes représentations d'une définition commune. Ne pas introduire d'IDs incohérents ni supprimer une exportation consommée par un module existant.

### 15.5. Équipements et catalogue progressif

Conserver uniquement les emplacements weapon et armor et les règles de la V1.1. Aucun équipement n'est looté. Le joueur achète, puis équipe explicitement l'objet depuis l'inventaire. Si le joueur possède déjà l'équipement, l'achat est refusé. Les nouveaux objets sont visibles dans le catalogue dès le départ mais leur action Buy est verrouillée jusqu'au prérequis personnel de donjon. Le contrôle doit être appliqué dans la transaction métier, pas seulement dans l'interface.

| ID | Arme | ATQ | Achat (PO) | Revente (PO) | Prérequis |
|---|---|---:|---:|---:|---|
| `tempered-sword` | Tempered Sword | 26 | 480 | 240 | Forgotten Caverns |
| `runed-sword` | Runed Sword | 34 | 950 | 475 | Forgotten Caverns |
| `knights-blade` | Knight's Blade | 44 | 1 800 | 900 | Abandoned Mines |
| `obsidian-sword` | Obsidian Sword | 56 | 3 400 | 1 700 | Abandoned Mines |

| ID | Armure | DEF | Achat (PO) | Revente (PO) | Prérequis |
|---|---|---:|---:|---:|---|
| `tempered-plate` | Tempered Plate | 12 | 560 | 280 | Forgotten Caverns |
| `runed-plate` | Runed Plate | 17 | 1 150 | 575 | Forgotten Caverns |
| `knights-plate` | Knight's Plate | 23 | 2 100 | 1 050 | Abandoned Mines |
| `obsidian-plate` | Obsidian Plate | 30 | 3 900 | 1 950 | Abandoned Mines |

Les huit équipements existants sont inchangés, y compris leurs prix et leur disponibilité. Au total : huit armes et huit armures, objets de départ compris. La revente des équipements achetés et non équipés reste égale à la moitié du prix de base (arrondi inférieur). Les équipements initiaux ne sont pas revendables. Aucun bonus Appraiser sur la revente d'équipement.

Un objet verrouillé affiche ses statistiques, son prix et une indication telle que « Complete Forgotten Caverns to unlock ». L'état Locked est distinct de Not Enough Gold, Owned et Equipped. Après validation du prérequis, la fiche se déverrouille immédiatement ; le joueur n'a pas besoin de recharger la page. Les anciens équipements déjà possédés ou portés restent valides. Le catalogue et l'inventaire doivent permettre de consulter les nouveaux articles sans dégrader les filtres actuels.

### 15.6. Consommables de soin et buffs d'expédition

| ID | Nom | Effet de base | Prix d'achat de base (PO) | Prérequis |
|---|---|---|---:|---|
| `health-potion` | Health Potion | Restaure jusqu'à 20 PV | 25 | Aucun (existant) |
| `greater-health-potion` | Greater Health Potion | Restaure jusqu'à 40 PV | 45 | Forgotten Caverns |
| `superior-health-potion` | Superior Health Potion | Restaure jusqu'à 70 PV | 75 | Abandoned Mines |
| `attack-potion` | Attack Potion | +4 ATQ jusqu'à la fin de l'expédition | 70 | Forgotten Caverns |
| `defense-potion` | Defense Potion | +3 DEF jusqu'à la fin de l'expédition | 80 | Forgotten Caverns |

**Conventions proposées pour le premier équilibrage des deux nouvelles potions de statistiques :** bonus fixes +4 ATQ et +3 DEF, prix 70 et 80 PO, déblocage après Forgotten Caverns. Ces valeurs n'ont pas fait l'objet d'une décision chiffrée explicite et pourront être modifiées lors du playtest.

#### Acquisition et utilisation

- Tous les consommables sont affichés au marchand dès le départ, avec leur condition de déblocage le cas échéant. Achat uniquement en ville, stock et empilement illimités, aucun prix de revente.
- Maintenir les règles existantes : utilisation uniquement entre les salles d'une expédition personnelle active, avant de lancer le prochain combat. Ne pas ajouter un écran de préparation ni une consommation avant la première salle dans ce lot. Jamais de consommation pendant un combat, après la fin de l'expédition ou lorsque le joueur est à 0 PV.
- Les soins sont refusés à PV maximum et plafonnés à la quantité de PV manquante. Les potions de statistiques sont utilisables même à PV maximum.
- La consommation vérifie l'ID, la catégorie, le stock et l'état de l'expédition. Elle retire une unité de l'inventaire sécurisé dans la même action que l'application de l'effet, puis utilise la sauvegarde existante. Une utilisation refusée ne consomme rien.
- Potion Mastery ajoute 5 PV à la quantité de soin de chacune des trois potions de soin, mais ne renforce pas Attack Potion ou Defense Potion.
- Herbalist applique 20 % de réduction (arrondi inférieur) au prix d'achat de **toutes les potions**, y compris les deux potions de statistiques. Les prix affichés, vérifiés et débités utilisent la même formule. Exemples : 25 → 20, 45 → 36, 75 → 60, 70 → 56, 80 → 64 PO.

#### Portée, durée et non-cumul des buffs

- Attack Potion ajoute un bonus de +4 ATQ immédiatement après utilisation et pour toutes les salles restantes de l'expédition, y compris le boss.
- Defense Potion ajoute un bonus de +3 DEF sur la même durée.
- Les buffs ne se cumulent pas avec une seconde potion du même type. Une tentative de réutilisation d'Attack Potion alors qu'Attack Boost est actif, ou de Defense Potion alors que Defense Boost est actif, est refusée sans consommation. Les deux buffs différents peuvent être actifs simultanément.
- Les bonus se cumulent normalement avec équipement et talents. Ils n'affectent ni les statistiques des monstres, ni l'intervalle d'attaque, ni la vitesse globale de combat, ni les récompenses.
- La durée est liée à l'identifiant de l'expédition et non à une horloge : continuer dans la salle suivante, passer par un trésor, mettre l'onglet en pause ou changer la vitesse de combat ne retire pas le buff.
- La victoire contre le boss, la retraite volontaire, la défaite et l'abandon (y compris rechargement) suppriment tous les buffs. Aucune restitution des potions consommées.
- Les bonus permanents du joueur en ville ne sont jamais modifiés ; une nouvelle expédition démarre sans buff.
- Aucun soin rétroactif, aucune prévention de mort à 0 PV.

#### Formules révisées pour les statistiques effectives

Les formules §14.3 restent valides en l'absence de buff ; pendant une expédition :

```text
ATQ effective hors bonus de rencontre = ATQ de base + bonus arme + Strength
                                      + bonus Attack Potion actif
ATQ effective contre boss = ATQ effective hors bonus de rencontre
                          + Boss Hunter si acquis
DEF effective = DEF de base + bonus armure + Defense talents
                + bonus Defense Potion actif
Soins potion = min(PV manquants, soin de base + 5 si Potion Mastery)
```

Utiliser le système de statistiques centralisé, avec un état de buffs propre à l'expédition. Ne pas modifier en place les définitions statiques ou les attributs permanents du joueur. Conserver l'ensemble des réductions et bonus de première attaque (Opening Strike, Brace, Boss Ward, Veteran Guard, Bone Armor) et le minimum final de 1 dégât.

Les statistiques affichées dans la carte de combat doivent correspondre à celles consommées par le moteur. Afficher des indicateurs de buff explicites, par exemple « Attack Boost +4 ATK — Until expedition ends » et « Defense Boost +3 DEF — Until expedition ends », avec icône et état actif. Afficher aussi les effets actifs entre les salles et les raisons de désactivation des boutons Use (Full Health, Already Active, Not Owned). Afficher la restauration réelle des PV si le soin est partiellement plafonné.

### 15.7. Équilibrage et objectifs de progression

Cible : avec le haut de gamme actuel et les premiers talents, un joueur peut entrer dans Abandoned Mines et commencer à sécuriser les gains, mais le boss nécessite de meilleures statistiques, une stratégie d'utilisation de potions et/ou davantage de talents. Le palier Tempered améliore la capacité à atteindre les salles intermédiaires ; Runed facilite la victoire. Sunken Crypt reprend ce principe avec Knight puis Obsidian.

Valeurs attendues par expédition complète réussie, calculées sur les probabilités des salles et des loots de base (sans bonus de talents, ni coût des consommables, ni prime de première victoire) :

| Donjon | Gold direct + valeur moyenne du loot (PO) | XP moyenne |
|---|---:|---:|
| Rat Nest | 28 | 22 |
| Forgotten Caverns | ≈ 282 | ≈ 190 |
| Abandoned Mines | ≈ 847 | ≈ 599 |
| Sunken Crypt | ≈ 1 967 | ≈ 1 263 |

Ce ne sont pas des garanties de gain : les récompenses et les rencontres sont variables, et seul le retour victorieux ou volontaire sécurise les gains temporaires. Le montant est brut avant potions, équipements, achats et futurs salaires de guilde. Les XP moyennes sont calculées uniquement sur les monstres vaincus. Le coût de 500 PO de la future guilde est donc significatif, mais atteignable sans longue session de farm après le troisième donjon.

Repères non contraignants : les nouveaux donjons doivent rester réalisables avec une progression raisonnable, y compris un joueur orienté défense ou vitalité. Les prix, gains, statistiques, probabilités et durée de progression seront ajustés après un véritable playtest. Ne pas modifier les monstres V1.1 pour compenser les ajouts sans décision d'équilibrage distincte.

### 15.8. Architecture et persistance

Fichiers de données actuellement identifiés dans le dépôt : `src/data/dungeons.ts`, `src/data/monsters.ts`, `src/data/monsterAbilities.ts`, `src/data/equipment.ts`, `src/data/loot.ts`. Inspecter les modèles et les systèmes réels avant modification. Les IDs de tout le contenu existant sont stables. Étendre déclarativement les données et le modèle des prérequis d'achat, les tables de trésor et les effets de consommables. Les nouveaux monstres réutilisent les passifs et le moteur de combat existants ; aucune simulation parallèle n'est nécessaire dans ce lot.

Préserver le chiffrement, la clé de stockage, la file d'écritures asynchrones, la version de schéma existante et les migrations V1.1. Ne faire évoluer le schéma que si les nouveaux champs le nécessitent ; ne pas créer un numéro de version arbitraire sans examiner le schéma réel.

- Les anciens inventaires, achats, équipements, talents, XP, PO, donjons terminés et paramètres sont compatibles.
- Les nouvelles définitions sont reconnues par la validation et les nouveaux objets achetés ou gagnés sont persistés avec leurs IDs et quantités.
- Les déblocages du catalogue sont dérivés de la progression personnelle enregistrée et ne nécessitent aucune attribution répétée de récompense.
- Les stocks de consommables sont sauvegardés immédiatement après consommation. Les buffs actifs sont temporaires et ne sont **jamais** restaurés lors d'un chargement qui abandonne l'expédition. Une éventuelle extension du marqueur d'expédition ne doit pas permettre de reprendre le combat ni de restituer les consommables consommés.
- Ne pas attribuer automatiquement un nouveau donjon terminé ni la guilde aux sauvegardes V1.1 existantes.
- Une éventuelle migration doit conserver toute la progression permanente et ne jamais réinitialiser l'arbre de talents de V1.1.

Ne pas implémenter les modèles de guilde actifs, achat de guilde, salariés, récompenses passives ou progression hors connexion dans V1.2.0. Ils sont spécifiés au chapitre 16 pour la prochaine tâche, après validation du contenu.

### 15.9. Interface et critères de validation du lot

Conserver le thème actuel Fantasy RPG sombre, les icônes Lucide React et les fonds colorés sans illustrations externes. Le code et l'interface restent en anglais, ce document en français. Préserver la largeur responsive et l'alignement vertical dynamique des cartes de combat validé en V1.1.

**Vérifications manuelles :**

- [ ] Nouvelle partie : Rat Nest est accessible, les trois autres donjons affichent leurs prérequis.
- [ ] Les deux donjons existants conservent leurs rencontres, leurs prix, leurs récompenses et leur comportement.
- [ ] Les donjons III et IV possèdent six et sept salles et le boss est toujours dans la dernière.
- [ ] Les huit nouveaux monstres ont exactement leurs stats, récompenses, passifs, noms et icônes.
- [ ] Les nouveaux loots sont correctement attribués, empilés, valorisés et revendables ; une récompense n'est jamais attribuée deux fois.
- [ ] Les nouvelles tables de trésor et les talents compatibles sont correctement appliqués.
- [ ] Le catalogue affiche dès le départ tous les nouveaux articles ; les objets verrouillés ne peuvent être achetés ni via l'interface ni via les actions métier.
- [ ] Les nouvelles armes et armures peuvent être achetées après validation du prérequis, équipées et revendues à 50 % du prix de base.
- [ ] L'équipement porté et les talents sont utilisés par le moteur de combat ; les statistiques affichées correspondent à celles réellement appliquées.
- [ ] Greater et Superior Health Potion soignent la bonne quantité, plafonnée aux PV manquants.
- [ ] Herbalist et Potion Mastery s'appliquent aux consommables conformément au §15.6.
- [ ] Attack Potion et Defense Potion sont utilisables entre les salles, se cumulent l'une avec l'autre mais pas avec elles-mêmes, et modifient bien les statistiques effectives.
- [ ] Les buffs persistent entre les salles, y compris les trésors, et sont retirés après chaque forme de fin d'expédition ; les potions consommées restent perdues.
- [ ] Les sauvegardes V1.1 restent compatibles ; les nouveaux objets, consommables et donjons terminés se restaurent correctement.
- [ ] Un rechargement pendant une expédition n'accorde pas les buffs, ne restaure pas le combat et ne recrédite pas les potions utilisées.
- [ ] Les animations, la vitesse ×1/×1,5/×2 et l'ensemble des talents continuent de fonctionner.
- [ ] La victoire dans Abandoned Mines déverrouille Sunken Crypt et les articles concernés ; la guilde n'est pas encore implémentée.
- [ ] `npm.cmd run build` termine sans erreur. Pas de tests automatisés demandés.

Le résultat du playtest doit être validé avant de commencer la V1.2.1.

---

## 16. V1.2.1 — Explorer's Guild (historique, implémentée et validée)

### 16.1. Objectif et décisions validées

Le joueur passe d'explorateur indépendant à fondateur d'une guilde. Les employés créent une seconde boucle de progression, en complément des expéditions personnelles. À terme seulement, le rendement cumulé de la guilde dépassera celui des expéditions personnelles et le joueur se consacrera aux nouveaux donjons et aux boss prestigieux.

| Règle | Décision validée |
|---|---|
| Condition de création | Terminer personnellement le troisième donjon, Abandoned Mines |
| Prix de création | 500 PO, paiement unique |
| Recrutement | Coût unique croissant pour chaque nouvel explorateur |
| Nombre initial d'explorateurs disponibles | 6, avec 2 profils déverrouillés par chacun des trois premiers donjons |
| Salaire | 10 % de la valeur totale rapportée, Gold direct + valeur de revente de base du loot |
| Récompenses | Aléatoires selon le donjon affecté |
| Collecte | Manuelle, via Claim Rewards |
| Accès aux missions | Uniquement les donjons personnellement terminés, dans les limites du profil de l'explorateur |
| Activité | Même en arrière-plan tant que le jeu est ouvert |
| Progression hors connexion | Aucune dans cette version |
| Talents personnels | Aucun bonus direct sur les explorateurs ou leurs missions ; progression indépendante |
| Force des explorateurs | Profils progressivement plus puissants à mesure que le joueur termine des donjons |

Le détail ci-dessous constitue la spécification historique de la guilde, validée fonctionnellement par le joueur. Conserver les tables et durées existantes. Le §19 remplace le recrutement fixe, le §20 enrichit les statistiques, le §21 ajoute des bonus collectifs et le §22 ajoute le hors ligne ; uniquement à partir de leurs lots respectifs.

### 16.2. Création et déblocage

La ville affichera un accès Explorer's Guild. Avant la victoire personnelle dans Abandoned Mines, afficher Locked et « Complete Abandoned Mines to unlock ». Après la victoire, afficher le coût unique de 500 Gold et l'action Found Guild ; vérifier la progression personnelle et le solde d'or sécurisé, en ville.

Lorsque le joueur confirme l'achat, déduire 500 PO et enregistrer `guildFounded` dans une même transaction. Sauvegarder immédiatement ; refuser tout second achat. L'achat ne recrute aucun explorateur gratuitement et ne bloque pas la progression personnelle. La guilde reste accessible jusqu'à une réinitialisation de partie.

Les prérequis de profils sont évalués à partir des victoires personnelles, même avant l'achat de la guilde : à la création, les six profils des trois premiers donjons seront normalement tous autorisés au recrutement, mais pas nécessairement financièrement abordables. Le joueur peut les recruter progressivement.

### 16.3. Recrutement et profils

Six explorateurs prédéfinis, chacun unique par ID. Ce sont des employés à profil fixe, non équipables et sans arbre de talents ni montée de niveau individuelle dans cette première version. Le rang et les statistiques de mission sont indépendants du joueur. Aucun licenciement/revente ni coût fixe de maintenance pour l'instant.

Proposition de calibrage des profils (nom provisoire, prérequis confirmé ; coûts et paramètres à confirmer) :

| ID | Nom | Rang | Donjon prérequis personnel | Coût (PO) | Exploration Power (rang max du donjon) | Speed (multiplicateur) |
|---|---|---|---|---:|---:|---:|
| `explorer-1` | Explorer I | Recruit | Rat Nest | 100 | 1 | 1,00 |
| `explorer-2` | Explorer II | Recruit | Rat Nest | 175 | 1 | 1,10 |
| `explorer-3` | Explorer III | Trained | Forgotten Caverns | 300 | 2 | 1,15 |
| `explorer-4` | Explorer IV | Trained | Forgotten Caverns | 450 | 2 | 1,20 |
| `explorer-5` | Explorer V | Veteran | Abandoned Mines | 700 | 3 | 1,25 |
| `explorer-6` | Explorer VI | Veteran | Abandoned Mines | 1 000 | 4 | 1,30 |

Le choix de six explorateurs applique exactement la règle 2 + 2 + 2. Le dernier profil, plus expérimenté, pourra explorer Sunken Crypt seulement lorsque le joueur l'aura terminé personnellement. De nouveaux profils pourront être ajoutés lors des extensions de contenu, mais le plafond de la V1.2.1 est de six.

L'Exploration Power est une statistique abstraite d'éligibilité, pas une statistique de combat. Un multiplicateur Speed plus élevé réduit la durée des missions. Afficher les caractéristiques avant recrutement. Un profil de rang supérieur peut également explorer les donjons de rang inférieur s'ils sont terminés. La guilde ne peut pas découvrir ou valider un donjon à la place du joueur.

Coût total indicatif des six recrutements : 2 725 PO, soit 3 225 PO avec la création de guilde, hors autres achats. Ces valeurs sont provisoires.

### 16.4. Affectation et missions automatiques

La guilde possède un système de missions séparé du moteur de combat personnel : aucune génération ni simulation de combat individuel par employé, aucun HP temporaire, aucune utilisation d'équipements ou de potions personnels, aucune défaite aléatoire dans cette première version. Le risque du joueur est l'investissement économique et le choix d'affectation.

- Chaque employé recruté peut être Idle ou Exploring. Un seul donjon affecté à la fois, plusieurs explorateurs peuvent être affectés au même donjon.
- L'affectation vérifie que la guilde est fondée, l'employé recruté, le donjon personnellement terminé et son rang compatible avec l'Exploration Power.
- Une mission a une durée réelle déterminée par le donjon et le profil. Le multiplicateur de vitesse du joueur (Swift Expeditions) n'a aucun effet.
- Chaque mission terminée génère automatiquement un nouvel ensemble de récompenses aléatoires et se relance sur le même donjon jusqu'à rappel ou réaffectation.
- Convention proposée : le rappel arrête la mission inachevée sans récompense partielle ; les récompenses déjà accumulées restent disponibles. Une réaffectation arrête la mission inachevée et redémarre la nouvelle mission à zéro. L'interface précise la conséquence avant validation si nécessaire.
- Les employés travaillent en parallèle de l'expédition personnelle. Ils n'occupent pas le combat, le sac temporaire ou les PV du joueur.

Durées de référence proposées et configurables :

| Donjon | Durée de base (min) |
|---|---:|
| Rat Nest | 2 |
| Forgotten Caverns | 5 |
| Abandoned Mines | 8 |
| Sunken Crypt | 12 |

Durée effective en millisecondes = durée de base en millisecondes / Speed de l'explorateur (arrondie à un entier strictement positif). Le nombre de missions terminées dépend du temps écoulé réel, jamais du nombre de ticks. Le joueur doit avoir personnellement terminé le donjon, même s'il est accessible et que l'employé a une puissance suffisante.

### 16.5. Récompenses aléatoires et commission

Chaque donjon dispose d'une table dédiée aux missions de guilde, distincte de la table des rencontres personnelles. À la fin de chaque mission, tirer une seule fois les quantités de PO, XP, objets garantis et objets bonus. Les plages entières sont inclusives ; les jets bonus sont indépendants. La commission doit être calculée sur la valeur brute complète de chaque mission, jamais uniquement sur le loot et jamais sur l'XP.

Proposition initiale de tables, à confirmer après le playtest V1.2.0 :

| Donjon | Gold direct (min–max) | XP (min–max) | Loot garanti | Loot bonus |
|---|---:|---:|---|---|
| Rat Nest | 4–8 | 4–6 | 1–2 Giant Rat Tooth | 20 % : 1 Metal Scrap |
| Forgotten Caverns | 16–24 | 12–18 | 1–2 Goblin Ear, 1 Skeleton Bone | 15 % : 1 Hobgoblin Badge |
| Abandoned Mines | 35–55 | 25–40 | 1–2 Spider Silk, 1 Rusted Pickaxe Head | 30 % : 1 Guardian Core |
| Sunken Crypt | 75–110 | 55–80 | 1–2 Tarnished Emblem, 1 Ectoplasm | 20 % : 1 Engraved Rune |

Les gains de chaque employé doivent, à difficulté comparable, demeurer inférieurs à ceux de l'exploration personnelle d'un joueur correctement équipé. Le rendement cumulé des équipes peut dépasser celui du joueur seul au fil des extensions. Les probabilités et durées restent réglables sans modifier les règles métier. Les missions ne rapportent pas les trophées exclusifs aux boss : Matriarch's Fang, Goblin Chief Brooch, Deepstone Heart ou Warden's Crown. Les explorations personnelles restent indispensables pour débloquer de nouveaux donjons et obtenir ces objets.

#### Salaire de 10 % de la valeur totale

Pour chaque mission réussie :

```text
LootBaseValue = somme(prix de revente de base de chaque objet × quantité)
GrossValue = DirectGold + LootBaseValue
Salary = floor(GrossValue × 0.10)
NetGold = DirectGold - Salary
```

- Les PO nettes, XP et objets complets sont ajoutés au solde de récompenses en attente, après prélèvement de la commission.
- La commission est payée avec les PO directement rapportées par l'employé, sans débiter le portefeuille du joueur.
- Définir les tables pour que le minimum de Gold direct soit suffisant à couvrir le salaire maximal possible. Vérifier cette contrainte pour chaque donjon. Ne jamais produire de Gold négatif, supprimer arbitrairement un loot ou débiter le joueur à son insu.
- Calculer le salaire une fois par mission, avec arrondi inférieur. Ne pas recalculer la commission lors de la collecte, de la revente ou du changement de talent du joueur.
- La valeur du loot prise en compte est son prix de base, avant Appraiser. L'XP n'entre pas dans la valeur monétaire. Aucun coût fixe par minute.

**Exemple validant la formule :** un explorateur rapporte 100 PO directes, du loot valant 200 PO au prix de base et 40 XP. La valeur totale brute est de 300 PO, la commission de 30 PO. Le joueur pourra réclamer 70 PO, les objets intacts et 40 XP, soit une valeur nette de 270 PO après revente au prix de base.

### 16.6. Collecte et progression indépendante

Les récompenses des missions terminées s'accumulent jusqu'à la collecte. Ce fonctionnement est souhaité afin de préserver une intervention du joueur, sans nécessiter un clic après chaque mission.

- Présenter pour chaque explorateur la mission actuelle, la progression, les PO nettes, l'XP, le loot en attente et la commission totale. Un résumé global peut présenter les totaux de la guilde et les estimations de rendement.
- Recommandation d'interface : bouton `Claim Rewards` par explorateur et `Claim All` global pour récupérer toutes les récompenses en attente.
- Collecte autorisée en ville depuis l'écran de guilde. Transférer atomiquement les PO nettes au solde sécurisé, les objets dans l'inventaire sécurisé et l'XP au système de progression du joueur ; vider le solde correspondant dans la même action puis sauvegarder.
- Ne pas créditer automatiquement la progression du joueur lorsque la mission se termine. La collecte est le seul moment où Gold, XP et objets deviennent utilisables.
- Une collecte répétée sur un solde vide n'accorde rien. Le solde en attente n'a pas de limite de capacité dans ce premier prototype ; agréger les quantités par ID au lieu de créer un journal de tous les loots.
- Le retour d'une expédition personnelle, une défaite ou une retraite n'affectent ni les employés ni leurs récompenses en attente.

Les talents personnels et l'équipement porté n'améliorent ni la force des employés, ni leurs temps de mission, ni leurs probabilités de loot, ni l'XP/Gold directe de guilde. Prosperity, Wisdom, Gold Hunter, Scavenger et Swift Expeditions ne sont pas appliqués aux missions. Les objets réclamés deviennent des objets classiques de l'inventaire sécurisé : Appraiser peut alors modifier leur valeur lors d'une future vente au marchand, mais il ne change pas la table de guilde ni le salaire déjà prélevé. L'XP réclamée suit la courbe de niveau et les points de talent du joueur.

### 16.7. Temps, activité en arrière-plan et sauvegarde

La progression de la guilde est autorisée tant que le jeu est ouvert, y compris si l'onglet est masqué ou si le joueur effectue une expédition personnelle. Le combat personnel continue, lui, de suivre ses règles de pause actuelles. Aucun gain hors connexion ni simulation de temps écoulé depuis la précédente sauvegarde.

- Le scheduler de guilde est indépendant de l'écran React et du moteur de combat. Les callbacks de navigateur peuvent être retardés ou suspendus en arrière-plan ; utiliser le temps écoulé monotone de la session en cours et traiter les missions arrivées à échéance lors d'une mise à jour ou du retour sur l'onglet.
- Ne pas créer de chronomètre indépendant produisant des récompenses à chaque re-render. Traiter les missions terminées une seule fois au moyen d'un identifiant/compteur de cycle et d'un état persistant.
- Conserver la progression de temps non terminée dans la sauvegarde, mais au chargement repartir de cette durée **sans ajouter la période pendant laquelle le jeu était fermé**. Initialiser l'horloge de session à la nouvelle ouverture. Une page déchargée par le navigateur ne peut pas garantir une progression continue ; ne pas promettre un comportement hors connexion.
- Les récompenses accumulées doivent être sauvegardées après les fins de mission, les collectes, créations, recrutements, affectations et rappels. Sauvegarder périodiquement la progression partielle à une fréquence raisonnable, pas à chaque frame.
- Éviter les doubles attributions en cas de rechargement, de rafraîchissement du scheduler et d'import/export ; la collecte et son débit du coffre d'attente doivent être sauvegardés dans la même transaction. Un seul onglet doit être autorisé à écrire la progression de guilde ; prévoir un mécanisme compatible avec l'architecture existante pour empêcher deux instances concurrentes de distribuer les mêmes gains.
- Le chiffrement reste identique ; ajouter les données de guilde au schéma existant et fournir une migration compatible (guilde non fondée, zéro explorateur, aucun gain en attente pour les anciennes sauvegardes). Ne jamais réinitialiser les données personnelles. Le reset de partie réinitialise également la guilde.
- L'abandon d'une expédition personnelle lors d'un rechargement ne supprime pas les ressources de guilde déjà accumulées et sauvegardées.

### 16.8. Architecture de données et interface cible

Les noms suivants constituent une architecture cible indicative, à adapter aux conventions du code existant. Ne pas créer ces systèmes pendant la V1.2.0.

| Modèle | Champs principaux |
|---|---|
| GuildState | Fondée ou non, profils recrutés, missions actives, soldes en attente, compteurs de cycles |
| ExplorerDefinition | ID stable, nom, rang, prix, prérequis de donjon, Exploration Power, Speed |
| ExplorerState | ID du profil, statut Idle/Exploring, affectation, temps de mission, compteur de cycle |
| GuildDungeonDefinition | ID de donjon existant, rang, durée de base, table de récompenses de guilde |
| GuildRewardPool | Gold brut, commission payée/Gold net, XP, loot empilé par ID, nombre de missions terminées |

Créer une page Explorer's Guild accessible depuis la ville :

- Avant déblocage : état Locked et condition de victoire.
- Après déblocage mais avant achat : description, coût 500 Gold, bouton Found Guild et indication du solde.
- Après création : résumé des employés recrutés sur six, PO/XP en attente, actions de collecte, taux approximatif de revenus.
- Liste des six profils avec nom, rang, statistiques, coût de recrutement et état Locked / Available / Recruited.
- Carte d'un explorateur recruté : icône, donjon affecté, état, barre de progression, temps restant, gains en attente, salaire, Change Dungeon et Recall.
- Le sélecteur d'affectation montre les donjons compatibles et la raison des autres verrouillages (Complete dungeon first, Insufficient Exploration Power).
- Les gains et statistiques de rendement sont calculés par les systèmes métier, pas inventés par l'interface.
- Conserver la direction artistique et les conventions d'accessibilité actuelles.

### 16.9. Critères de validation de la future guilde

- [ ] Impossible de créer la guilde avant victoire personnelle dans Abandoned Mines ou sans 500 PO.
- [ ] Le coût de création est déduit une seule fois, puis la guilde est permanente.
- [ ] Les 6 profils sont disponibles selon les prérequis 2 + 2 + 2, et les coûts augmentent.
- [ ] Un employé ne peut être recruté qu'une fois et est affecté uniquement à un donjon personnellement terminé et compatible.
- [ ] Plusieurs employés travaillent simultanément, y compris durant une exploration personnelle.
- [ ] Les missions se répètent automatiquement, avec résultats aléatoires persistés une seule fois, sans trophées exclusifs aux boss.
- [ ] Les commissions sont de 10 % de Gold direct + valeur de base du loot, avec arrondi inférieur, sans débit du portefeuille du joueur.
- [ ] La collecte manuelle seule attribue Gold net, XP et loot, sans double attribution.
- [ ] La page masquée ne suspend pas les missions de guilde ; le combat personnel reste en pause.
- [ ] Le rechargement restaure la progression de mission déjà sauvée et les gains en attente sans comptabiliser le temps de fermeture.
- [ ] Aucun bonus de talent ou d'équipement personnel n'affecte directement les missions.
- [ ] Les sauvegardes antérieures et l'export/import restent compatibles ; reset confirme puis efface la guilde avec le reste de la progression.
- [ ] Le build passe. Le playtest compare le rendement individuel actif et les revenus passifs.

### 16.10. Évolutions reportées

Progression hors connexion plafonnée, expérience et niveau individuel des employés, équipement des employés, amélioration des bâtiments de guilde, augmentation du nombre de profils, automatisation configurable des actions personnelles (Auto Advance, Safe Retreat, Repeat Expedition), gains légendaires exclusifs à certaines activités et automatisation de la vente du loot. Ces systèmes ne sont pas intégrés à la V1.2.

---

## 17. Synthèse historique des décisions et ordre de développement V1.2

1. **Content Expansion (V1.2.0)** : implémenter et tester uniquement le chapitre 15.
2. **Playtest contenu** : mesurer la difficulté, le prix des objets, la valeur des buffs et le temps jusqu'à la victoire du troisième donjon.
3. **Explorer's Guild (V1.2.1)** : confirmer les valeurs de recrutement/récompenses provisoires du chapitre 16 à partir du playtest, puis implémenter la guilde. Les décisions utilisateur de la section 16.1 sont actées : 500 PO, six explorateurs (2 + 2 + 2), commission de 10 % de la valeur totale Gold + loot, collecte manuelle, récompenses aléatoires, progression en arrière-plan tant que l'onglet du jeu reste ouvert, aucun effet direct des talents personnels.
4. **Playtest guilde** : ajuster les rendements, vérifier la sauvegarde et l'absence d'attributions multiples.
5. Les futurs systèmes d'automatisation avancée restent hors périmètre.

Les développements V1.2.0, V1.2.1 et V1.2.2 ont été confirmés fonctionnels par le joueur. Avant chaque tâche, prendre connaissance du GDD et de l'état réel du code, puis modifier et vérifier uniquement le lot demandé. Les listes de contrôle historiques ci-dessus ne sont pas de nouvelles tâches V1.3.

---

## 18. V1.2.2 — Town & Navigation Improvement (implémentée et validée)

### 18.1. Hub Town

Town est l'écran principal au démarrage normal et à chaque retour en ville. La liste des donjons n'est plus affichée directement dans Town.

Cinq cartes de navigation, entièrement cliquables et accessibles au clavier, remplacent les petits boutons : Exploration (largeur complète), puis Inventory, Merchant, Talents et Explorer's Guild (grille deux colonnes, une sur les petits écrans). Les compteurs de donjons terminés, points de talents et explorateurs actifs reposent sur l'état réel. La guilde conserve ses états Locked, Available et Founded, le prérequis Abandoned Mines et le coût de 500 Gold.

Conserver la navbar globale : Dungeonrise, Gold, XP et Settings. Le style reste dark fantasy, notamment fond #0F121B, cartes #171C28, bordures #303644, texte #EAE6DB, secondaire #9CA8B8, or #D4B46A, bleu #83ADDB, violet #B399ED et vert #72BD96. Utiliser Lucide React et des icônes centrées sur fond coloré.

### 18.2. Navigation et bilan

- Exploration est un écran distinct avec la liste dynamique des donjons et une action Back to Town.
- Inventory, Merchant, Talents et Explorer's Guild conservent leurs fonctionnalités et leur retour vers Town.
- Tout bilan d'expédition (retraite, défaite, victoire) affiche les informations de résultat et une seule action de navigation, Return to Town. Les récompenses et la sauvegarde sont déjà finalisées par la logique métier ; le bouton ne les résout pas une seconde fois.
- Le changement d'écran ne doit ni arrêter ni dupliquer le scheduler de guilde, modifier les missions ou effacer les récompenses.

---

## 19. V1.3.0 — Random Recruitment (historique, implémentée et validée)

### 19.1. Périmètre

Remplacer le catalogue fixe de six profils par le recrutement dynamique de candidats, avec capacité de guilde croissante, noms modifiables et renvoi. Conserver le fonctionnement des missions, durées, tables de gains, collecte, commission de 10 % et condition d'achat de la guilde (§16). Ne pas introduire encore les niveaux, bonus de guilde ou progression hors ligne.

### 19.2. Capacité et éligibilité

- GuildFounded reste acquis après le paiement unique de 500 Gold, accessible après victoire personnelle dans Abandoned Mines.
- D est le rang explicite du donjon le plus avancé terminé personnellement ; calculer le rang via les données de donjons, non via des identifiants textuels ou l'ordre d'affichage. C est le nombre de donjons distincts terminés personnellement.
- Capacité de recrutement = 2 × C. Dans la progression linéaire actuelle, C = D. À la fondation après le troisième donjon : six places. Après Sunken Crypt : huit places. Après un sixième donjon futur : douze places. Rejouer un donjon ne crée aucune place.
- Les emplacements occupés sont les employés actuellement recrutés, Idle ou Exploring. Un renvoi libère une place. La capacité ne peut être achetée ni augmentée autrement dans V1.3.
- Les employés restent exclusivement affectables aux donjons personnellement terminés et de rang inférieur ou égal à Power. Vérifier également l'existence des données de mission de guilde du donjon. Aucun déblocage de donjon par les salariés.

### 19.3. Génération et prix des candidats

Lorsque la guilde est fondée, une sélection est générée et sauvegardée au plus tard à la première ouverture de la modale Recruit Explorer. Chaque sélection contient trois candidats distincts par identifiant, générés indépendamment, sans obligation de statistiques différentes. Les valeurs sont tirées uniformément sur les plages entières inclusives.

| Donjon le plus avancé D | Power de base P | Speed de base S |
|---:|---|---|
| 3 | 1–3 | 1,00–1,30 |
| 4 | 2–4 | 1,10–1,40 |
| 5 | 3–5 | 1,20–1,50 |
| 6 | 4–6 | 1,30–1,60 |
| 10 | 8–10 | 1,70–2,00 |

Formules générales (tirages indépendants) :

```text
Pmin = max(1, D - 2)
Pmax = D
Smin100 = 100 + 10 × (D - 3)
Smax100 = Smin100 + 30
P = randomInteger(Pmin, Pmax)
S100 = randomInteger(Smin100, Smax100)
S = S100 / 100
RecruitmentCost = 50 × P × (P + 1) + (S100 - Smin100)
RefreshCost = 50 × D
```

D est au moins 3 au moment de la génération. Utiliser les centièmes entiers pour le tirage de vitesse et son supplément de prix afin d'éviter les imprécisions flottantes. Les coûts sont en Gold entiers. Le prix est fixé lors de la génération et sauvegardé avec le candidat.

| Power | Prix de base (hors supplément Speed) |
|---:|---:|
| 1 | 100 |
| 2 | 300 |
| 3 | 600 |
| 4 | 1 000 |
| 5 | 1 500 |
| 6 | 2 100 |
| 7 | 2 800 |
| 8 | 3 600 |
| 9 | 4 500 |
| 10 | 5 500 |

Exemples pour D=3 : Power 1 / Speed 1,25 = 125 Gold ; Power 2 / Speed 1,30 = 330 Gold ; Power 3 / Speed 1,15 = 615 Gold. Le label d'origine reste Recruit (P=1), Trained (P=2) ou Veteran (P≥3, jusqu'à une extension ultérieure) ; Power est le seul critère de puissance, pas le label. Le prix n'est pas recalculé après recrutement.

Les noms fantasy sont tirés dans une liste locale (proposition de données initiales : Edric, Rowan, Kaelen, Alden, Brenna, Lyra, Mira, Thalia, Elara, Cedric, Gareth, Alaric, Nessa, Riven, Soren, Dorian, Freya, Maeve, Corvin, Eira, Sylas, Leif, Talia, Orin). Aucun service externe. Un identifiant stable unique, jamais le nom, identifie chaque candidat et employé. Deux personnages peuvent porter le même prénom sans partager leur progression.

### 19.4. Cycle de vie des offres et transactions

- Persister la sélection (ID de sélection, rang D à la génération, trois candidats avec IDs, nom, P, S, prix). Réouvrir, fermer, recharger, changer de page ou renvoyer un employé ne permet pas de relancer gratuitement les tirages.
- Un nouveau rang maximum personnellement terminé invalide une seule fois la sélection antérieure, puis génère gratuitement trois offres du nouveau palier. Terminer encore un donjon déjà terminé ne change rien.
- Recruit : vérifier la guilde fondée, la sélection courante, l'ID du candidat, une place libre et le Gold suffisant. Débiter une seule fois le prix, convertir le candidat en employé à ID stable, Idle, aucune mission ni gain en attente, puis remplacer les trois offres par trois nouvelles. Sauvegarder la transaction entière ; une action répétée sur un ancien ID échoue sans coût.
- Refresh : renouveler les trois candidats, pour 50 Gold × D. Vérifier guilde fondée, place disponible, solde suffisant et sélection actuelle ; débit et nouveau tirage sont sauvegardés ensemble. Un refus ne débite rien.
- Lorsque la guilde est pleine, désactiver Recruit et Refresh avec une explication ; le renvoi peut libérer une place. Pas de renouvellement gratuit en fonction du temps.

### 19.5. Renommage et renvoi

Rename Explorer permet de modifier gratuitement le prénom affiché d'un employé, sans toucher à son ID ni à ses statistiques, mission, gains ou progression. Valider un nom non vide après trim (1 à 30 caractères, pas de caractères de contrôle ; rendu texte React, pas de HTML). Annuler n'a aucun effet ; une sauvegarde réussie conserve le nom.

Dismiss Explorer demande confirmation : « Dismiss [name]? Completed rewards will be claimed. Current expedition progress and this explorer will be permanently lost. Recruitment cost will not be refunded. »

Au moment de la confirmation, résoudre les missions déjà arrivées à échéance selon l'horloge de guilde, puis :

1. Créditer atomiquement les Gold nets, l'XP joueur et le loot déjà en attente par l'action métier de collecte existante (pas de recalcul de salaire, pas de vente automatique).
2. Annuler la mission inachevée, sans gains partiels.
3. Supprimer l'employé et ses données individuelles ; libérer une place sans remboursement. Le scheduler ne peut plus distribuer de gains pour son ID.
4. Sauvegarder le crédit, le retrait du solde d'attente et la suppression dans une seule transaction logique. Répéter une confirmation obsolète ne produit rien.

La collecte automatique lors du renvoi est la seule exception à la collecte manuelle ordinaire. Le renvoi ne génère pas une nouvelle sélection de candidats.

### 19.6. Migration et architecture

- Inspecter l'implémentation actuelle et le schéma de sauvegarde avant de modifier. Réutiliser les IDs des six employés déjà recrutés et reconstruire leurs stats à partir des définitions historiques si elles étaient référencées par ID : conserver nom, rang, Power, Speed, coût historique si disponible, statut, affectation, progression partielle, compteurs, commission et récompenses en attente. L'ancien Explorer VI Power 4 reste Power 4 même si D=3 (acquis antérieur).
- Les anciens profils non recrutés disparaissent du catalogue au profit des offres dynamiques. Un ancien profil déjà recruté n'est ni remplacé, ni remboursé, ni réinitialisé ; aucun duplicata n'est ajouté. La migration est idempotente et ne facture jamais de recrutement.
- Les employés sont des instances persistées avec ID, nom, Power de base, Speed de base et données de mission. Les candidats sont des instances distinctes sauvegardées dans la guilde. Ne plus exiger un ID parmi les six anciennes définitions pour les nouvelles recrues.
- Adapter Zod, migrations, export/import/reset et commandes de guilde sans changer la clé AES ou les données personnelles. Garder les anciennes définitions le temps nécessaire à la migration, pas comme catalogue parallèle actif.
- Les actions économiques et changements de mission utilisent le scheduler central et la sauvegarde sérialisée existante. Aucune minuterie liée à la modale ou au composant Guild.
- Respecter le principe d'un seul écrivain actif par sauvegarde ; empêcher les doubles attributions et les mutations sur un état périmé.

### 19.7. Interface

Conserver le hub Town (§18) et la page Explorer's Guild. Remplacer le nombre fixe de six par recruited / capacity dérivé de la progression. Afficher Recruit Explorer (désactivé si complet) et une modale contenant trois cartes de candidats : prénom, rang, Power, Speed, prix, Recruit. Afficher Refresh · [cost] Gold, Cancel et le Gold disponible. Réutiliser le thème sombre, Lucide, les couleurs de rang et les cartes responsive. Sur petits écrans, empiler les cartes. Afficher les raisons de désactivation et les conséquences de Dismiss.

Les employés recrutés conservent les commandes Assign/Change Dungeon, Recall et Claim Rewards. Ajouter Rename et Dismiss, et conserver Claim All. Les niveaux ne sont pas encore affichés en V1.3.0 ; leur implémentation est réservée à V1.3.1.

### 19.8. Critères de validation

- [ ] La guilde reste verrouillée avant le troisième boss et coûte toujours 500 Gold.
- [ ] Une sauvegarde ancienne conserve absolument tous ses employés et gains, notamment l'Explorer VI s'il existait.
- [ ] Capacité 6 après le troisième donjon, 8 après le quatrième ; rejouer n'ajoute pas de place.
- [ ] Trois candidats persistés, tirages et prix conformes ; fermer/recharger ne les renouvelle pas.
- [ ] Recruit débite exactement une fois, crée un employé Idle et trois nouvelles offres ; impossible de recruter au-delà de la capacité ou du solde.
- [ ] Refresh débite 50 × D, refus sans effet si solde insuffisant ou guilde pleine.
- [ ] Un nouveau donjon maximum génère une nouvelle offre gratuite correspondant au nouveau rang ; un ancien donjon rejoué ne le fait pas.
- [ ] Le nouveau candidat peut être affecté comme tout autre employé ; les règles de puissance et de victoire personnelle sont respectées.
- [ ] Rename conserve l'identité, les stats et les gains.
- [ ] Dismiss ne rembourse pas, sécurise les gains terminés une seule fois, annule l'inachevé et libère une place ; une annulation n'a aucun effet.
- [ ] Les expéditions simultanées, commissions, collecte normale et sauvegardes restent fonctionnelles ; pas encore de progression hors ligne, de niveaux ni de bonus collectifs.
- [ ] Export/import/reset et anciennes sauvegardes compatibles ; build sans erreur.

---

## 20. V1.3.1 — Explorer Progression (historique, implémentée et validée)

### 20.1. Expérience et niveaux

Chaque salarié possède une XP individuelle cumulée (Explorer XP) et un niveau calculé (1 à 10). Les recrues commencent au niveau 1, zéro XP. La migration ajoute ces champs à tous les salariés existants sans modifier leurs stats de base, missions en cours ou ressources. Pas d'XP rétroactive pour les missions antérieures au déploiement. À chaque mission terminée, créditer une fois l'Explorer XP selon le donjon, même lorsque les récompenses du joueur ne sont pas encore collectées. Le rappel, le renvoi et la réaffectation ne récompensent pas la fraction inachevée.

| Donjon | Explorer XP par mission terminée |
|---|---:|
| Rat Nest | 10 |
| Forgotten Caverns | 30 |
| Abandoned Mines | 55 |
| Sunken Crypt | 90 |

Configurer cette valeur dans les données de mission de chaque donjon ; les futurs donjons déclareront explicitement leur valeur. L'XP individuelle n'est pas l'XP joueur de la table §16.5. Les talents du joueur et les améliorations collectives Research Archives ne l'affectent pas. Une fois 2 250 XP atteintes, plafonner l'XP individuelle et afficher MAX LEVEL. Les missions et gains du joueur continuent normalement.

XP nécessaire du niveau L au niveau L+1 = 50 × L (L de 1 à 9). Seuil cumulatif pour atteindre L = 25 × L × (L-1).

| Niveau | XP cumulée | Bonus Speed | Bonus Rewards | Bonus Power |
|---:|---:|---:|---:|---:|
| 1 | 0 | 0 % | 0 % | 0 |
| 2 | 50 | 5 % | 3 % | 0 |
| 3 | 150 | 10 % | 6 % | 0 |
| 4 | 300 | 15 % | 9 % | 0 |
| 5 | 500 | 20 % | 12 % | 1 |
| 6 | 750 | 25 % | 15 % | 1 |
| 7 | 1 050 | 30 % | 18 % | 1 |
| 8 | 1 400 | 35 % | 21 % | 1 |
| 9 | 1 800 | 40 % | 24 % | 1 |
| 10 | 2 250 | 45 % | 27 % | 2 |

```text
SpeedLevelBonusPercent = 5 × (L - 1)
RewardLevelBonusPercent = 3 × (L - 1)
EffectivePower = BasePower + (L >= 5 ? 1 : 0) + (L >= 10 ? 1 : 0)
EffectiveSpeed = BaseSpeed × (1 + SpeedLevelBonusPercent / 100)
```

EffectivePower autorise les donjons de rang correspondant uniquement lorsque le joueur les a personnellement terminés. Un Power dépassant le rang maximal existant n'ouvre aucun contenu inexistant. Pas d'affectation automatique à un nouveau donjon, même en cas de montée de niveau.

### 20.2. Récompenses et chronologie

- Chaque mission tire d'abord les récompenses historiques de §16.5. Pour Gold et XP joueur, multiplier par (100 + RewardLevelBonusPercent)/100 puis arrondir à l'entier inférieur.
- Pour chaque ID de loot effectivement tiré, agréger la quantité q de la mission, puis calculer q × (100 + RewardLevelBonusPercent)/100. Conserver la partie entière ; ajouter 1 objet avec une probabilité égale à la partie décimale. Utiliser des produits entiers en centièmes (quotient entier + tirage uniforme 0..99 inférieur au reste) pour garantir une probabilité exacte. Un bonus ne crée pas d'objet dont le jet de loot initial a échoué.
- Calculer la commission de 10 % sur le Gold brut bonifié et la valeur de base du loot bonifié, après tous les tirages et arrondis ; XP joueur et Explorer XP ne sont pas taxées. Créditer le Gold net et les autres gains dans le solde d'attente, pas dans le portefeuille.
- Les bonus applicables à la mission terminée sont ceux du niveau avant crédit d'Explorer XP. Créditer ensuite l'Explorer XP, dériver le nouveau niveau, puis lancer la mission suivante avec la nouvelle vitesse et les nouveaux bonus. Une mission peut franchir plusieurs niveaux.
- Dans une session ralentie, traiter toutes les missions dues chronologiquement, sans utiliser le niveau final pour les cycles précédents. La fréquence de rendu n'influence pas les gains.
- La durée de mission = round(baseDurationMs / EffectiveSpeed), minimum 1 ms. Une mission déjà entamée à la migration conserve sa fraction de progression. Les talents du joueur et sa vitesse de combat n'ont aucun effet.

### 20.3. Interface et sauvegarde

Afficher sur chaque fiche d'employé : Level, barre Explorer XP vers prochain niveau (ou MAX LEVEL), Base / Effective Power, Base / Effective Speed, Rewards Bonus et indicateur de niveau gagné. Distinguer visuellement Explorer XP de l'XP joueur disponible dans les récompenses. Conserver les actions de V1.3.0. Le renvoi supprime aussi l'XP personnelle de l'employé, sans remboursement.

Persister l'XP cumulée avec le résultat de mission et le cycle correspondant. Le niveau et les statistiques effectives peuvent être dérivés à partir des champs validés ; ne pas accumuler plusieurs fois les bonus de niveau lors d'un chargement ou d'une migration.

### 20.4. Critères de validation

- [ ] Tous les anciens employés commencent au niveau 1, conservent leurs stats et gains ; nouveau recrutement au niveau 1.
- [ ] Explorer XP créditée par mission terminée, avant Claim Rewards ; la collecte ne l'attribue pas à nouveau.
- [ ] Seuils et bonus conformes, progression jusqu'au niveau 10 exactement ; paliers Power 5 et 10.
- [ ] Gold, XP joueur, quantités et commission suivent les formules et les arrondis ; aucun loot bonus absent n'est créé.
- [ ] La durée et les récompenses suivantes tiennent compte du nouveau niveau, même si plusieurs missions sont résolues en une mise à jour.
- [ ] Les affectations restent compatibles avec la puissance et le donjon terminé personnellement.
- [ ] Rename et Refresh n'altèrent pas les niveaux ; Dismiss supprime uniquement l'employé concerné et préserve ses gains terminés.
- [ ] Sauvegarde/rechargement sans progression hors ligne, build sans erreur.

---

## 21. V1.3.2 — Guild Upgrades (historique, implémentée et validée)

### 21.1. Améliorations indépendantes

Quatre améliorations achetables après fondation de la guilde, cinq rangs chacune. Chaque rang ajoute 10 points de pourcentage au bonus correspondant, sans toucher au personnage principal. Aucun prérequis inter-branche ni coût de maintenance. Utiliser les IDs stables ci-dessous.

| ID | Nom anglais | Effet | Icône / couleur |
|---|---|---|---|
| expedition-logistics | Expedition Logistics | +10 % Speed par rang | Timer / bleu |
| trade-network | Trade Network | +10 % Gold brut par rang | Coins / or |
| research-archives | Research Archives | +10 % XP joueur par rang | BookOpen / violet |
| loot-specialists | Loot Specialists | +10 % quantité de loot par rang | Package / vert |

| Rang acheté | Prix du rang (Gold) | Bonus total de la branche |
|---:|---:|---:|
| I | 500 | 10 % |
| II | 1 500 | 20 % |
| III | 4 000 | 30 % |
| IV | 10 000 | 40 % |
| V | 25 000 | 50 % |

Coût d'une branche complète : 41 000 Gold ; quatre branches : 164 000 Gold. Le niveau initial 0 est gratuit. Un achat paie le prix du rang immédiatement supérieur uniquement, vérifie le rang actuel (maximum 5) et le solde, déduit le Gold puis ajoute exactement un rang. Aucun remboursement, aucune réinitialisation de branche dans ce lot.

### 21.2. Formules cumulées

Les pourcentages de progression individuelle et de branche de guilde s'additionnent, ils ne sont pas multipliés entre eux.

```text
LevelSpeedPct = 5 × (L - 1)
LevelRewardPct = 3 × (L - 1)
SpeedPct = LevelSpeedPct + 10 × ExpeditionLogisticsRank
GoldPct = LevelRewardPct + 10 × TradeNetworkRank
PlayerXpPct = LevelRewardPct + 10 × ResearchArchivesRank
LootPct = LevelRewardPct + 10 × LootSpecialistsRank
EffectiveSpeed = BaseSpeed × (100 + SpeedPct) / 100
EffectivePower = BasePower + (L >= 5 ? 1 : 0) + (L >= 10 ? 1 : 0)
DirectGold = floor(BaseRollGold × (100 + GoldPct) / 100)
PlayerXp = floor(BaseRollPlayerXp × (100 + PlayerXpPct) / 100)
```

Loot : arrondi probabiliste par ID comme §20.2, avec LootPct. L'Explorer XP garde la valeur fixe du donjon. La commission = floor((DirectGold + somme(quantité finale × prix de revente de base)) / 10). Les récompenses du joueur restent en attente jusque Claim ou Dismiss. Appraiser intervient uniquement lors de la vente ultérieure du loot.

Exemple : niveau 10 et rang V Trade Network donne +27 % +50 % = +77 % Gold. Un jet de 45 Gold donne floor(45 × 1,77) = 79 Gold bruts, avant commission. Aucun bonus de guilde sur le joueur personnel, ni inversement.

Vérifier que même dans le pire cas de quantité arrondie vers le haut et de branches indépendamment développées, le Gold direct couvre le salaire. Avec les tables et prix actuels, évaluer exhaustivement les quatre donjons, tous les niveaux et les rangs pertinents (Gold/Loot). Vérification théorique sur les tables du §16.5 : en prenant le Gold minimum, tous les loots possibles aux quantités maximales arrondies au supérieur, les niveaux 1–10 et les rangs Gold/Loot 0–5, les minimums de Gold net restent positifs (Rat Nest 1, Forgotten Caverns 6, Abandoned Mines 9, Sunken Crypt 21). Refaire cette vérification sur les données du code réel. Si une future table ne respecte pas cette contrainte, la corriger avant sa mise en production : ne pas masquer une commission avec un solde négatif, une suppression de loot ou un débit du portefeuille.

### 21.3. Effet sur les missions actives

Avant tout achat, résoudre les fins de mission dues selon les anciens bonus jusqu'à l'instant de l'action. Puis appliquer le nouveau rang. Pour Expedition Logistics, préserver la fraction déjà accomplie de chaque mission en cours ; redimensionner sa durée restante selon la nouvelle EffectiveSpeed et ne pas remettre la jauge à zéro. Les autres bonus s'appliquent aux missions terminées postérieurement à l'achat ; les missions déjà résolues et leurs gains en attente ne sont jamais recalculés. Toute progression doit être cohérente en arrière-plan.

### 21.4. Interface, sauvegarde et validation

Ajouter un onglet Upgrades à la page Explorer's Guild, avec une carte par branche : nom, effet, rang actuel / 5, barre à cinq segments, bonus actif, bonus au prochain rang et prix de l'action Upgrade. Désactiver à rang maximum (MAXED) ou si Gold insuffisant. Tous les chiffres proviennent du système métier.

Sauvegarder les quatre rangs (entiers 0 à 5) avec chaque achat ; migration à rang 0 sans débit ni récompense rétroactive. Les niveaux individuels, le catalogue de candidats et les données de mission restent inchangés hors effet de l'achat.

- [ ] Quatre branches indépendantes, coûts et bonus conformes à chaque rang.
- [ ] Pas d'achat à rang 5, pas de débit en cas de solde insuffisant, clics répétés sans double mutation d'une transaction.
- [ ] Bonus additifs, calcul de commission après les bonus ; les quantités de loot et leur arrondi sont corrects.
- [ ] Achat de vitesse préserve la progression en cours ; aucune récompense passée n'est modifiée.
- [ ] Aucune influence sur l'exploration personnelle, ni sur l'Explorer XP.
- [ ] Sauvegardes, export/import/reset, migration et scheduler indépendants de la navigation.
- [ ] Les quatre donjons ne peuvent jamais produire une commission supérieure au Gold direct dans les configurations valides.
- [ ] Build sans erreur ; pas encore de gains hors ligne.

---

## 22. V1.3.3 — Offline Progression (historique, implémentée et validée)

### 22.1. Périmètre et durée

Seuls les explorateurs salariés affectés à un donjon peuvent progresser hors ligne. Une expédition personnelle active lors de la fermeture suit toujours la règle d'abandon au chargement ; les gains de guilde sont indépendants. Les employés Idle n'avancent pas.

À partir de ce lot seulement, conserver un point temporel persistant guildProcessedAtMs correspondant à l'état effectivement résolu et sauvegardé. Au démarrage normal, après lecture, migration et validation du save :

```text
OfflineCapMs = 24 × 60 × 60 × 1000
ElapsedMs = max(0, nowWallClockMs - guildProcessedAtMs)
SimulatedOfflineMs = min(ElapsedMs, OfflineCapMs)
```

Le plafond s'applique à une période d'absence et à tous les salariés simultanément. Exemple : après 48 heures d'absence, simuler uniquement 24 heures ; abandonner les 24 heures au-delà du plafond. Conserver la progression partielle atteinte puis repartir à l'instant réel courant. Laisser l'onglet ouvert, y compris masqué, reste régi par le temps réel de session §16.7, sans ce plafond de fermeture. Un document détruit puis restauré est traité comme une nouvelle ouverture.

### 22.2. Rattrapage et cohérence

- Restaurer le temps partiel déjà enregistré. Simuler les missions dues avec la même logique métier que durant la session, y compris les jets aléatoires, bonus, commission, compteurs de cycles, XP individuelle et changements de niveau. Les niveaux acquis modifient la durée des cycles suivants, jamais les précédents.
- Pour chaque employé, traiter dans l'ordre exact des échéances ; en cas d'échéances simultanées, un ordre stable par ID suffit car les récompenses sont indépendantes. Les améliorations de guilde restent figées pendant l'absence. Ne pas multiplier une récompense moyenne par un nombre de cycles : chaque cycle doit suivre les tables et arrondis réels.
- Agréger les gains par employé, et les loots par ID ; ne pas stocker un journal de milliers de cycles. Ne pas déclencher des animations/sauvegardes individuelles pour chaque mission simulée. Préserver la fluidité (traitement par lots asynchrones si nécessaire).
- Avant de rendre le hub interactif, persister le résultat complet, la progression partielle restante, les compteurs, les gains, l'XP individuelle et le nouveau guildProcessedAtMs = instant réel courant, dans la même sauvegarde chiffrée. Bloquer les mutations et la collecte pendant le rattrapage. En cas d'échec de sauvegarde, afficher une erreur et permettre une reprise sûre sans cumuler deux résultats sur le même état.
- Aucun gain de rattrapage automatique dans le wallet ou l'XP joueur : seules les missions terminées s'ajoutent aux récompenses en attente. Claim Rewards, Claim All et Dismiss conservent leur sémantique habituelle.
- L'horloge de session monotone, indépendante du rendu React, continue pendant l'onglet masqué. Enregistrer périodiquement le temps réellement traité et les fractions inachevées, aussi aux transactions et checkpoints habituels. Le point temporel persistant doit correspondre au snapshot sauvegardé, pas simplement à l'heure d'écriture du ciphertext. Ne pas compter deux fois une période traitée en arrière-plan et une période hors ligne.
- Une migration vers le premier schéma V1.3.3 initialise l'horodatage à l'instant courant, sans distribuer de gains rétroactifs couvrant l'époque V1.3.2. Une importation explicitement confirmée restaure les données, puis initialise son point temporel à maintenant (pas de rattrapage de l'ancien intervalle d'un fichier d'export). Export attendu après sauvegarde. Reset efface la guilde et son horloge.
- Un recul d'horloge ou un horodatage invalide ne doit produire aucun gain négatif ou artificiel ni bloquer le jeu. Valider les entiers/horodatages et réinitialiser un point invalide à l'instant courant ; en cas de recul, ignorer le delta négatif et reprendre la session normale. Le plafond de 24 h limite un saut positif. Une protection antifraude fiable est impossible dans cette architecture sans serveur.
- Un seul onglet écrivain et scheduler actif par sauvegarde, y compris au chargement. Vérifier le verrou existant et la cohérence des migrations ; une seconde instance ne lance pas un autre rattrapage sur le même état. Ne pas modifier le chiffrement.

### 22.3. Résumé hors ligne

Après sauvegarde réussie du rattrapage, afficher une modale Welcome Back! si une absence significative a été traitée et des missions ont été terminées (sinon retour normal en ville). Le résumé est purement informatif : temps réel d'absence, temps comptabilisé (max 24h, préciser la limite si dépassée), nombre de missions terminées pendant le rattrapage, Gold net gagné, XP joueur, valeur de base du loot, commissions et niveaux d'explorateurs gagnés. N'afficher que les deltas produits durant ce rattrapage, pas tous les anciens gains en attente.

Bouton Continue to Town : fermer la modale vers le hub Town, sans créditer les gains ni générer une mission. Les ressources sont réclamables dans la guilde. Aucune récompense de boss exclusive ni reprise du combat personnel.

### 22.4. Critères de validation

- [ ] Absences de 30 min, 6 h, 12 h, 24 h et >24 h ; plafond de 24 h et fraction résiduelle correcte.
- [ ] Aucun bonus hors ligne pour les salariés Idle et aucune exploration personnelle hors ligne.
- [ ] Les cycles gagnés, changements de niveaux, loot, Gold net, XP joueur et commissions sont cohérents avec la même durée simulée en session.
- [ ] Le premier chargement migré depuis V1.3.2 ne crédite pas de gains rétroactifs.
- [ ] Recharger immédiatement après rattrapage n'attribue pas une seconde fois les mêmes missions.
- [ ] Onglet masqué puis ouvert, fermeture, avancée/recul d'horloge, sauvegarde, import/export/reset et deux onglets : pas de double comptage.
- [ ] Les récompenses récupérables par Claim restent distinctes des gains déjà collectés ; le résumé affiche uniquement les nouveaux gains et ne crédite rien.
- [ ] Le build passe ; comparer le rendement actif et passif sur une nouvelle partie et une sauvegarde ancienne. Équilibrer après retour utilisateur.

---

## 23. Synthèse historique V1.3, ordre de développement et roadmap

### 23.1. Ordre impératif V1.3

1. **V1.3.0 — Random Recruitment** : appliquer uniquement §19, migration des six profils et interface. Finir et valider avant de commencer la suite.
2. **V1.3.1 — Explorer Progression** : appliquer §20 après validation de §19. Les niveaux n'exigent pas l'achat d'une amélioration de guilde.
3. **V1.3.2 — Guild Upgrades** : appliquer §21, vérifier les bonus cumulés, la commission et les temps réels.
4. **V1.3.3 — Offline Progression** : appliquer §22 en dernier, car la simulation utilise les trois systèmes précédents.
5. Playtest complet depuis nouvelle sauvegarde et sauvegarde migrée. Mesurer les coûts de recrutement, le temps jusqu'au niveau 10, le rendement selon les donjons, l'intérêt de remplacer ou conserver les salariés et les revenus sur 24h. Les valeurs ci-dessus sont approuvées pour implémentation ; n'ajuster qu'après feedback.

### 23.2. Périmètre transversal

Aucune nouvelle dépendance, aucun backend, pas de refonte globale des systèmes déjà fonctionnels, pas de tests automatisés demandés. Interface et code en anglais. Lire le GDD et inspecter les fichiers réels avant chaque patch ; adapter le contexte si le patch échoue. Respecter les modèles et les noms actuels et utiliser les identifiants stables, la validation Zod et la file de sauvegardes existante. Exécuter le build existant (`npm.cmd run build` sous Windows) après chaque lot. Aucun commit/push sans demande. Rapporter les fichiers modifiés, le résultat de la compilation et les éventuels points incomplets. Ne pas déclarer un lot terminé s'il manque des fonctionnalités prévues.

### 23.3. Suite proposée (non validée en détail)

| Version | Objectif | Statut |
|---|---|---|
| V1.4 | Advanced Automation : exploration personnelle et automatisations configurables | Spécifiée aux §24–28 |
| V1.5 | World Expansion : rééquilibrage, contenu, forge et talents | Spécifiée aux §29–35 |
| V1.6 | Visual & UX Overhaul : illustrations, animations, adaptation mobile | Proposition |
| V2.0 | Late Game : boss et loots légendaires, gestion avancée, progression long terme | Proposition |

La V1.3 ne prévoit ni équipement des salariés, ni classes, ni combats individuels salariés, ni blessures, ni défaite aléatoire des missions, ni nouveau donjon, ni vente automatique, ni prestige. La vision long terme reste celle d'une automatisation plus rentable que l'exploration personnelle en fin de jeu, sans rendre inutiles la découverte des nouveaux donjons et les boss à loot prestigieux.

---

## 24. V1.4.0 — Auto Exploration (historique, implémentée et validée)

### 24.1. Principes et périmètre

Introduire l'automatisation personnelle sur les donjons déjà terminés personnellement. La découverte d'un nouveau donjon, sa première victoire et son déblocage restent manuels. Les combats, monstres, récompenses, talents historiques, risques, potions manuelles, sauvegardes et guilde V1.3.3 ne changent pas.

- L'automatisation est facultative, acquise via talents, puis activée volontairement. Posséder un talent ne démarre jamais une expédition et n'active pas automatiquement ses réglages.
- Conserver une configuration globale (pas de profils ni de paramètres par donjon), sauvegardée et disponible en ville. Montrer les réglages pertinents entre les salles. Les réglages non débloqués sont désactivés et expliqués, imposer également leurs prérequis côté métier.
- Utiliser un mode de fonctionnement manuel par défaut. Un joueur équipé des talents requis peut démarrer une expédition éligible en mode Auto ou activer Auto Advance entre les salles d'une expédition éligible. La première victoire d'un donjon ne peut pas être automatisée en cours de route.
- Les automates font les mêmes actions que le joueur : aucune téléportation de salle, aucune récompense gratuite, aucune dispense de combat, aucune réduction des risques hors règles explicites de Safe Passage.
- En V1.4.0, une expédition automatisée unique s'arrête sur Retreat, Defeat ou Victory. La répétition est réservée à §26. Les potions automatiques et transactions automatiques sont réservées à §25 et §27.
- Les guildeurs continuent leurs missions indépendamment. Ne pas ajouter de bonus sur les salariés ni de progression personnelle hors ligne.

### 24.2. Extension de l'arbre de talents Exploration

Ajouter une ramification linéaire Automation rattachée à Swift Expeditions II. La chaîne spéciale existante Swift Expeditions I → Appraiser → Treasure Hunter → Swift Expeditions II → Scavenger → Gold Hunter est conservée ; Swift Expeditions II possède désormais un second chemin sortant. Les huit talents coûtent chacun 1 point, achat unique permanent uniquement en ville, sans remboursement ou dépendance supplémentaire à un donjon. Les 58 talents historiques et leurs IDs, coûts et effets restent identiques. Les quatre branches historiques restent inchangées hors extension Exploration.

| Lot | ID stable proposé | Nom | Prérequis | Effet |
|---|---|---|---|---|
| V1.4.0 | auto-advance | Auto Advance | Swift Expeditions II | Passage automatique aux salles suivantes |
| V1.4.0 | safe-passage | Safe Passage | Auto Advance | Seuil de retraite PV et prévention de défaite prédite |
| V1.4.1 | field-medic | Field Medic | Safe Passage | Auto Healing Potion |
| V1.4.1 | battle-preparation | Battle Preparation | Field Medic | Auto Attack et Defense Potion |
| V1.4.2 | endless-expeditions | Endless Expeditions | Battle Preparation | Repeat Expedition |
| V1.4.3 | loot-trader | Loot Trader | Endless Expeditions | Auto Sell du nouveau loot ordinaire |
| V1.4.3 | stockkeeper | Stockkeeper | Loot Trader | Auto Restock de potions |
| V1.4.3 | guild-steward | Guild Steward | Stockkeeper | Auto Claim des gains de guilde au retour d'expédition |

Respecter les conventions réelles des identifiants de talents si elles diffèrent, avec une seule correspondance stable et déclarative. Chaque lot ajoute uniquement ses talents (60 talents au total après V1.4.0, 62 après V1.4.1, 63 après V1.4.2, 66 après V1.4.3 ; Exploration passe de 16 à 24). Ne pas afficher un talent achetable dont l'effet n'est pas encore implémenté. Mettre à jour la navigation / disposition / compteurs de l'arbre, pas les anciens effets. La branche peut s'étendre verticalement ou horizontalement selon le composant existant ; conserver la lisibilité et les connecteurs. Les réglages restent indépendants même si les achats sont en chaîne.

### 24.3. Réglages globaux et état de session

Les noms de champs ci-dessous sont indicatifs ; réutiliser l'architecture TypeScript, Zustand et Zod existante. Les valeurs sont les conventions d'implémentation initiales pour les détails non chiffrés par le joueur.

| Réglage | Type / valeurs | Défaut | Talent |
|---|---|---|---|
| Auto Advance | booléen | false | Auto Advance |
| Auto Retreat — HP | booléen | false | Safe Passage |
| HP Retreat Threshold | entier 5–90 %, pas 5 % | 25 % | Safe Passage |
| Avoid Predicted Defeat | booléen | false | Safe Passage |

Tous les interrupteurs sont désactivés par défaut pour les sauvegardes existantes et nouvelles. Le seuil HP n'est évalué que si son interrupteur est activé ; la prédiction est indépendante. L'automatisation personnelle doit être explicitement armée pour une expédition donnée via Start Automated Expedition (ou action équivalente), ou Enable Automation entre les salles. Un Start Expedition manuel reste toujours accessible et n'arme pas implicitement l'automatisation, même si les préférences sont activées. Auto Advance doit être activé et acquis pour armer cette conduite ; Safe Passage n'a d'effet automatique que lorsque celle-ci est armée.
 
Dériver l'éligibilité du donjon de la victoire personnelle sauvegardée au démarrage de l'expédition (identifiants de completedDungeons) ; ne jamais déduire qu'un donjon est terminé à partir de son déblocage ou d'un niveau d'explorateur. Une requête d'activation sur un donjon non éligible ou sans talent échoue sans effet. Ne pas perdre les réglages sauvegardés si un donjon est inéligible ; expliquer uniquement pourquoi ils ne s'appliquent pas.

L'état d'exécution (ID d'expédition, roomId/index, étape, deadline, mode armé, jetons de transition, session future) est temporaire, propre au document. Il n'est jamais repris à partir de localStorage. Les préférences sont persistantes ; au rechargement, import confirmé, reset ou nouvelle ouverture, désarmer toute automatisation et appliquer les règles d'abandon personnel existantes. Ne pas créditer de temps personnel depuis une date de sauvegarde. La guilde suit son rattrapage hors ligne normal.

### 24.4. Passage de salle, interruption et reprise manuelle

- Après résolution métier complète d'une salle (combat ou trésor, gains, XP, soins passifs déjà traités), afficher Room Cleared ou le résultat existant. Programmer une seule transition Auto Advance après 1 seconde de temps réel, indépendante du multiplicateur de vitesse du combat. Afficher l'action prévue et un bouton Stop Automation immédiatement accessible.
- À l'échéance, vérifier l'identité de la même expédition et de la même salle résolue, le mode armé, le talent, l'éligibilité et l'absence de transition déjà exécutée. Lire les paramètres actuels et exécuter l'action métier Continue Expedition ou Return to Town existante. Invalider l'action programmée après son exécution ou annulation. Aucun clic simulé, aucun double démarrage direct du moteur.
- Les salles de trésor sont traitées par la logique existante et ont aussi une transition automatique après résolution. Ne pas révéler les rencontres au-delà de celles réellement visibles dans la prévisualisation actuelle ni générer de nouvelles salles.
- En cas de Stop Automation, annuler les échéances et désarmer seulement l'automatisation. Si un combat est déjà lancé, il continue en manuel (et obéit à la règle de pause en onglet masqué). Ne pas compter Stop comme retrait, défaite ou abandon. À une transition, conserver PV, buffs, gains et actions manuelles. Toute action manuelle conflictuelle (continue, retraite, utilisation manuelle de potion, modification des réglages actifs via la transition) désarme d'abord la conduite ; le joueur peut la réarmer explicitement.
- Après une retraite, une défaite ou une victoire, conserver Expedition Summary, sauvegarder comme d'habitude et n'afficher que Return to Town. V1.4.0 ne relance rien automatiquement et ne supprime pas le bilan.
- Un changement d'écran non autorisé ne doit pas permettre d'échapper à une expédition ni de la dupliquer.

### 24.5. Safe Passage et prédiction

Séquence de décision à l'échéance d'une transition : (1) si la V1.4.1 est installée, appliquer le traitement de soin de §25 ; (2) si Safe Passage et Auto Retreat — HP activés, retourner en ville dès que 100 × currentHP <= HPThreshold × maxHP ; (3) si un combat est prévu, préparer les buffs autorisés de §25 le cas échéant ; (4) si Avoid Predicted Defeat activé, prédire le combat sur un état isolé ; (5) si la prédiction annonce une défaite, effectuer une retraite normale ; sinon continuer. En V1.4.0, les étapes de potion automatique sont inexistantes. Le seuil PV est évalué avant toute nouvelle salle, trésor compris, conformément à la priorité de retrait ; la prédiction est uniquement applicable aux combats. Les deux conditions sont indépendantes : l'une peut être cochée sans l'autre. Le retrait sécurise les gains selon les règles normales.

Prédiction :

- Réutiliser le moteur de combat déterministe existant et ses formules exactes (stats effectives, PV courants, équipement, talents, buffs, boss, ordre des attaques simultanées, passifs d'ennemis et première attaque, minimum de dégâts). Créer l'état de début de combat tel qu'il serait réellement créé, puis le faire avancer jusqu'à victoire ou défaite. Utiliser une fonction pure sans store, timers React, journal réel, sauvegarde, XP, loot ou achats ; aucun tirage de loot. Ne pas copier le moteur avec une seconde formule approximative. La vitesse d'affichage n'affecte pas le résultat prédit.
- Ne pas réutiliser l'état de fin du combat précédent ni laisser une simulation consommer des états ou effets réels. Ne prédire que le prochain ennemi déjà généré connu du système, pas toutes les salles futures.
- Quand la prédiction échoue à terminer (garde de sécurité contre boucle infinie, état invalide, ennemi inconnu ou erreur), signaler Prediction Unavailable et désarmer l'automatisation à la transition ; ne jamais avancer de manière risquée par défaut. Les actions manuelles restent possibles.
- Pour le lancement d'une expédition explicitement automatisée, vérifier la prédiction du premier combat avant de lancer celui-ci, avec PV maximum et état effectivement prévu ; si elle est perdante ou invalide, refuser le départ automatique et revenir à la sélection du donjon (sans gains, perte ou retraite fictive). Générer une fois les salles pour cette tentative, utiliser la même première rencontre pour le contrôle et le démarrage effectif si accepté. Le cas §25 avec buffs d'entrée est détaillé dans ce chapitre.
- Afficher Predicted Victory / Predicted Defeat ou Prediction Unavailable pour le combat évalué, et la cause d'une retraite automatique (Low Health, Predicted Defeat). Ne pas présenter ces indications comme un nouveau système de probabilités. Ne pas annoncer une prédiction exacte si le moteur ne garantit pas la même initialisation.

### 24.6. Onglet inactif et temps réel

Modifier la règle de pause historique uniquement pour l'expédition personnelle explicitement automatisée et éligible. Tant que le même document reste ouvert, le moteur doit progresser malgré le masquage de l'onglet. Une expédition manuelle reste suspendue lorsque la page est masquée, sans rattrapage.

- Utiliser une horloge monotone de session et le moteur/scheduler existant ; avancer selon le temps réel écoulé et la vitesse de combat déjà débloquée, pas au nombre de frames ou callbacks. Traiter les actions dues dans l'ordre chronologique, en conservant les transitions de salle d'une seconde en temps réel. Si des callbacks sont retardés, traiter les échéances lors de la reprise du document encore vivant, par lots bornés si nécessaire, sans dupliquer les attaques, les fins de salle et récompenses.
- Arrêter la consommation d'un delta à chaque étape terminale s'il n'existe pas d'étape suivante automatisée autorisée. En mode manuel, ne pas appliquer le delta de masquage à une action personnelle ; lors d'un changement de mode ou vitesse, traiter l'intervalle écoulé avec les réglages précédents puis repartir de l'instant courant.
- Ne pas mélanger le temps simulé personnel avec l'horloge persistante de guilde. Le combat ne doit pas réactiver une mission guilde ni réutiliser son rattrapage hors ligne. Un seul écrivain actif par sauvegarde ; exclure les mutations concurrentes.
- Si le navigateur ferme/détruit le document ou si le jeu est rechargé, aucune session personnelle ne reprend. Ne pas prétendre que le navigateur peut continuer à exécuter JavaScript pendant sa fermeture.

### 24.7. Interface et sauvegarde

Ajouter une zone Automation accessible depuis Exploration (lien ou panneau de configuration global ; prendre en compte le système de navigation réel), et indiquer les réglages actifs sur l'écran de combat/inter-salles. Conserver Town et navbar existants. Utiliser les couleurs dark fantasy, icônes Lucide, boutons accessibles et raisons de verrouillage. Afficher Manual / Auto, Auto Advance, Auto Retreat, HP threshold et Avoid Predicted Defeat, prérequis de talent, et éligibilité du donjon. Sans talent, afficher les options désactivées et leur prérequis. Le mode en cours est apparent et Stop Automation est accessible en combat et inter-salles. Ne pas créer un écran de statistiques de session de répétition avant §26.

Persister les nouveaux achats de talent et préférences dans le schéma versionné validé Zod et la file de sauvegardes existante, sans changer la clé AES. Migration : préférences par défaut désactivées ; conserver tous les talents, points, équipements, progression, guilde et inventaires. Des préférences sans talent acquis ne peuvent produire aucune action. Une migration ne donne pas les nouveaux talents ni ne rend de points.

### 24.8. Critères de validation

- [ ] Les deux talents sont accessibles après Swift Expeditions II pour 1 point chacun, sans perturber Scavenger / Gold Hunter ni les 58 talents existants.
- [ ] Les préférences sont globales, sauvegardées mais jamais activées spontanément au lancement.
- [ ] Réglages verrouillés sans talent ; impossible d'automatiser un donjon non terminé même par une action métier directe.
- [ ] Mode manuel intact ; démarrage automatisé volontaire ; passage exactement une fois après 1 seconde, y compris les trésors.
- [ ] Seuil PV inclusif et prédiction indépendants ; retraite normale sécurise les gains. Comparer les prédictions aux combats réels (boss, passifs, talents, buffs manuels, égalité d'attaques). Aucune simulation ne produit de gains ni d'effet réel.
- [ ] Un départ prédit perdant ne lance pas une expédition automatique et ne génère pas de retrait ou récompense fictifs.
- [ ] Stop Automation reprend la main sans abandon ni perte ; fin d'expédition affiche le bilan et un Return to Town.
- [ ] L'onglet inactif progresse en mode auto, pas en manuel ; aucune progression après fermeture/rechargement ; la guilde reste indépendante.
- [ ] Les anciennes sauvegardes, buffs, talents, inventaires et expéditions manuelles fonctionnent ; aucune récompense double.
- [ ] Build sans erreur. Pas d'Auto Potion, Auto Repeat, vente, collecte ni restock automatique dans ce lot.

---

## 25. V1.4.1 — Auto Consumables (historique, implémentée et validée)

### 25.1. Talents et préférences

Ajouter Field Medic (prérequis Safe Passage) et Battle Preparation (prérequis Field Medic) à la chaîne §24.2. Aucun nouveau consommable ni changement de prix, de boost ou de soin. Les réglages sont globaux, sauvegardés ; même en possession du talent ils ne s'activent pas automatiquement.

| Préférence | Valeurs | Défaut |
|---|---|---|
| Auto Healing Potion | booléen | false |
| Healing HP Threshold | 10–90 %, pas 5 % | 50 % |
| Healing Potion Type | health-potion / greater-health-potion / superior-health-potion | health-potion |
| Auto Attack Potion | Disabled / Expedition Start / Before Boss | Disabled |
| Auto Defense Potion | Disabled / Expedition Start / Before Boss | Disabled |

Les modes d'attaque et défense sont indépendants. Un seul type de soin autorisé, choisi par le joueur. Pas de remplacement automatique par un autre type. Les options de type non débloquées sont clairement expliquées, et aucun achat ni utilisation ne contourne l'inventaire réel ou les prérequis du consommable. Appliquer les validations existantes.

### 25.2. Soin automatique

Uniquement en conduite auto armée, pendant une transition après résolution d'une salle, avant toute nouvelle rencontre ou décision de Safe Passage. Si Field Medic acquis, Auto Healing Potion activé, joueur vivant, PV manquants et 100 × currentHP <= HealingThreshold × maxHP, tenter de consommer exactement une unité du type sélectionné. Soin calculé comme §15.6 (Potion Mastery, plafonnement aux PV manquants), retrait définitif du stock et sauvegarde via l'action métier existante.

Une seule tentative de potion de soin par transition (identifiant d'expédition + salle), même si les PV après soin restent sous le seuil. Ne pas boucler jusqu'au seuil ni jusqu'aux PV maximum, ne pas déclencher sur le rendu React. Si pas de stock ou action refusée, afficher une indication utile et poursuivre l'évaluation de Safe Passage sans achat automatique ni remplacement. Pas de soin pendant combat, à 0 PV, après fin d'expédition, ou au départ à PV maximum.

### 25.3. Buffs et préparation du premier combat

Attack Potion et Defense Potion conservent leurs effets de §15.6, leur portée et leur non-cumul. Battle Preparation autorise les consommations automatiques uniquement dans une conduite auto éligible et armée :

- Disabled : jamais de consommation automatique.
- Expedition Start : préparer l'effet avant le premier combat uniquement.
- Before Boss : préparer l'effet à la transition précédant la salle du boss, une seule fois.
- Si le buff du même type est déjà actif, ne pas consommer une seconde unité ; si indisponible, poursuivre sans ce buff et indiquer l'absence. Les deux types peuvent coexister. Chaque tentative est protégée par la phase correspondante.

Exception à la règle V1.2 de consommation seulement entre les salles : ajouter une phase technique de préparation après création de l'expédition (et enregistrement de son marqueur), avant le premier démarrage de combat, uniquement pour les buffs Expedition Start automatisés. Pas de nouvelle phase accessible pour consommer librement en ville, ni de potion pendant le combat. Les buffs consommés suivent le cycle de vie normal de l'expédition et disparaissent à toute fin ou abandon ; aucune restitution. Attendre la sauvegarde du marqueur et des consommations avant le combat. Ne pas lancer deux fois ce premier combat.

Lors d'un départ automatisé, construire le plan de buffs réellement disponibles sur l'état initial et effectuer, si activée, la prédiction sur une copie avec les buffs planifiés avant de consommer quoi que ce soit. Si refus de départ, consommer zéro potion. Si départ accepté, créer l'expédition avec la même première rencontre, appliquer les consommations et lancer le combat après validation. Si une action échoue et rend la prévision caduque, recalculer la situation réelle avant tout combat automatisé ; sinon désarmer par sécurité.

À une transition ordinaire : soin réel une fois → seuil PV de retrait → plan des buffs Before Boss réellement disponibles → prédiction avec buffs prévus → consommation réelle des buffs seulement si l'avance est autorisée → démarrage de la rencontre. Pour un seuil PV déclenché, ne pas dépenser de buff supplémentaire. Un soin déjà consommé reste consommé même si une retraite s'ensuit. Pas d'effet de potion simulé sur l'état réel au moment de la prédiction.

### 25.4. Interface, sauvegarde, validation

Ajouter au panneau Automation la section Consumables avec seuil lisible, type de soin autorisé, et sélecteurs séparés Attack Potion et Defense Potion. Afficher les stocks réels, indicateurs de buff, consommation et PV effectivement restaurés. Les options verrouillées expliquent leur talent. Les potions manuelles restent accessibles selon les règles normales en désarmant l'automatisation si une action concurrente était programmée.

Migration : nouveaux réglages désactivés et aucun effet actif ajouté. Ne pas effacer l'inventaire ni les préférences §24. Les consommations utilisent les sauvegardes existantes. Les marqueurs temporaires de tentative par transition ne reprennent pas après rechargement.

- [ ] Deux nouveaux talents, chaîne et coûts exacts, aucune modification des anciens.
- [ ] Soin uniquement au seuil configuré, du type sélectionné, une unité maximum par transition ; respect Potion Mastery.
- [ ] Type sans stock : aucun autre type consommé, pas d'achat et aucun blocage ; seuil de retraite/prediction restent cohérents.
- [ ] Buffs d'entrée et de boss activés selon les réglages distincts, pas de cumul même type ni consommation en combat.
- [ ] Marqueur de départ et consommation sauvegardés avant le premier combat, aucun départ dupliqué.
- [ ] Prédiction tient compte des buffs réellement planifiés ; si départ refusé, pas de consommation.
- [ ] Fin/abandon effacent les buffs sans restituer les potions. Les modes manuels restent normaux.
- [ ] Les nouveaux réglages sont persistants ; ancien save intact ; build sans erreur. Pas encore d'auto-repeat ni d'achats automatiques.

---

## 26. V1.4.2 — Auto Expedition (historique, implémentée et validée)

### 26.1. Talent, paramètres et démarrage

Ajouter Endless Expeditions (prérequis Battle Preparation, coût 1 point). Il débloque la répétition d'un même donjon personnellement terminé et l'affichage d'une session de farm. Auto Advance doit être acquis et activé, Repeat Expedition activé, et le départ de session confirmé depuis Exploration. Réutiliser la configuration globale. Aucun démarrage automatique à l'ouverture du jeu.

| Préférence | Valeurs | Défaut |
|---|---|---|
| Repeat Expedition | booléen | false |
| Repeat Mode | Limited / Unlimited | Limited |
| Expedition Limit | entier 1–1 000 | 10 |
| Retreat Limit | entier 1–1 000 | 3 |

Le joueur peut choisir Unlimited, mais la limite de retraites et l'arrêt à la première défaite restent toujours actifs en session de répétition. Lire et figer ces limites au démarrage de la session ; une modification ultérieure s'applique à la prochaine session. Les autres paramètres d'automatisation restent les réglages globaux, les changements en cours désarment l'auto s'ils interfèrent avec une transition (§24).

Une session ne change jamais de donjon automatiquement. Enregistrer en mémoire un ID de session unique, donjon, heure de début monotone, compteur d'expéditions effectivement terminées (victoire, retraite, défaite), victoires, retraites, défaites, Gold d'expéditions sécurisé, XP personnelle, loot sécurisé agrégé par ID et potions consommées. Les compteurs de session ne doivent pas être mélangés avec les gains de guilde ni avec des actions antérieures. Le temps affiché est réel, pas multiplié par Combat Speed. Les statistiques de session sont temporaires et informatives, pas des ressources.

### 26.2. Cycle et arrêts

- Chaque expédition part selon le chemin de départ existant (PV restaurés en ville, nouvelles salles générées une seule fois, buffs neufs, marqueur et sauvegarde). Toutes les missions gardent leur mécanique de combat et risques. Aucune victoire synthétique ni suppression de la sauvegarde entre runs.
- À chaque issue, finaliser exactement une fois le résultat et les ressources, effacer le marqueur actif et sauvegarder avant toute relance. Mettre à jour les compteurs une seule fois par ID d'expédition. Appliquer §27 lorsqu'il sera développé.
- Respecter le retour logique vers la ville, les PV maximum et le bilan de mission. Pendant une session active, afficher le résultat et un compte à rebours de relance de 2 secondes de temps réel, avec Stop Automation accessible. À l'échéance, après retour vers Town (ou état de ville métier équivalent), lancer exactement une nouvelle expédition du même donjon si toutes les conditions sont encore satisfaites. Ne pas nécessiter de simuler un clic sur Return to Town ; réutiliser la logique de retour. Si arrêt, aucun départ, conserver le bilan et son bouton Return to Town.
- Arrêt impératif à la première défaite, lorsque le nombre total de retraites (non consécutives) depuis le début de la session atteint Retreat Limit, ou lorsque le nombre total d'expéditions terminées atteint Expedition Limit en mode Limited. Toute issue effectivement finalisée consomme une unité de la limite ; un départ refusé n'est pas une expédition terminée et arrête immédiatement la session sans réessai.
- Arrêt immédiat sur demande Stop Automation, retraite manuelle, intervention manuelle conflictuelle, perte d'éligibilité, action métier invalide, prédiction indisponible, échec de sauvegarde ou refus de départ. Stop pendant un combat désarme la session, le combat personnel en cours continue en manuel et conserve son résultat réel ; aucun nouveau départ. Stop pendant la relance annule la minuterie. Ne pas confondre arrêt de session et abandon d'une expédition.
- Aucun mode auto ne peut restaurer une session après rechargement, fermeture, import ou reset. Conserver les préférences seulement. Respecter la progression en arrière-plan du même document (§24) et les limites dans l'ordre chronologique (ne pas ignorer les arrêts lors d'un rattrapage de callbacks). Ne jamais boucler immédiatement sur un résultat refusé.

### 26.3. Interface et validation

Afficher la section Repeat Expedition, choix Limited / Unlimited, quantité limite, limite cumulative de retraites, et le bouton de démarrage explicite pour un donjon éligible. Une session active présente donjon, temps réel, compteur terminé/limite ou ∞, victoires, retraites, défaites, Gold sécurisé, XP, potions utilisées et Stop Automation ; les gains différés de guilde ne gonflent pas ces statistiques. Afficher la raison de fin de session et le dernier bilan si applicable, sans modifier les ressources quand le joueur ferme ce résumé. Sur mobile garder des compteurs lisibles.

Sauvegarder les réglages, pas un bail de session automatique ni ses échéances. Les ressources et résultats métier déjà sauvegardés persistent normalement. Une ancienne partie reçoit les options désactivées; aucun auto-départ.

- [ ] Talent Endless Expeditions acquis selon la chaîne, prix 1 point.
- [ ] Répétition Limited / Unlimited avec limites validées ; nouvelle session explicitement lancée.
- [ ] Chaque run génère ses propres salles, guérit au retour, finalise ses gains une seule fois ; délai de relance 2 s et bouton Stop fonctionnel.
- [ ] Première défaite arrête ; les retraites cumulées (y compris non consécutives) atteignant la limite arrêtent ; limite de missions correcte pour toutes issues.
- [ ] Une prédiction perdante au départ ou une erreur arrête sans départ fantôme ni boucle.
- [ ] Interruptions manuelles reprennent les commandes et suppriment la relance, sans abandon implicite.
- [ ] Statistiques agrégées cohérentes et distinctes des gains de guilde ; fonctionnement document masqué, pas de reprise personnelle hors ligne.
- [ ] Sauvegarde compatible, build sans erreur. Les transactions économiques automatiques n'existent pas encore.

---

## 27. V1.4.3 — Economy Automation (historique, implémentée et validée)

### 27.1. Talents et réglages

Ajouter Loot Trader, Stockkeeper et Guild Steward suivant la chaîne §24.2, chacun coûtant un point. Trois interrupteurs globaux indépendants, désactivés par défaut : Auto Sell Loot (Loot Trader), Auto Restock Potions (Stockkeeper), Auto Claim Guild Rewards (Guild Steward). Ces actions économiques peuvent être activées pour les retours d'expéditions manuelles ou automatiques ; ne pas exiger d'automatiser un donjon pour automatiser la gestion en ville. Elles sont exécutées uniquement après une issue définitive d'expédition personnelle (retraite, défaite, victoire) quand son règlement métier a ramené les ressources et PV en ville. Un simple clic Back to Town depuis un sous-menu, une nouvelle partie, un chargement, l'abandon traité au chargement, une importation ou le résumé hors ligne ne sont pas un nouveau retour éligible. N'effectuer aucune transaction en combat, ni en boucle permanente, ni hors ligne.

### 27.2. Ordre des transactions et idempotence

Après finalisation des récompenses personnelles et avant toute éventuelle relance §26, exécuter exactement une fois, par ID unique de retour éligible :

1. Sécuriser les récompenses personnelles selon les règles existantes (retraite/victoire : gains temporaires transférés ; défaite : loot et Gold temporaires perdus ; XP personnelle déjà créditée selon le moteur).
2. Si Guild Steward acquis, Auto Claim activé et guilde fondée, utiliser Claim All sur les gains terminés déjà dus à cet instant. Créditer Gold net, XP joueur, loot ; aucun nouveau salaire ni redistribution des missions. Une guilde non fondée ou solde vide n'entraîne aucun crédit. Les missions salariées et leur propre XP continuent indépendamment.
3. Si Loot Trader acquis et Auto Sell activé, revendre uniquement les nouveaux loots ordinaires sécurisés par la finalisation personnelle de ce retour et par l'Auto Claim de ce même retour (voir §27.3). Ne pas vendre automatiquement le stock ancien ni un objet réclamé manuellement à une autre occasion.
4. Si Stockkeeper acquis et Auto Restock activé, compléter les potions choisies selon les règles de §27.4.
5. Finaliser et sauvegarder le résultat. Puis laisser le joueur lire le bilan et retourner au hub, ou autoriser une nouvelle expédition si §26 l'autorise.

Exécuter les actions dans la logique métier centrale, pas lors du montage de Town ou du clic Return to Town. Agréger explicitement les deltas de loot réellement reçus dans la transaction, isoler les ressources déjà possédées ; ne pas utiliser l'intégralité du contenu de l'inventaire. Empêcher l'accès à une transaction concurrente durant ce pipeline. Utiliser une écriture logique sérialisée et atomique du règlement + effets économiques si compatible avec l'architecture ; sinon persister un identifiant de retour et les étapes déjà appliquées avec leurs effets et débits, sans jamais rejouer une étape commise. Gérer les erreurs en arrêtant toute relance, sans dupliquer les transferts, ventes ou achats. Un chargement ne déclenche pas une nouvelle conduite ou un nouveau pipeline ; une transaction déjà commise demeure acquise. Un échec ne permet pas de multiplier les ressources.

### 27.3. Auto Sell : vente des nouveaux loots ordinaires

Ne vendre que les quantités nouvellement sécurisées et effectivement présentes dans l'inventaire, pour les IDs de catégorie loot ordinaire éligibles. Les objets exclusifs de boss sont protégés : Matriarch's Fang, Goblin Chief Brooch, Deepstone Heart, Warden's Crown, et tout futur loot exclusif de boss. Utiliser les IDs existants et une métadonnée déclarative de protection/exclusivité des définitions (ou règle centrale issue de leurs tables boss) ; ne pas se baser sur le texte affiché, une liste de noms traduits ni sur la rareté cosmétique. Les quantités anciennes du même ID restent en stock. Ne jamais vendre d'équipement, de potion, d'objet unique protégé ou de loot temporaire non sécurisé. Si un futur objet a un statut inconnu, privilégier la conservation tant que la définition n'est pas correctement classée.

Réutiliser le système de vente de loot du marchand : prix de base, bonus Appraiser, arrondi inférieur une seule fois sur la somme de cette transaction de vente groupée. Les commissions des explorateurs ont déjà été débitées à la résolution de leurs missions, elles ne sont pas recalculées. Exemple : stock ancien de 10 dents de rat, nouvelle expédition +2, Auto Claim +3, Auto Sell vend exactement 5 dents et laisse 10 en stock. Un trophée de boss nouvellement obtenu reste en inventaire.

La valeur affichée dans le bilan e.g. Auto Sell · +X Gold doit être celle effectivement créditée. Distinction claire entre loot sécurisé, quantité vendue automatiquement et loot conservé ; ne pas compter la valeur de vente deux fois dans les revenus.

### 27.4. Auto Restock : réapprovisionnement réglementé

Configuration globale avec réserve de Gold et cible par type de potion, aucun achat automatique d'équipement. Le joueur choisit indépendamment les types autorisés, leurs quantités cibles et le solde de Gold à ne jamais dépasser à la baisse.

| Préférence | Valeur initiale |
|---|---:|
| Minimum Gold Reserve | 500 Gold |
| Health Potion target | 20 |
| Greater Health Potion target | 10 |
| Superior Health Potion target | 5 |
| Attack Potion target | 5 |
| Defense Potion target | 5 |

Chaque type est désactivé par défaut, indépendamment de la cible. Les quantités cibles sont des entiers 0–9 999 ; réserve entière non négative dans les bornes numériques sûres et compatibles avec le moteur. Ces bornes et défauts sont des conventions d'interface, pas une limitation de la capacité réelle de l'inventaire.

Traiter dans l'ordre affiché : Health, Greater, Superior, Attack, Defense. Pour chaque potion autorisée et débloquée :

```text
Missing = max(0, TargetQuantity - CurrentStock)
Budget = max(0, CurrentGold - MinimumGoldReserve)
Affordable = floor(Budget / EffectiveMerchantPrice)
QuantityToBuy = min(Missing, Affordable)
```

Réutiliser les prix effectifs du marchand et le talent Herbalist (§15.6), les verrous et les actions métier d'achat. Si le prix est invalide ou non positif, le consommable inconnu ou verrouillé, ignorer et signaler sans débiter. Acheter la quantité autorisée, même si elle est inférieure à la cible ; recalculer le budget avant le type suivant. Ne jamais vendre un autre objet pour atteindre une cible, ne jamais acheter au-delà du stock manquant ni sous la réserve. Si le Gold disponible était déjà sous la réserve, ne rien acheter. Le stock existant au-dessus de la cible est conservé. Pas de réapprovisionnement à chaque consommation dans un donjon, uniquement lors du pipeline de retour. Ne pas acheter au démarrage d'une nouvelle partie ou d'une session sans retour préalable.

### 27.5. Interface, sauvegarde et validation

Ajouter une section Economy aux réglages Automation : interrupteurs, talent requis, Auto Sell avec mention « New ordinary loot only; boss loot is kept », Auto Restock avec cibles et réserve, Auto Claim activé ou désactivé. Montrer les consommables verrouillés et leurs prix effectifs. Les trois interrupteurs ne sont pas liés à Auto Advance ou Repeat Expedition. Sur chaque résumé de retour, afficher les transactions réellement réalisées (claim net / XP / loot, montant et quantités vendus, potions achetées et coût, solde final). Dans la session de farm, ne pas attribuer automatiquement les revenus collectifs de guilde au compteur de gains personnels ; identifier les flux économiques séparément.

Persister les réglages et états transactionnels nécessaires au mécanisme de sauvegarde choisi ; les nouvelles options commencent désactivées lors d'une migration. Préserver la sauvegarde de guilde et son horloge §22. Aucune nouvelle source de progression hors ligne personnelle ou de collecte économique hors ligne.

- [ ] Les trois talents s'ajoutent à la chaîne existante, 66 talents au total et 24 dans Exploration.
- [ ] Auto Claim se déclenche au retour réel seulement, une fois, avec Gold net, XP et loot corrects. Aucun transfert automatique au chargement ou en simple navigation.
- [ ] Auto Sell vend seulement les quantités nouvelles ordinaires du retour personnel et de l'Auto Claim, laisse tout ancien stock et tout trophée de boss, respecte Appraiser.
- [ ] Auto Restock respecte type activé, cible, déblocage, prix Herbalist, priorité et réserve de Gold ; aucun achat en combat, ni achat d'équipement.
- [ ] Ordre Claim → Sell → Restock après sécurisation du résultat, puis relance éventuelle ; si une option est désactivée, les autres continuent indépendamment.
- [ ] Défaite ne sécurise pas de loot personnel perdu ; les éventuels gains de guilde peuvent toujours être collectés selon le réglage de retour.
- [ ] Recharger/cliquer deux fois/scheduler en retard ne répète pas les transferts, ventes et achats ; pas de reprise de session personnelle.
- [ ] Sauvegarde, export/import/reset, anciennes données, mode manuel et guilde hors ligne inchangés. Build sans erreur.

---

## 28. Synthèse et ordre de développement V1.4

1. **V1.4.0 — Auto Exploration** : §24 seul. Deux nouveaux talents, configuration globale, Auto Advance, Safe Passage, éligibilité et arrière-plan personnel automatisé.
2. **V1.4.1 — Auto Consumables** : §25 après validation de §24. Deux talents, soin unique entre les salles, buffs de départ/boss, prédiction avec les effets prévus.
3. **V1.4.2 — Auto Expedition** : §26 après validation de §25. Un talent, session de farm, répétition limitée/illimitée et limites d'arrêt.
4. **V1.4.3 — Economy Automation** : §27 après validation de §26. Trois talents, pipeline de retour et réglages économiques.
5. Playtest complet en manuel, semi-auto, répétition, arrière-plan et sauvegarde migrée. Observer les risques réels de farm, rendement actif/passif, inflation, intérêt de la découverte personnelle et de la guilde. Ajuster uniquement après retours du joueur.

Les paramètres chiffrés d'interface non explicitement décidés (seuils par défaut, plage 1–1 000, délai de répétition 2 s, cibles initiales, réserve 500, ordre des achats) sont des conventions initiales de ce document, modifiables selon playtest ; aucun changement des statistiques du contenu V1.0–V1.3. Les paramètres et déblocages restent facultatifs.

Consignes transversales §23.2 inchangées : lire les fichiers réels et ce document avant de modifier, préserver les saves, ne pas remplacer les moteurs métier par des copies, aucune nouvelle dépendance, aucun backend, pas de tests automatisés demandés, pas de commit/push sans demande. Vérifier `npm.cmd run build` sous Windows à chaque lot et signaler tout point incomplet.

| Version | Objectif | Statut |
|---|---|---|
| V1.3.3 | Guild Expansion complète / Offline Progression | Validée |
| V1.4 | Advanced Automation | Implémentée et validée |
| V1.5 | World Expansion : rééquilibrage, contenu, forge et talents | Spécifiée aux §29–35 |
| V1.6 | Visual & UX Overhaul | Proposition |
| V2.0 | Late Game : boss légendaires, gestion avancée, progression long terme | Proposition |

Historiquement, la simulation personnelle hors ligne ne fait pas partie de la V1.4. Le joueur doit toujours personnellement terminer chaque nouveau donjon avant de pouvoir l'automatiser ou d'y affecter un salarié. Aucune nouvelle table de rencontre, équipement, monnaie ou système de prestige n'est requis.


---

## 29. V1.5.0 — Economy Rebalance

### 29.1. Constat et objectifs validés

Playtest du joueur : PC éteint pendant environ neuf heures, uniquement les missions hors ligne de la guilde actives. Plus de 100 000 Gold et 41 points de talent récupérés ; cela a suffi à rendre le contenu V1.4 trivial. Il ne s'agit pas d'une mesure contrôlée du rendement de chaque donjon. Objectif : réduire fortement la rente hors ligne, renforcer la valeur de l'exploration personnelle et étendre les dépenses utiles. Pas de suppression des acquis.

- Missions de guilde : durée nominale ×3, joueur conserve **20 % du Gold direct, 20 % du loot, 10 % de l'XP joueur**. L'Explorer XP individuelle, les niveaux 1–10, les quatre améliorations collectives, les primes de vitesse et les conditions d'éligibilité restent inchangés.
- Conservation de la limite hors ligne de 24 h. Aucune progression personnelle hors ligne.
- Exploration personnelle, manuelle ou automatisée : mêmes récompenses (100 %), risques et règles de sécurisation. Mesurer séparément avant tout éventuel nerf.
- Prosperity et Wisdom : passer les effets historiques de +1 fixe à +1 % par rang. IDs, coûts et talents déjà achetés intacts. Les nouveaux rangs arrivent au §32.
- Déplacer la fondation après le cinquième donjon, prix 5 000 Gold, **seulement lors de la mise à disposition effective d'Emberfall Keep et de l'équipement du palier 5** (§30–31). Dans le présent lot, le seuil historique Abandoned Mines/500 Gold reste opérationnel. Les guildes déjà fondées gardent leurs droits, aucune refacturation.
- Capacité : deux places gratuites à la fondation, places supplémentaires avec coût progressif et plafond de progression. Implémentation au présent lot, y compris anciennes guildes.

### 29.2. Durées, répartition des gains et ordre des opérations

| Donjon | Ancienne durée nominale | Nouvelle durée nominale |
|---|---:|---:|
| Rat Nest | 2 min | 6 min |
| Forgotten Caverns | 5 min | 15 min |
| Abandoned Mines | 8 min | 24 min |
| Sunken Crypt | 12 min | 36 min |

Les tables brutes des quatre donjons (§16.5) ne changent pas. Les tables des rangs 5–10 sont au §30.5. Durée réelle = durée nominale / EffectiveSpeed, arrondie selon la règle actuelle. Ne pas multiplier une durée déjà migrée.

Pour toute nouvelle mission résolue :
1. Tirer les récompenses brutes via les tables existantes.
2. Appliquer les bonus collectifs et individuels **comme en V1.3**, y compris les arrondis de loot par ID (et agréger les doublons). Obtenir des entiers DirectGold, PlayerXp et q par loot (valeurs brutes après bonus).
3. Part joueur : Gold = arrondi probabiliste de DirectGold / 5 ; XP = arrondi probabiliste de PlayerXp / 10 ; par ID de loot, quantité = arrondi probabiliste de q / 5. Les jetons aléatoires sont tirés une fois, uniquement pendant la résolution métier. Pour un numérateur entier n et un dénominateur d : quotient floor(n/d), ajouter une unité si randomInteger(0,d-1) < n % d. Si reste nul, aucun tirage. Ainsi un objet unique a 20 % de chance d'être remis au joueur, et cinq objets donnent exactement un. La moyenne sur de nombreuses missions respecte les taux, sans fractions d'objet ni disparition systématique des petites récompenses.
4. Mettre uniquement ces parts nettes dans le solde de gains en attente. L'explorateur conserve le reste. Supprimer l'ancienne déduction de 10 % de la valeur combinée du Gold et du loot ; ne jamais débiter le portefeuille, ni appliquer une seconde commission à la collecte. Le Gold retenu = brut − net ; idem par objet et XP. Le terme Salary/Commission peut être remplacé par « Player share » et « Guild retained share » ; ne pas présenter du loot retenu comme un débit réel en Gold. Ne pas toucher aux historiques déjà enregistrés.
5. Créditer l'Explorer XP fixe (100 %), puis les niveaux et la durée de la prochaine mission. Fonction commune au scheduler en ligne et hors ligne. Les gains persistés sont collectés une seule fois, manuellement, au renvoi, ou via Guild Steward. Pas de jet au rendu, à la collecte, à la revente ou au rechargement.

Exemple : après bonus, 100 Gold, 5 unités d'un loot, 40 XP joueur → 20 Gold, 1 unité, 4 XP joueur. Aucune modification du montant fixe d'Explorer XP. Appraiser s'applique lors de la revente du loot effectivement reçu, pas sur la part retenue. Sans variation de vitesse, le rendement attendu par heure à configuration identique devient environ 1/15 de l'ancien **brut** Gold/loot et 1/30 de l'ancienne XP (les anciennes commissions sur les valeurs combinées empêchent une comparaison exacte des Gold nets par ce simple ratio).

### 29.3. Places de recrutement

- Plafond déblocable = 2 × nombre de donjons distincts terminés personnellement. Maximum 20 à dix donjons. Fondation normale après rang 5 : plafond 10, deux places achetées incluses gratuitement. L'ancien seuil provisoire de fondation après rang 3 garde plafond 6 et deux places gratuites. Une victoire répétée ne change pas le plafond.
- Persister le nombre de places déjà ouvertes (entier). Capacity = min(plafond, places ouvertes), sauf sauvegarde héritée préservant les droits déjà acquis ci-dessous. Le recrutement vérifie à la fois un siège disponible et les conditions existantes ; renvoi libère un siège mais ne rembourse ni son prix ni le recrutement.
- Le siège suivant, index absolu s à partir de 3, coûte 500 × (s − 2)² Gold. Une seule place par transaction. Vérifier en ville la guilde fondée, l'index, le plafond et le Gold, déduire et sauvegarder atomiquement. Le coût du candidat reste distinct.

| Place | Coût Gold |
| --- | --- |
| 3 | 500 |
| 4 | 2000 |
| 5 | 4500 |
| 6 | 8000 |
| 7 | 12500 |
| 8 | 18000 |
| 9 | 24500 |
| 10 | 32000 |
| 11 | 40500 |
| 12 | 50000 |
| 13 | 60500 |
| 14 | 72000 |
| 15 | 84500 |
| 16 | 98000 |
| 17 | 112500 |
| 18 | 128000 |
| 19 | 144500 |
| 20 | 162000 |


Ouvrir les 18 places payantes coûte 1 054 500 Gold au total. Pour une guilde héritée déjà fondée, conserver gratuitement au minimum sa capacité auparavant acquise (2 × nombre de donjons terminés au chargement sous V1.4), ainsi que tous les recrutés, missions, offres et améliorations. Pas de coût rétroactif ; les places héritées restent ouvertes après un renvoi. Pour une sauvegarde sans guilde fondée, initialiser les deux places incluses au moment de la fondation. Ne pas accorder à nouveau de sièges gratuits lors d'une seconde migration.

Interface Guild : afficher « Recruited: N / Open slots », « Unlockable slots: C », « Unlock next slot — X Gold » avec raison si indisponible. Le modal de recrutement et la génération des candidats conservent §19, y compris le renouvellement payant. Afficher la durée réelle, les quantités nettes collectables et les parts 20 % / 20 % / 10 %. Distinguer clairement Player XP d'Explorer XP.

### 29.4. Prosperity et Wisdom — calcul sans perte d'arrondi

À ce lot, 5 rangs de chaque, +1 point de pourcentage par rang. Ne pas ajouter de bonus fixe. Les anciens rangs et Gold Hunter (+20 % Gold) restent acquis. Appliquer uniquement aux récompenses de monstres (y compris les boss), pas aux trésors, missions de guilde, reventes ou XP des employés. En V1.5.3, ajouter les bonus avancés du §32 sur la même formule.

GoldPct = rangs Prosperity + bonus Gold Hunter (20 si acquis). XpPct = rangs Wisdom. Pour une récompense de base B et un bonus Pct, calculer N = B × (100 + Pct) + reste précédent (0–99) ; gain entier floor(N/100), nouveau reste N % 100. Le reste Gold est temporaire, propre à l'expédition et initialisé à 0 au départ ; en cas de défaite/abandon il disparaît, comme le Gold temporaire. Le reste XP est persistant pour le joueur ; les XP restent immédiatement gagnées, même en cas de défaite. Initialiser ce reste à 0 pour les anciennes sauvegardes. Calculer et appliquer une seule fois lors de la récompense effective, jamais lors d'une prévision ou d'un affichage. Les aperçus affichent le gain calculé sur le reste courant sans le modifier. Exemple : 10 victoires à 10 XP, Wisdom I (+1 %) ⇒ 101 XP au total. Avec Prosperity V et Gold Hunter, bonus Gold total +25 %, non multiplicatif ; 20 Gold base ⇒ 25 Gold si reste initial nul.

### 29.5. Migration et mesures

- Ajouter une version de schéma/une migration conforme à la sauvegarde réelle. Charger la version historique, migrer avant tout rattrapage hors ligne, valider, et sauvegarder avec le mécanisme chiffré existant. Ne pas réinitialiser ni rembourser Gold, XP, TP, talents, équipements, inventaire, trophées, niveaux, guilde, gains en attente, réglages ou anciens compteurs. Ne pas retraiter les gains déjà générés sous l'ancien régime.
- Missions actives : à l'instant de référence sauvegardé (guildProcessedAtMs ou équivalent réel), conserver la fraction accomplie f = clamp((référence − début)/ancienne durée, 0, 1). Recalculer début/fin avec la durée à la nouvelle règle et la même fraction. Une mission déjà intégralement échue mais non résolue à la référence doit être résolue une seule fois selon les nouvelles règles. Les missions Idle restent Idle. Puis rattraper le temps non encore traité sous le nouveau régime (limite 24 h historique), sans double crédit ni simuler l'intervalle exclu par le plafond. Exemple : 4 min sur une mission nominale de 8 déjà réalisées à la référence → 12 min sur 24 à vitesse identique. Un rechargement ultérieur sous le nouveau schéma ne redimensionne plus.
- Conserver les protections d'horloge, l'ordre chronologique des résolutions, les sauvegardes, la limitation à une session personnelle ouverte et le pipeline automatique §27. Si un champ ancien mélange commission économique et stats historiques, conserver ses valeurs et distinguer les nouveaux indicateurs.
- Indicateurs cumulatifs nouveaux à zéro à la migration : pour chaque source « Personal manual », « Personal auto », « Guild », total Gold direct sécurisé, valeur de base du loot sécurisé, XP joueur reçue. Aucune estimation rétroactive. À chaque gain personnel, étiqueter la source selon l'état auto armé au moment de la résolution ; XP créditer immédiatement avec le gain, Gold/loot compter uniquement au retour réussi/retraite via sous-totaux temporaires de l'expédition. Pour les expéditions mixtes, cette règle répartit par salle et évite d'attribuer deux fois un même gain. Sur défaite/abandon, supprimer les sous-totaux non sécurisés, conserver le compteur XP. Guilde : au Claim ou Dismiss, compter exactement la part réellement transférée, y compris anciens gains en attente réclamés après la migration. Les ventes et achats (y compris Auto Sell/Restock) ne recréditent pas ces mesures. La valeur de base est potentielle, pas du Gold réel. Afficher un écran/section « Income Statistics » simple en ville ou Settings, sans bouton de reset ; trois lignes et colonnes Direct Gold / Loot Value / Player XP. Garder les marqueurs de session auto et les réglages existants.
- Ne pas considérer les compteurs comme preuve anti-triche ni ajouter de télémétrie externe. Tout reste local.

### 29.6. Critères de validation

- Sauvegarde V1.4 chargée : tous les acquis et gains en attente intacts ; guilde héritée reste fondée, sièges hérités conservés.
- Une mission nouvelle des quatre tiers a exactement trois fois la durée de base précédente ; progression en ligne/hors ligne cohérente, XP employé inchangée.
- Test de répartition par exemples (dont cinq objets et 1 objet), aucun net négatif, aucun ancien salaire additionnel. Une collecte n'est jamais créditée deux fois.
- Simuler manuellement une absence et vérifier la limite 24 h, les missions poursuivies et le résumé hors ligne ; comparer les rendements sur une fenêtre connue. Pour les fractions probabilistes, valider sur plusieurs missions, pas sur un seul jet.
- Achats de places : deux incluses pour une nouvelle guilde, coût progressif, plafond, manque d'or, renvoi, sauvegarde puis rechargement.
- Prosperity/Wisdom historiques fonctionnent en pourcentages, accumulation des fractions, aucun effet sur la guilde ni bonus sur trésors.
- Combat/auto exploration et Auto Sell/Restock/Claim inchangés. Statistiques de revenus correctement séparées et sans double compte.
- Aucun nouveau donjon, objet, talent ou forge dans V1.5.0. Build existant réussi.

---

## 30. V1.5.1 — Dungeon Expansion

### 30.1. Progression et contenu

Six nouveaux donjons, 36 monstres (24 ordinaires, 6 miniboss, 6 boss finaux), soit 10 donjons et 50 monstres au total. Les quatre anciens restent exactement inchangés. L'accès exige la victoire personnelle au donjon immédiatement précédent. Tous les donjons visibles dès le départ. Aucun déblocage par la guilde ni première victoire automatisée. Les donjons 5–10 sont spécifiés ici mais le lot est mis à disposition conjointement avec les équipements §31 (sinon progression déséquilibrée). Durant le développement intermédiaire, ne pas publier de version jouable incomplète. À la disponibilité réelle du cinquième donjon et de son équipement, appliquer le nouveau seuil de fondation after Emberfall Keep / 5 000 Gold dans les mêmes règles et contrôles qu'en §29.


| Rang | ID | Donjon | Difficulté | Salles | Miniboss salle | Miniboss | Boss final | Prérequis |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | emberfall-keep | Emberfall Keep | Elite | 8 | 4 | Flame Herald | Ashen Commander | Sunken Crypt |
| 6 | venomroot-burrows | Venomroot Burrows | Elite | 8 | 4 | Brood Guardian | Venomroot Queen | Emberfall Keep |
| 7 | stormglass-sanctum | Stormglass Sanctum | Master | 9 | 5 | Tempest Knight | Stormglass Archon | Venomroot Burrows |
| 8 | the-hollow-citadel | The Hollow Citadel | Master | 9 | 5 | Hollow Champion | The Hollow King | Stormglass Sanctum |
| 9 | frostveil-bastion | Frostveil Bastion | Mythic | 10 | 5 | Winter Herald | Frostbound Colossus | The Hollow Citadel |
| 10 | duskspire-vault | Duskspire Vault | Mythic | 10 | 5 | Duskspire Champion | Dread Sovereign | Frostveil Bastion |

- **Emberfall Keep** — A fortress consumed by fire, where embers still burn within the armor of its fallen garrison.
- **Venomroot Burrows** — An underground labyrinth of poisonous roots and the creatures that guard their queen.
- **Stormglass Sanctum** — A crystalline sanctuary shattered by storms and guarded by living currents of lightning.
- **The Hollow Citadel** — An abandoned citadel whose silent soldiers still serve a throne without a heartbeat.
- **Frostveil Bastion** — A frozen stronghold where ancient guardians stand beneath an everlasting winter.
- **Duskspire Vault** — A sealed vault at the edge of darkness, ruled by a sovereign whose power refuses to fade.

### 30.2. Salles et génération

Pour chaque nouveau donjon, A/B/C/D sont les quatre monstres ordinaires listés dans l'ordre au §30.3, M le miniboss, F le boss final. T est Treasure. Chaque ligne de la table ci-dessous définit une distribution à 100 %, utilisée indépendamment au lancement. Les 8/9/10 salles n'incluent aucune salle supplémentaire. Le miniboss est garanti au milieu (salle 4 sur 8, 5 sur 9 ou 10), jamais remplacé par un trésor. La dernière salle est toujours F.


| Salle | 8 salles | 9 salles | 10 salles |
| --- | --- | --- | --- |
| 1 | A 100 | A 100 | A 100 |
| 2 | A 60, B 25, T 15 | A 60, B 25, T 15 | A 60, B 25, T 15 |
| 3 | B 65, C 20, T 15 | B 65, C 20, T 15 | B 65, C 20, T 15 |
| 4 | M 100 | B 50, C 35, T 15 | B 50, C 35, T 15 |
| 5 | C 65, D 20, T 15 | M 100 | M 100 |
| 6 | D 65, C 20, T 15 | C 65, D 20, T 15 | C 65, D 20, T 15 |
| 7 | D 80, C 10, T 10 | D 65, C 20, T 15 | D 60, C 25, T 15 |
| 8 | F 100 | D 80, C 10, T 10 | D 65, C 20, T 15 |
| 9 | — | F 100 | D 80, C 10, T 10 |
| 10 | — | — | F 100 |


Les miniboss sont des rencontres de combat intermédiaires : modèle déclaratif distinguant ordinary/miniboss/boss (ou propriété équivalente), pas de simulation parallèle. Le générateur et les validations imposent le boss final unique ; le miniboss ne marque jamais un donjon terminé et ne donne aucun trophée de boss final. Il utilise les mêmes cartes, HP persistants, journal et résolution. Après sa victoire, le joueur décide de poursuivre ou de partir. Il est traité comme rencontre ordinaire pour Veteran Guard et Second Wind ; Boss Hunter, Boss Ward, buffs automatiques Before Boss et condition de victoire ne concernent que le boss final. Affichage « Miniboss » distinct, icône Swords/Skull et accent ambre. La révélation progressive reste la même que les rencontres historiques ; ne pas dévoiler les tirages cachés.

### 30.3. Monstres : valeurs de départ pour le playtest

Les valeurs ci-dessous sont des paramètres initiaux, pas des résultats testés dans le moteur. Une simulation indicative isolée des boss (équipement premium, talents historiques max, potions disponibles, entrée à PV max) a permis de réduire préventivement l’ATQ des boss des rangs 7 et 8 ; elle ne remplace pas le playtest du parcours complet dans le moteur réel. Tous les intervalles en ms, Gold/XP avant talents ; toutes les valeurs entières. Les nouveaux passifs sont au §30.6. Conserver les statistiques anciennes. Chaque ligne définit un unique ID stable, un nom, des caractéristiques, le rôle et un seul passif éventuel. Les identifiants sont donnés explicitement pour le code.
#### Emberfall Keep

| ID | Nom | Rôle | PV | ATQ | DEF | Intervalle | Gold | XP | Passif |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ash-hound | Ash Hound | Ordinary | 200 | 48 | 23 | 2300 | 190 | 210 | frenzy |
| cinder-guard | Cinder Guard | Ordinary | 245 | 53 | 27 | 2600 | 230 | 250 | bone-armor |
| ember-mage | Ember Mage | Ordinary | 290 | 56 | 29 | 2100 | 260 | 280 | none |
| molten-sentinel | Molten Sentinel | Ordinary | 330 | 60 | 34 | 3000 | 310 | 340 | fortification |
| flame-herald | Flame Herald | Miniboss | 430 | 66 | 40 | 2700 | 520 | 560 | last-stand |
| ashen-commander | Ashen Commander | Boss | 560 | 74 | 44 | 3000 | 1000 | 1100 | last-stand |

#### Venomroot Burrows

| ID | Nom | Rôle | PV | ATQ | DEF | Intervalle | Gold | XP | Passif |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rootstalker | Rootstalker | Ordinary | 320 | 68 | 34 | 2200 | 440 | 340 | regeneration |
| venomfang-spider | Venomfang Spider | Ordinary | 385 | 76 | 41 | 2400 | 550 | 400 | poison-strike |
| blight-shaman | Blight Shaman | Ordinary | 410 | 80 | 43 | 2200 | 630 | 460 | none |
| thornback | Thornback | Ordinary | 470 | 85 | 49 | 3000 | 750 | 550 | fortification |
| brood-guardian | Brood Guardian | Miniboss | 610 | 94 | 55 | 2800 | 1250 | 900 | regeneration |
| venomroot-queen | Venomroot Queen | Boss | 820 | 105 | 60 | 3000 | 2400 | 1750 | poison-strike |

#### Stormglass Sanctum

| ID | Nom | Rôle | PV | ATQ | DEF | Intervalle | Gold | XP | Passif |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| storm-wisp | Storm Wisp | Ordinary | 470 | 96 | 47 | 2000 | 900 | 560 | frenzy |
| glass-sentinel | Glass Sentinel | Ordinary | 540 | 108 | 58 | 2700 | 1150 | 690 | bone-armor |
| thunder-acolyte | Thunder Acolyte | Ordinary | 600 | 112 | 65 | 2200 | 1350 | 780 | none |
| charged-construct | Charged Construct | Ordinary | 680 | 119 | 72 | 3100 | 1600 | 950 | crushing-blow |
| tempest-knight | Tempest Knight | Miniboss | 850 | 130 | 80 | 2900 | 2600 | 1450 | fortification |
| stormglass-archon | Stormglass Archon | Boss | 1180 | 135 | 84 | 3000 | 5200 | 2900 | crushing-blow |

#### The Hollow Citadel

| ID | Nom | Rôle | PV | ATQ | DEF | Intervalle | Gold | XP | Passif |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hollow-guard | Hollow Guard | Ordinary | 680 | 139 | 66 | 2300 | 2000 | 950 | none |
| pale-revenant | Pale Revenant | Ordinary | 780 | 151 | 82 | 2600 | 2450 | 1150 | life-drain |
| void-acolyte | Void Acolyte | Ordinary | 870 | 160 | 92 | 2200 | 2850 | 1350 | none |
| cursed-knight | Cursed Knight | Ordinary | 980 | 169 | 105 | 3000 | 3400 | 1650 | last-stand |
| hollow-champion | Hollow Champion | Miniboss | 1220 | 180 | 117 | 2800 | 5700 | 2550 | life-drain |
| the-hollow-king | The Hollow King | Boss | 1700 | 180 | 122 | 3000 | 11000 | 5000 | life-drain |

#### Frostveil Bastion

| ID | Nom | Rôle | PV | ATQ | DEF | Intervalle | Gold | XP | Passif |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| frost-hound | Frost Hound | Ordinary | 960 | 191 | 94 | 2200 | 4300 | 1600 | frenzy |
| icebound-guard | Icebound Guard | Ordinary | 1100 | 208 | 112 | 2700 | 5200 | 1950 | fortification |
| rime-sorcerer | Rime Sorcerer | Ordinary | 1250 | 218 | 128 | 2300 | 6000 | 2250 | none |
| glacial-golem | Glacial Golem | Ordinary | 1380 | 229 | 140 | 3200 | 7200 | 2700 | regeneration |
| winter-herald | Winter Herald | Miniboss | 1750 | 242 | 154 | 2900 | 12000 | 4200 | last-stand |
| frostbound-colossus | Frostbound Colossus | Boss | 2400 | 250 | 163 | 3200 | 24000 | 8500 | fortification |

#### Duskspire Vault

| ID | Nom | Rôle | PV | ATQ | DEF | Intervalle | Gold | XP | Passif |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dusk-stalker | Dusk Stalker | Ordinary | 1380 | 266 | 135 | 2100 | 8500 | 2700 | none |
| shadow-sentinel | Shadow Sentinel | Ordinary | 1550 | 280 | 155 | 2600 | 10500 | 3300 | bone-armor |
| dread-cultist | Dread Cultist | Ordinary | 1780 | 295 | 182 | 2200 | 12500 | 3800 | poison-strike |
| abyssal-knight | Abyssal Knight | Ordinary | 1960 | 307 | 200 | 3000 | 15000 | 4600 | crushing-blow |
| duskspire-champion | Duskspire Champion | Miniboss | 2480 | 323 | 220 | 2800 | 25000 | 7200 | life-drain |
| dread-sovereign | Dread Sovereign | Boss | 3450 | 338 | 235 | 3200 | 48000 | 14500 | last-stand |


Icônes de présentation Lucide par rôle A/B/C/D/M/F : Flame ou PawPrint selon créature, Shield, WandSparkles, Mountain, Swords, Crown. Couleurs par thème : Emberfall #E99457, Venomroot #70C690, Stormglass #7CBFE7, Hollow #B299D9, Frostveil #91DDE9, Duskspire #C886AB. Les icônes restent centrées sur fond coloré, les passifs et récompenses reflètent les données effectives dans le combat et Next Encounter. Pas de nouveaux assets requis.

### 30.4. Loot personnel et trésors

Pour chaque donjon, cinq nouveaux loots empilables A/B/C/D/Trophy (30 au total). A/B/C/D sont ordinaires, vendables et auto-vendables suivant §27 ; Trophy est obtenu uniquement sur le boss final correspondant, vendable manuellement, conservé par Auto Sell, jamais rapporté par la guilde. Il sert à la forge (§33). Aucun objet équipable looté dans V1.5.
#### Emberfall Keep

| Réf. locale | ID | Nom | Revente Gold | Catégorie |
| --- | --- | --- | --- | --- |
| A | ember-fang | Ember Fang | 100 | Ordinary |
| B | cinder-insignia | Cinder Insignia | 180 | Ordinary |
| C | molten-crystal | Molten Crystal | 240 | Ordinary |
| D | ashen-alloy | Ashen Alloy | 350 | Ordinary |
| Trophy | ashen-commander-seal | Ashen Commander Seal | 1200 | Boss trophy |

#### Venomroot Burrows

| Réf. locale | ID | Nom | Revente Gold | Catégorie |
| --- | --- | --- | --- | --- |
| A | venom-sac | Venom Sac | 240 | Ordinary |
| B | thorned-husk | Thorned Husk | 440 | Ordinary |
| C | blight-resin | Blight Resin | 620 | Ordinary |
| D | venomroot-chitin | Venomroot Chitin | 850 | Ordinary |
| Trophy | venomroot-queen-stinger | Venomroot Queen Stinger | 2800 | Boss trophy |

#### Stormglass Sanctum

| Réf. locale | ID | Nom | Revente Gold | Catégorie |
| --- | --- | --- | --- | --- |
| A | storm-shard | Storm Shard | 500 | Ordinary |
| B | glass-fragment | Glass Fragment | 900 | Ordinary |
| C | charged-sigil | Charged Sigil | 1300 | Ordinary |
| D | tempest-core | Tempest Core | 1800 | Ordinary |
| Trophy | archon-prism | Archon Prism | 6000 | Boss trophy |

#### The Hollow Citadel

| Réf. locale | ID | Nom | Revente Gold | Catégorie |
| --- | --- | --- | --- | --- |
| A | hollow-emblem | Hollow Emblem | 1100 | Ordinary |
| B | pale-essence | Pale Essence | 1900 | Ordinary |
| C | void-sigil | Void Sigil | 2800 | Ordinary |
| D | cursed-steel | Cursed Steel | 3900 | Ordinary |
| Trophy | hollow-king-crown | Hollow King Crown | 13000 | Boss trophy |

#### Frostveil Bastion

| Réf. locale | ID | Nom | Revente Gold | Catégorie |
| --- | --- | --- | --- | --- |
| A | rime-fang | Rime Fang | 2300 | Ordinary |
| B | frozen-insignia | Frozen Insignia | 4100 | Ordinary |
| C | glacial-crystal | Glacial Crystal | 6000 | Ordinary |
| D | everfrost-core | Everfrost Core | 8200 | Ordinary |
| Trophy | colossus-heart | Colossus Heart | 28000 | Boss trophy |

#### Duskspire Vault

| Réf. locale | ID | Nom | Revente Gold | Catégorie |
| --- | --- | --- | --- | --- |
| A | dusk-claw | Dusk Claw | 4800 | Ordinary |
| B | shadow-emblem | Shadow Emblem | 8500 | Ordinary |
| C | dread-essence | Dread Essence | 12000 | Ordinary |
| D | abyssal-alloy | Abyssal Alloy | 17000 | Ordinary |
| Trophy | sovereign-crest | Sovereign Crest | 60000 | Boss trophy |


Table commune, références A–D/Trophy résolues dans le donjon concerné (déclarer les IDs réels dans les données). Récompenses bonus indépendantes, probabilités de base :


| Rencontre | Garanti | Bonus |
| --- | --- | --- |
| A | 2 A | 20 % : 1 B |
| B | 1 B | 25 % : 1 C |
| C | 1 C | 25 % : 1 D |
| D | 1 D | 30 % : 1 C |
| Miniboss | 2 D | 40 % : 1 C |
| Boss final | 1 Trophy | 50 % : 1 D |


| Donjon | Gold garanti trésor | Loot garanti | Loot bonus | XP |
| --- | --- | --- | --- | --- |
| Emberfall Keep | 300 | 1 C | 30 % : 1 D | 0 |
| Venomroot Burrows | 750 | 1 C | 30 % : 1 D | 0 |
| Stormglass Sanctum | 1500 | 1 C | 30 % : 1 D | 0 |
| The Hollow Citadel | 3300 | 1 C | 30 % : 1 D | 0 |
| Frostveil Bastion | 7000 | 1 C | 30 % : 1 D | 0 |
| Duskspire Vault | 14000 | 1 C | 30 % : 1 D | 0 |


Treasure Hunter, Scavenger, Appraiser, Resting Place suivent les règles actuelles, puis les extensions §32. Les trophées ne sont pas un jet bonus, ne peuvent pas être doublés par Scavenger, sont protégés d'Auto Sell (mettre à jour la source de vérité de la classification). L'inventaire, les aperçus, les récompenses, les validations de save et les ventes utilisent les mêmes définitions.

### 30.5. Tables brutes de guilde des nouveaux donjons

Même formule de répartition que §29.2 ; les chiffres ci-dessous sont **avant** bonus employés et avant la part joueur. Tirages entiers inclusifs. Loot garanti et bonus se réfèrent aux vrais IDs ordinaires du §30.4. Aucun Trophy. Récompenses et durée ne dépendent pas de la vitesse de combat du joueur. Conserver XP employé maximale 2 250 et même courbe/niveaux.


| Donjon | Durée min. | Gold | XP joueur | Garanti | Bonus | Explorer XP |
| --- | --- | --- | --- | --- | --- | --- |
| Emberfall Keep | 48 | 160–240 | 95–140 | 1–2 A + 1 B | 25 % : 1 D | 120 |
| Venomroot Burrows | 60 | 350–520 | 170–250 | 1–2 A + 1 B | 25 % : 1 D | 150 |
| Stormglass Sanctum | 75 | 750–1100 | 280–410 | 1–2 A + 1 B | 25 % : 1 D | 180 |
| The Hollow Citadel | 90 | 1600–2400 | 470–700 | 1–2 A + 1 B | 25 % : 1 D | 210 |
| Frostveil Bastion | 110 | 3300–4900 | 780–1150 | 1–2 A + 1 B | 25 % : 1 D | 240 |
| Duskspire Vault | 135 | 6600–9800 | 1300–1900 | 1–2 A + 1 B | 25 % : 1 D | 270 |


### 30.6. Six capacités passives déterministes

Conserver Frenzy, Bone Armor, Heavy Strike, Enrage tels quels. Ajouter les six effets ci-dessous dans le moteur partagé. Aucun effet ne dépend du framerate ni de Math.random. Pas de nouveau timer indépendant : déclenchements aux événements d'attaque pour rester simples. Toutes les valeurs calculées sont entières, plancher pour les pourcentages. Un seul passif par ennemi. Tous les états (compteurs, seuils, charges) sont réinitialisés à chaque combat, non transférés entre salles, jamais persistés dans la sauvegarde.


| ID / nom | Déclenchement et effet |
| --- | --- |
| regeneration / Regeneration | Après chacune de ses 3 premières attaques non létales, soigne max(1, floor(3 % PV max)) PV, plafonné au manque. 3 activations maximum. |
| poison-strike / Poison Strike | Toutes les 3 attaques ennemies (3, 6, 9...), après le calcul de dégâts normal et avant application, ajoute max(1, floor(10 % ATQ de base du monstre)) dégâts directs ignorant DEF. Pas de DoT ni timer séparé. |
| fortification / Fortification | Après le troisième coup du joueur si le monstre survit : ajoute max(1, floor(10 % DEF de base)) à sa DEF jusqu’à la fin du combat ; unique. |
| last-stand / Last Stand | Après un coup faisant passer sous 50 % PV max, si vivant, +max(1, floor(15 % DEF de base)) DEF permanente pour le combat, une fois. |
| crushing-blow / Crushing Blow | Toutes les 3 attaques ennemies, ignore floor(20 % DEF effective du joueur), sans modifier sa DEF persistante. Réductions de talents ensuite, minimum normal 1 dégât. |
| life-drain / Life Drain | Après une attaque ennemie non létale, restaure floor(20 % des dégâts réellement infligés au joueur) PV (max 3 activations, plafonné aux PV manquants). |


Les attaques simultanées restent en faveur du joueur. L'effet lié à un coup ne s'applique pas si le combat se termine (sauf les dégâts supplémentaires intégrés au même coup). Le journal et la fiche de passif indiquent activation et valeurs effectives ; limiter l'historique selon les règles actuelles. Aucun effet de soin ennemi infini : bornes à trois activations. La prédiction Safe Passage et le moteur réel partagent la même logique et les mêmes règles de seuils, pas une approximation séparée. Préserver la limite de calcul du prédicteur : si limite atteinte, résultat indéterminé traité comme unsafe, aucun combat auto lancé. Ne pas inventer d'issue. La vitesse x1/x1.5/x2 conserve les mêmes résultats à temps simulé égal.

### 30.7. Critères de validation

- Total 10 donjons, 50 monstres, 6 nouveaux miniboss et 6 boss finaux ; progression linéaire et catalogue visible.
- Vérifier chaque distribution, les indices de salle, les trésors, la victoire finale unique et les HP conservés ; la retraite après miniboss sécurise les gains sans unlock.
- Chaque passif se déclenche au bon événement, n'altère pas les anciens, cohérence du combat et de la prédiction.
- Les nouveaux dungeons ne peuvent être automatisés / affectés à la guilde avant victoire personnelle. Guild Power et vitesse fonctionnent au-delà du rang 4, aucun plafond codé en dur.
- Nouveau déblocage de guilde (cinquième + 5 000) testé sur sauvegarde neuve lorsque §31 est disponible ; anciennes guildes non verrouillées.
- Build et playtest de progression seulement après ajout des équipements nécessaires §31.

---

## 31. V1.5.2 — Equipment & Consumable Expansion

### 31.1. Catalogue et prix

24 nouveaux équipements (12 armes, 12 armures), soit 20 armes et 20 armures au total, 40 objets. Deux options de chaque catégorie pour chacun des six paliers : équipement d'entrée et premium. Les prérequis correspondent au donjon immédiatement précédent ; par exemple les quatre pièces destinées à Emberfall Keep sont disponibles après Sunken Crypt. Toutes les pièces sont visibles dès le départ, avec nom du prérequis en cas de verrouillage. Aucun équipement en loot, achat exclusivement auprès du marchand ; equip explicite, pas de duplication, revente non équipée à floor(50 % du prix de base). Les anciennes statistiques et prix d'équipement sont conservés.
#### Palier Emberfall Keep — prérequis : Sunken Crypt

| ID | Nom | Slot | ATQ/DEF | Achat Gold | Revente Gold |
| --- | --- | --- | --- | --- | --- |
| cinderblade | Cinderblade | weapon | 70 | 5850 | 2925 |
| embersteel-sword | Embersteel Sword | weapon | 86 | 9900 | 4950 |
| cinder-mail | Cinder Mail | armor | 38 | 7150 | 3575 |
| embersteel-plate | Embersteel Plate | armor | 48 | 12100 | 6050 |

#### Palier Venomroot Burrows — prérequis : Emberfall Keep

| ID | Nom | Slot | ATQ/DEF | Achat Gold | Revente Gold |
| --- | --- | --- | --- | --- | --- |
| thornblade | Thornblade | weapon | 105 | 15750 | 7875 |
| venomsteel-saber | Venomsteel Saber | weapon | 126 | 24750 | 12375 |
| thornweave-armor | Thornweave Armor | armor | 60 | 19250 | 9625 |
| venomsteel-plate | Venomsteel Plate | armor | 72 | 30250 | 15125 |

#### Palier Stormglass Sanctum — prérequis : Venomroot Burrows

| ID | Nom | Slot | ATQ/DEF | Achat Gold | Revente Gold |
| --- | --- | --- | --- | --- | --- |
| stormglass-blade | Stormglass Blade | weapon | 152 | 36000 | 18000 |
| thunderforged-sword | Thunderforged Sword | weapon | 182 | 54000 | 27000 |
| stormglass-mail | Stormglass Mail | armor | 86 | 44000 | 22000 |
| thunderforged-plate | Thunderforged Plate | armor | 103 | 66000 | 33000 |

#### Palier The Hollow Citadel — prérequis : Stormglass Sanctum

| ID | Nom | Slot | ATQ/DEF | Achat Gold | Revente Gold |
| --- | --- | --- | --- | --- | --- |
| hollow-blade | Hollow Blade | weapon | 218 | 81000 | 40500 |
| voidforged-greatsword | Voidforged Greatsword | weapon | 260 | 112500 | 56250 |
| hollow-mail | Hollow Mail | armor | 123 | 99000 | 49500 |
| voidforged-plate | Voidforged Plate | armor | 146 | 137500 | 68750 |

#### Palier Frostveil Bastion — prérequis : The Hollow Citadel

| ID | Nom | Slot | ATQ/DEF | Achat Gold | Revente Gold |
| --- | --- | --- | --- | --- | --- |
| rimeblade | Rimeblade | weapon | 310 | 157500 | 78750 |
| glacierforged-sword | Glacierforged Sword | weapon | 370 | 225000 | 112500 |
| rimeguard-armor | Rimeguard Armor | armor | 174 | 192500 | 96250 |
| glacierforged-plate | Glacierforged Plate | armor | 208 | 275000 | 137500 |

#### Palier Duskspire Vault — prérequis : Frostveil Bastion

| ID | Nom | Slot | ATQ/DEF | Achat Gold | Revente Gold |
| --- | --- | --- | --- | --- | --- |
| duskblade | Duskblade | weapon | 440 | 337500 | 168750 |
| sovereign-greatsword | Sovereign Greatsword | weapon | 520 | 450000 | 225000 |
| duskguard-armor | Duskguard Armor | armor | 248 | 412500 | 206250 |
| sovereign-plate | Sovereign Plate | armor | 295 | 550000 | 275000 |


Pour éviter un catalogue illisible : onglets Weapons / Armor, filtres All / Available / Owned, tri par prérequis puis prix, comparaisons de la stat réellement équipée. Les états Locked, Owned, Equipped et Not Enough Gold restent distincts. Aucune refonte graphique générale. La forge §33 enrichira ensuite ces comparaisons (pas d'anticipation d'une mécanique incomplète).

### 31.2. Consommables (six nouveaux, onze au total)

Conserver effets des cinq potions historiques, augmenter le prix des potions avancées historiques et fixer des prix significativement plus élevés pour les nouvelles. Health Potion de base reste à 25 pour protéger la boucle d'introduction. Les prix de départ ci-dessous sont une proposition chiffrée, à vérifier au playtest. Aucun changement de stock ni retrait au chargement ; Herbalist conserve −20 % (arrondi inférieur). Les potions ne se revendent pas.


| ID | Nom | Effet | Ancien Gold | Nouveau Gold | Prérequis |
| --- | --- | --- | --- | --- | --- |
| health-potion | Health Potion | +20 PV | 25 | 25 | Aucun |
| greater-health-potion | Greater Health Potion | +40 PV | 45 | 75 | Forgotten Caverns |
| superior-health-potion | Superior Health Potion | +70 PV | 75 | 150 | Abandoned Mines |
| attack-potion | Attack Potion | +4 ATQ | 70 | 180 | Forgotten Caverns |
| defense-potion | Defense Potion | +3 DEF | 80 | 200 | Forgotten Caverns |
| grand-health-potion | Grand Health Potion | +100 PV | — | 500 | Sunken Crypt |
| supreme-health-potion | Supreme Health Potion | +150 PV | — | 1800 | The Hollow Citadel |
| greater-attack-potion | Greater Attack Potion | +10 ATQ | — | 800 | Sunken Crypt |
| superior-attack-potion | Superior Attack Potion | +25 ATQ | — | 3200 | The Hollow Citadel |
| greater-defense-potion | Greater Defense Potion | +8 DEF | — | 900 | Sunken Crypt |
| superior-defense-potion | Superior Defense Potion | +20 DEF | — | 3500 | The Hollow Citadel |


Les règles de consommation restent celles de §15.6 et §25 : PV soignés plafonnés au max, talents de soin uniquement sur les potions de soin, buffs de stat durent uniquement l'expédition. Un buff de même catégorie interdit d'en consommer un second, même s'il est de puissance différente ; pas de remplacement, cumul ou prolongation, pour que l'automate et la prédiction restent cohérents. Attaque et Défense peuvent coexister. Préparer les buffs via la phase technique existante, pas en ville et pas en combat. Déduire et sauvegarder le stock dans les transactions existantes.

Auto Healing : même seuil configurable, sélectionner un seul type parmi les cinq soins. Auto Attack / Auto Defense : ajouter chacun un choix de type parmi trois potions de la catégorie, garder Disabled/Expedition Start/Before Boss. Défauts lors de migration : attack-potion et defense-potion historiques, et valeur soin existante préservée. Aucun fallback automatique si stock insuffisant, jamais de remplacement par un buff différent. Auto Restock : générer les onze entrées depuis le catalogue de consommables, conserver cibles historiques et réserve, cibles nouvelles à 0, aucun achat verrouillé. Conserver ordre de priorité historique pour les anciens IDs ; ajouter les nouveaux à la fin dans l'ordre du tableau. Réutiliser la transaction d'achat du marchand et le prix après Herbalist, aucun solde négatif. Les nouvelles catégories de stock, IDs et options sont compatibles avec les schémas de validation et l'inventaire. Tout contrôle UI possède une validation métier.

### 31.3. Livraison du contenu et vérifications

Les lots §30 et §31 sont une paire de développement : préparer d'abord les données de donjons/monstres, puis les équipements et consommables, ne publier et ne déplacer la fondation de guilde qu'une fois les deux lots intégrés. Si nécessaire travailler sur une branche locale dédiée sans publication ni commit automatique ; aucun fichier de configuration externe requis. En ville, toutes les listes reflètent les nouvelles quantités. Tester l'accès progressif, achat, équipement, statistiques, revente, auto potions, rechargement, stock historique, absence de double buff. Les IDs du tableau sont des identifiants stables nouveaux, sauf conflit réel à examiner explicitement. Build après chaque lot.

---

## 32. V1.5.3 — Talent Expansion

### 32.1. Counts et coûts

128 talents au total : Offense 27, Protection 27, Vitality 27, Exploration 47. Conservation des 66 talents et IDs existants (tous à 1 TP), des huit talents d'automatisation et des prérequis historiques. Aucun remboursement, respec ou changement de courbe XP. Nouveaux rangs en continuité des anciennes chaînes ; les nouveaux talents spéciaux suivent les extrémités de leurs chaînes, indépendamment des rangs statistiques après la racine. Les achats restent uniques, uniquement en ville, sauvegardés ; refuser manque de points ou prérequis. Les rangs avancés n'exigent pas de donjon supplémentaire.


| Branche | Linéaire | Chemins spéciaux | Total |
| --- | --- | --- | --- |
| Offense | Strength I–XX : 20 | 7 | 27 |
| Protection | Defense I–XX : 20 | 7 | 27 |
| Vitality | Constitution I–XX : 20 | 7 | 27 |
| Exploration | Prosperity I–XV et Wisdom I–XV : 30 | 9 + 8 Automation | 47 |


- Strength I–XX : +1 ATQ/rang (+20 max) ; Defense I–XX : +1 DEF/rang (+20 max) ; Constitution I–XX : +5 PV/rang (+100 max avant spéciaux).
- Rangs I–X (historiques) : 1 TP chacun ; XI–XV : 2 TP chacun ; XVI–XX : 3 TP chacun.
- Prosperity I–XV et Wisdom I–XV : +1 % Gold / XP joueur respectivement par rang (règle §29). Les talents alternent par rang : Prosperity I → Wisdom I → Prosperity II → Wisdom II … Prosperity XV → Wisdom XV. I–V historiques : 1 TP ; VI–X : 2 ; XI–XV : 3. Prosperity I reste la racine.
- Pour chaque série de rangs, prolonger la convention d'ID effectivement présente dans le code ; ajouter l'ID stable de chaque nouveau rang, sans renommer les IDs existants.
- 66 anciens points + 50 nouveaux rangs (125 points) + 12 nouveaux spéciaux (28 points) = **219 TP** pour tout acheter. Niveau 220 à partir du niveau 1 (727 080 XP cumulée selon la courbe existante 15 × (N−1)² + 35 × (N−1)). Aucun plafond de joueur ajouté.

### 32.2. Douze talents spéciaux nouveaux

Chaque ligne est un nœud unique. Les trois talents d'une branche s'achètent en chaîne après le dernier ancien talent spécial indiqué ; pas de dépendance à un rang statistique avancé. Les effets ne touchent jamais les explorateurs salariés.


| Branche | ID | Nom | Prérequis | Coût TP | Effet |
| --- | --- | --- | --- | --- | --- |
| Offense | keen-edge | Keen Edge | Quick Strikes II | 2 | +4 ATQ personnelle |
| Offense | boss-hunter-2 | Boss Hunter II | Keen Edge | 2 | +5 ATQ supplémentaire contre boss finaux |
| Offense | quick-strikes-3 | Quick Strikes III | Boss Hunter II | 3 | −5 points % intervalle de base |
| Protection | iron-guard | Iron Guard | Veteran Guard | 2 | +4 DEF personnelle |
| Protection | boss-ward-2 | Boss Ward II | Iron Guard | 2 | −3 dégâts supplémentaires reçus des boss finaux |
| Protection | intimidation-2 | Intimidation II | Boss Ward II | 3 | +5 points % intervalle ennemi |
| Vitality | greater-potion-mastery | Greater Potion Mastery | Herbalist | 2 | +10 PV soignés supplémentaires par potion de soin |
| Vitality | second-wind-2 | Second Wind II | Greater Potion Mastery | 2 | +5 PV supplémentaires après victoire ordinaire ou miniboss |
| Vitality | endurance | Endurance | Second Wind II | 3 | +20 PV maximum |
| Exploration | gold-hunter-2 | Gold Hunter II | Gold Hunter | 2 | +15 points % Gold des monstres |
| Exploration | wisdom-mastery | Wisdom Mastery | Gold Hunter II | 2 | +10 points % XP des monstres |
| Exploration | scavenger-2 | Scavenger II | Wisdom Mastery | 3 | +10 points % aux chances des loots bonus |


### 32.3. Agrégation et intégration

Les bonus s'additionnent au sein de chaque effet existant : maximum réductions intervalle joueur 25 % (2s → 1.5s, indépendamment de la vitesse simulée) ; délai ennemi +15 % de base, Frenzy historique ensuite ; ATQ +24 hors boss, +8 additionnels en boss ; DEF +24 ; PV max 170 (50 +100 +20) ; Boss Ward total −5 dégâts avant min 1 ; Second Wind total +8 PV ; soins potion +15 ; GoldPct max 15+20+15 =50 % ; XpPct max 15+10 =25 % ; Scavenger total +20 points de pourcentage plafond 100 %. Gold/XP suivent les restes §29.4. Boss et miniboss suivent §30.2. Les statistiques d'équipement forgé §33 se combinent avec les contributions additives du joueur (pas de multiplicateur sur les talents).

L'arbre actuel garde ses couleurs et ses racines ; chemins longs scrollables et lisibles, état Locked/Available/Purchased, coûts 1/2/3, TP restant, détail effet et prérequis. Le compteur affiche 128 et non un nombre codé en dur V1.4. Ne pas ajouter de compétence dont l'effet ne serait pas implémenté dans ce lot. Les tests de cohérence comparent l'utilisation effective d'un effet dans le moteur, prédiction, marchand, stats/reward preview et données persistées. Build et vérifications manuelles d'achat/refus/rechargement.

---

## 33. V1.5.4 — Blacksmith (formules rééquilibrées en V1.5.5)

### 33.1. Déblocage et transaction

Ajouter la Forge « Blacksmith » dans le hub Town, accessible uniquement après victoire personnelle dans Forgotten Caverns, visible verrouillée avant. Aucun coût de fondation. Améliorer armes et armures achetées (portées ou non) du rang 0 à +5. Aucun équipement initial gratuit amélioré ; aucun consommable/loot amélioré. Une pièce est unique par ID comme actuellement. Persister un rang entier 0–5 par ID possédé, pas par slot. Le rang 0 est celui de base ; chaque amélioration réussit à 100 %, aucune chance d'échec ni dégradation.


| Rang suivant | Bonus cumulé de stat de base | Prix du rang (% prix d’achat de base) | Trophées consommés |
| --- | --- | --- | --- |
| 1 | +5 % nominal | 25 % | 1 |
| 2 | +10 % nominal | 50 % | 1 |
| 3 | +15 % nominal | 100 % | 2 |
| 4 | +20 % nominal | 150 % | 3 |
| 5 | +40 % nominal | 400 % | 5 |


Coût total +5 = 725 % du prix de base (avec planchers par rang) et toujours 12 trophées. Prix Gold de chaque rang = floor(prix de base × taux/100), sans Appraiser/Herbalist. Le bonus nominal de chaque rang est calculé à partir de la statistique de base, jamais de la statistique déjà forgée. Pour chaque rang 1–4, la statistique effective vaut le maximum entre la statistique nominale floor(base × (100 + bonus)/100) et la statistique effective précédente +1. Au rang 5, le gain minimal est +2 par rapport au rang 4. Le résultat est déterministe et strictement croissant ; le minimum n'intervient que si le nominal ne garantit pas le gain demandé. La statistique effective, et non le seul pourcentage nominal, est utilisée dans les calculs du jeu.

| Équipement | +0 | +1 | +2 | +3 | +4 | +5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Leather Armor (3 DEF) | 3 | 4 | 5 | 6 | 7 | 9 |
| Obsidian Sword (56 ATQ) | 56 | 58 | 61 | 64 | 67 | 78 |
| Sovereign Greatsword (520 ATQ) | 520 | 546 | 572 | 598 | 624 | 728 |
| Sovereign Plate (295 DEF) | 295 | 309 | 324 | 339 | 354 | 413 |

Chaque amélioration apporte donc au moins +1 statistique aux rangs 1–4 et au moins +2 au rang 5. Aucun rang payé ne peut être sans gain effectif. Exemple Obsidian Sword à +2 : floor(56 × 1.10)=61 ATQ ; passer +3 coûte 3 400 Gold + 2 Deepstone Heart ; résultat floor(56 × 1.15)=64.

Chaque action valide la ville, le déblocage, la possession (hors équipement initial), le rang actuel, le solde de Gold et le stock sécurisé de trophées spécifiques. Vérifier un rang ciblé strictement égal à rang courant+1, appliquer Gold, trophées et rang en une seule action atomique et sauver avec le mécanisme existant. Double clic ou action obsolète ne paie ni n'améliore deux fois. Pas de consommations depuis le sac d'expédition. Si portée, l'amélioration met à jour immédiatement la stat, les cartes, l'aperçu de combat et la comparaison dans la boutique ; préserver le moteur de stats et la prédiction communs. Pas d'amélioration en combat ou pendant expedition auto active.

### 33.2. Trophées utilisés


| Pièces | Trophée requis |
| --- | --- |
| Iron/Steel/Reinforced Sword, Leather Armor, Chainmail, Reinforced Armor | Matriarch’s Fang / matriarch-fang |
| Tempered/Runed Sword et Plate | Goblin Chief Brooch / chief-brooch |
| Knight’s Blade/Plate et Obsidian Sword/Plate | Deepstone Heart / deepstone-heart |
| Palier Emberfall Keep | Warden’s Crown / wardens-crown |
| Palier Venomroot Burrows | Ashen Commander Seal / ashen-commander-seal |
| Palier Stormglass Sanctum | Venomroot Queen Stinger / venomroot-queen-stinger |
| Palier The Hollow Citadel | Archon Prism / archon-prism |
| Palier Frostveil Bastion | Hollow King Crown / hollow-king-crown |
| Palier Duskspire Vault | Colossus Heart / colossus-heart |


La règle est le trophée du donjon ayant débloqué l'équipement (premières pièces payantes : Rat Nest). Sovereign Crest, trophée du dernier boss, reste revendable manuellement et sera réservé à de futurs paliers ; aucun usage de forge artificiellement ajouté, ni relique implémentée. Tous les trophées de boss final sont automatiquement protégés d'Auto Sell, même ceux déjà dans le stock historique. Le marchand peut les vendre manuellement, avec confirmation explicite si le système de confirmation existant le permet ; aucune interdiction de vente manuelle.

### 33.3. Revente et interface

Revente de la pièce uniquement si non équipée, à 50 % du prix d'achat **de base**, arrondi inférieur ; améliorations perdues, aucun remboursement de trophées ou de Gold d'amélioration. Supprimer le rang dans la même transaction que la vente ; un futur rachat est +0. Ne pas altérer les anciens biens/reventes. Le nom affiche +N si N>0 partout, pas au niveau 0. Blacksmith : onglets Weapons/Armor, chaque fiche montre nom, rang, stat actuelle → prochaine stat, prix Gold, trophée requis et quantité possédée/requise, bouton Upgrade conditionnel, état Max Rank et raison de refus. Afficher une confirmation de revente de pièce améliorée (perte du rang), protéger côté métier. L'interface du marchand compare les stat effectives (pièce que l'on porte/possède ; catalogue non possédé à +0).

### 33.4. Sauvegarde et validation

Compatibilité des sauvegardes : conserver intégralement les sauvegardes, rangs, équipements possédés et trophées. Les équipements existants gardent leur rang et utilisent immédiatement la nouvelle formule au prochain calcul, sans paiement, déduction, remboursement, trophée supplémentaire ni réinitialisation. La structure de sauvegarde existante suffit ; aucune migration de rang n'est requise. Les nouveaux upgrades utilisent les nouveaux coûts. Les rangs restent entiers 0–5, associés à une pièce possédée, starters exclus. Vérifier les statistiques après rechargement, dans les combats et Safe Passage.

---

## 34. V1.5.5 — Progression Rebalance & Playtest

### 34.1. Mesures et objectifs

La courbe de difficulté, les statistiques, prix des nouveaux contenus et prix de potions sont un calibrage de départ ; ne pas les présenter comme validés par un playtest humain avant usage réel. Décisions validées pour V1.5.5 : conserver l'économie actuelle de la guilde et la courbe d'expérience ; maintenir une progression possible sans forge obligatoire ; garantir un gain de statistique à chaque rang de forge, avec un rang +5 renforcé et plus coûteux. La progression visée : Rat Nest reste une introduction rapide ; quatre donjons historiques sans guilde nouvelle ; cinquième donjon puis coût de fondation 5 000 ; deux recrues au départ, achat progressif des autres places ; approfondissement du contenu jusqu'au dixième. L'exploitation de donjons déjà terminés permet une montée en puissance, mais ne doit pas à elle seule vider tout le contenu au premier retour de nuit.

| Cas à mesurer | Méthode | Critère directionnel |
|---|---|---|
| Début de partie neuve | jouer Rat Nest → Sunken Crypt → Emberfall Keep | équipement et talents offrent des paliers réels ; découverte personnelle indispensable |
| Chaque nouveau donjon | tenter à équipement d'entrée puis premium, talents raisonnables, potions, victoire/retraite | pas de boss impossible au build approprié ; premium ou forge réduit le risque, pas de défaite systématique sur chemin ordinaire |
| Prévision combat | même état, même rencontre et buffs, tous les passifs | résultat sûr/perdant identique au moteur, y compris vitesse x2 |
| Guilde début | deux explorateurs après cinquième, 9 h puis 24 h jeu fermé | les gains aident aux achats sans financer instantanément tous les paliers, sièges et talents |
| Guilde intermédiaire/fin | capacités ouvertes et niveaux/upgrades variables | mesurer Gold net, loot base, XP et coût des investissements ; montée en puissance progressive |
| Exploitation personnelle | manuel/automatisé sur donjon déjà terminé, même build et durée active | 100 % des mêmes récompenses ; le mode auto n'est pas nerfé sans nouvelle décision |
| Sauvegarde V1.4 et V1.5 | migrer puis jouer/recharger | tous les acquis, loot, TP, guilde et progression conservés |

Pour rapporter le rendement, noter rang du donjon, nombre d'employés, niveaux, rangs de guilde, durée, temps actif/PC éteint, achats/ventes, Gold sécurisé, loot base, XP joueur (et TP obtenus). Comparer les différences des compteurs sur la fenêtre, pas uniquement le portefeuille. Les gains hérités en attente et dépenses faussent une comparaison naïve.

### 34.2. Vérification du calibrage V1.5.5

La simulation ci-dessous appelle le moteur de combat déterministe implémenté, conserve les PV entre salles, applique tous les passifs, les soins de victoire et de trésor, et tire les salles selon les tables réelles. Chaque profil utilise l'équipement premium du palier au rang +0, répartit les talents de combat dans les chaînes légales de l'arbre jusqu'au budget de référence, et dispose des buffs d'attaque/défense ainsi que des potions de soin déverrouillés à ce stade. Le soin est limité à cinq à huit potions par parcours selon le nombre de salles. 500 parcours déterministes à salles aléatoires ont été exécutés pour chaque donjon ; les nombres sont des résultats de simulation, pas des mesures de playtest.

| Donjon | Budget TP | Équipement | Stats joueur simulées (HP/ATQ/DEF, avant buffs) | Parcours complets gagnés |
| --- | ---: | --- | --- | ---: |
| Emberfall Keep | 35 | Embersteel Sword / Plate +0 | 100 / 97 / 59 | 500 / 500 |
| Venomroot Burrows | 50 | Venomsteel Saber / Plate +0 | 115 / 140 / 85 | 500 / 500 |
| Stormglass Sanctum | 70 | Thunderforged Sword / Plate +0 | 130 / 198 / 119 | 500 / 500 |
| The Hollow Citadel | 95 | Voidforged Greatsword / Plate +0 | 140 / 279 / 165 | 500 / 500 |
| Frostveil Bastion | 120 | Glacierforged Sword / Plate +0 | 150 / 390 / 232 | 500 / 500 |
| Duskspire Vault | 160 | Sovereign Greatsword / Plate +0 | 170 / 540 / 319 | 500 / 500 |

Ces configurations ne confirment pas de mur de difficulté sans forge pour les profils et consommables simulés. Aucune statistique de monstre ni récompense n'est donc modifiée dans cette livraison. Le test ne démontre pas qu'aucun joueur ne rencontrera de difficulté : l'ordre d'achat des talents, l'équipement intermédiaire, le stock et l'usage des potions ou les choix de progression peuvent différer. Une validation par playtest humain reste nécessaire.

### 34.3. Ajustements autorisés dans le lot

- Dans V1.5.5, ne modifier que les statistiques de rencontres dont un mur de difficulté est confirmé avec un profil réaliste ; ajuster progressivement le paramètre responsable, conserver les passifs et les récompenses. Ici, les parcours simulés n'ont confirmé aucun mur dans les six derniers donjons, donc aucune rencontre n'est changée. La guilde, ses parts 20/20/10, ses durées, sa limite hors ligne de 24 h, ses coûts, améliorations et revenus, la courbe XP, les coûts des talents, prix des équipements/consommables, récompenses de donjons et récompenses d'explorations personnelles automatisées restent inchangés.
- Les objets de boss garanti restent nécessaires à la forge ; les trophées de tiers anciens motivent les retours actifs/auto personnels. Les six nouveaux donjons offrent des prix progressifs et de nouveaux défis. Les upgrades de guilde historiques sont conservés.
- Pas de plafond XP joueur, prestige, mécanique de loot légendaire, nouveau slot, équipement salarié, backend, télémétrie, refonte globale ni progression personnelle jeu fermé.
- Vérification manuelle et build standard, pas d'ajout de suite de tests automatisés demandé. Aucune sauvegarde de joueur réelle écrasée ; les playtests sur une nouvelle partie ne doivent pas effacer des acquis non consentis.

---

## 35. Ordre de développement V1.5 et roadmap

| Lot | Périmètre | Dépendance / validation |
|---|---|---|
| V1.5.0 | Economy Rebalance (§29) | Implémentée et validée |
| V1.5.1 | Dungeon Expansion (§30) | Implémentée et validée |
| V1.5.2 | Equipment & Consumable Expansion (§31) | Implémentée et validée |
| V1.5.3 | Talent Expansion (§32) | Implémentée et validée |
| V1.5.4 | Blacksmith (§33) | Implémentée et validée |
| V1.5.5 | Progression Rebalance (§34) | Implémentée ; en attente de validation finale du joueur |
| V1.6.1 | Town & Exploration Overhaul — dashboard Town et catalogue d'exploration | Implémentée (§37) |
| V1.6.3+ | Autres lots Visual & UX Overhaul — refonte progressive des écrans restants | Planifiés (§36.8) |
| V2.0 | Late Game | gestion avancée, objets légendaires uniques, progression long terme |

### 35.1. Réserve V2.0 — objets légendaires

Idée du joueur à conserver, strictement hors V1.5 : un nouvel emplacement d'équipement distinct de weapon/armor (nom de travail Relic). Chaque boss final pourrait donner un objet légendaire extrêmement rare, exclusif au boss, avec un effet spécial permanent tant qu'applicable à l'équipement, donnant une raison de revisiter les anciens donjons. Les chances, effets, nombre d'emplacements, cumul et règles d'acquisition seront décidés plus tard ; aucune colonne, slot, table de drop, talent ni code anticipé dans cette version. Les trophées de forge garantis ne sont pas ces objets légendaires.

### 35.2. Consignes transversales

Le GDD est source de vérité cible pour chaque lot. Comparer les fichiers réels et les modifications locales éventuelles avant de patcher. Respecter les modèles et les systèmes existants (React/Vite/TS/Zustand/Zod, chiffrement et persistance existants). Ne pas coder dans App.tsx une deuxième implémentation d'une formule métier. Centraliser les définitions et adapter les vues à leurs données. Aucune nouvelle dépendance, aucun backend, pas de commit/push automatique. Ne pas écraser les saves, ne pas ajouter de tests automatisés demandés. Après toute édition, ouvrir les fichiers et vérifier les changements ; si un patch échoue, relire la version réelle et appliquer un patch adapté, ne pas annoncer un résultat sans modification. Exécuter npm.cmd run build sous Windows et corriger les erreurs. Rapporter les fichiers créés/modifiés, résultats, éventuels points incomplets. Ne pas lancer le lot suivant sans validation du joueur.

---

## 36. V1.6.0 — UI Foundation

La V1.6.0 établit une fondation de présentation partagée sans changer les règles, les données, les identifiants, les transactions, le combat, les expéditions, les automatismes ou les sauvegardes. Elle ne constitue pas la refonte finale de chaque écran.

### 36.1. Direction artistique et tokens

La direction cible est Dark Fantasy semi-réaliste, avec illustrations originales prévues dans les lots ultérieurs, identité sombre et dorée conservée et interface desktop-first utilisable sur mobile. Roboto sert au logo textuel, aux titres, textes, statistiques et contrôles, avec des polices système de secours. Les nombres de statistiques et de ressources utilisent des chiffres tabulaires.

Le design system expose les couleurs `--color-background`, `--color-surface`, `--color-surface-elevated`, `--color-surface-inset`, `--color-navbar`, `--color-border`, `--color-primary`, `--color-primary-hover`, `--color-primary-background`, `--color-text`, `--color-text-secondary`, `--color-text-muted`, `--color-success`, `--color-danger`, `--color-defense`, `--color-experience` et `--color-forge`, avec leurs fonds sémantiques. La grille d'espacement est de 4 px ; contrôles compacts/standards/principaux de 36/42/48 px ; rayons de 6/8/12/16 px pour petits composants, boutons, cartes et modales. Les conteneurs partagés sont limités à 1280 px. Les breakpoints de référence sont 576, 768, 1024 et 1280 px.

### 36.2. Architecture SCSS

Les styles personnalisés sont compilés depuis `src/styles/main.scss`. Sass `@use`/`@forward` charge les abstractions (tokens, mixins et breakpoints), la base, la mise en page, les composants et les utilitaires. Tailwind reste dans `src/tailwind.css`, séparé de l'entrée SCSS.

Les règles historiques encore utilisées sont conservées dans une seule couche identifiée `src/styles/_legacy.scss`. L'ordre de cette couche est gardé avant les styles de fondation pour préserver les écrans non refondus. Cette couche sera réduite au fur et à mesure des lots UI suivants ; elle n'est pas une seconde copie de la feuille d'origine.

### 36.3. Composants communs

La bibliothèque `src/components/ui` expose Button, IconButton, Card, Badge, Tabs, ProgressBar, Modal, ConfirmDialog, Tooltip, EmptyState, IllustrationFrame, SectionHeader, PageHeader, PageContainer, ResourceDisplay et SaveStatusIndicator. Les composants partagés ont des styles SCSS, états désactivés et focus-visible cohérents. Les cartes interactives ont un retour discret ; les badges combinent libellé et couleur ; ProgressBar borne le remplissage de 0 à 100 % et publie ses valeurs ARIA. IllustrationFrame garde le ratio des futurs portraits et accepte une image ou un placeholder Lucide. Les modales partagées verrouillent le focus et le défilement d'arrière-plan, ferment par Escape ou overlay lorsque cela est autorisé, restaurent le focus et ignorent la fermeture pendant une opération `busy`. Les dialogues de confirmation existants s'appuient sur cette base.

`formatCompactNumber` est un utilitaire de présentation avec suffixes K/M/B/T et deux décimales au maximum ; `formatExactNumber` expose la valeur exacte en anglais. Le formatage ne participe jamais aux calculs ou à la persistance. ResourceDisplay rend la valeur exacte consultable au focus et au survol.

### 36.4. Navbar fixe et ressources

La navbar fixe mesure environ 72 px sur desktop et réserve son espace au contenu. Elle présente, de gauche à droite, le bouton menu accessible, l'icône Swords et Dungeonrise en Roboto ; niveau et progression XP ; Gold, XP totale et points de talent ; statut de sauvegarde ; Settings. Les ressources gardent une largeur compacte grâce au formatage abrégé et au tooltip de valeur exacte. La zone de sauvegarde est réservée pour éviter le déplacement des ressources et conserve une erreur identifiable. Sur mobile, la navbar passe sur deux lignes et le contenu tient compte de sa hauteur réelle. Le document HTML déclare `lang="en"`.

### 36.5. Navigation drawer et restrictions

Le drawer latéral est disponible depuis la navbar, avec overlay, fermeture par Close, clic overlay ou Escape, état actif, version provenant de `package.json` et indicateurs de points de talent/récompenses en attente lorsqu'ils existent. Il expose Town, Exploration, Inventory, Merchant, Blacksmith, Talents, Explorer's Guild, Income Statistics et Settings.

Les déblocages Blacksmith et Explorer's Guild utilisent les IDs de donjon déjà définis dans les données ; leur libellé est résolu depuis les définitions de donjons. En expédition ou session automatique active, les destinations restent visibles mais désactivées et expliquent qu'il faut rentrer en ville. À l'écran de résultat, le menu est fermé et désactivé : seul le bouton Return to Town existant rétablit la navigation. Une navigation autorisée ferme le drawer et fait défiler la nouvelle page en haut sans toucher à la sauvegarde. Income Statistics garde son retour contextuel.

### 36.6. En-têtes et adaptations

PageHeader est appliqué aux écrans Town, Exploration, Inventory, Merchant, Blacksmith, Explorer's Guild, Talents, Settings et Income Statistics, sans refonte de leur contenu. Les boutons de retour sont placés en haut ; les sous-pages conservent leur destination de retour contextuelle. Les combats actifs n'ont pas de bouton de sortie dans l'en-tête. Les règles mobiles évitent une barre horizontale générale et conservent des cibles tactiles accessibles.

### 36.7. Version et périmètre implémenté

La version affichée est synchronisée sur `1.6.0` dans les métadonnées de `package.json` et `package-lock.json`; le drawer l'affiche comme V1.6.0. Les composants partagés, la migration d'entrée SCSS, la navbar, le drawer, le formatage de ressources et les en-têtes communs sont le périmètre livré par ce lot. Aucun nouvel état métier ni aucune mécanique de jeu n'est introduit.

### 36.8. Lots UI suivants — non inclus en V1.6.0

Les travaux suivants restent planifiés séparément après V1.6.2 et ne doivent pas être considérés comme livrés :

- Inventaire illustré avec filtres, recherche et panneau de détails.
- Marchand illustré et achat de potions en quantité.
- Arbre de talents compact à nœuds connectés.
- Guilde organisée en onglets.
- Forge avec panneau de comparaison.
- Graphiques de répartition des revenus.

Ces lots peuvent réutiliser les composants communs et les conteneurs d'illustration prévus. Ils ne doivent pas changer les règles métier existantes sans lot de gameplay distinct.

---

## 37. V1.6.1 — Town & Exploration Overhaul

Ce lot remplace uniquement la présentation de Town et d'Exploration. Il conserve les données, règles de progression, validations du store, réglages d'automatisation, transactions, combats, expéditions et sauvegardes. Aucun nouveau système de jeu ni état persistant n'est ajouté. Les réglages du drawer continuent d'utiliser l'action `updateAutomationSettings` existante.

### 37.1. Town dashboard

Town est un tableau de bord responsive à cartes de navigation entières, sans bouton d'action imbriqué. Sur grand écran, Exploration occupe la largeur complète, Inventory et Merchant partagent une rangée, puis Blacksmith et Talents une rangée ; Explorer's Guild occupe toute la largeur. Sur petit écran, les cartes sont empilées sans débordement horizontal. Les cadres d'illustration restent des placeholders Lucide compatibles avec de futurs portraits.

- Exploration affiche le nombre de donjons terminés sur le total, une progression et le prochain donjon accessible non terminé selon l'ordre des définitions ; si tout est terminé, le message est `All dungeons completed`.
- Inventory additionne les quantités d'objets de butin sécurisés et calcule leur valeur de vente ajustée avec les fonctions existantes. Cette valeur est identifiée comme valeur de butin et n'est pas ajoutée au Gold du portefeuille.
- Merchant compte seulement les équipements commercialisables, non possédés, débloqués, achetables avec le Gold courant et dont la statistique effective dépasse celle de l'objet équipé dans le même emplacement. La comparaison emploie les rangs de forge existants.
- Blacksmith reste visible verrouillé jusqu'à son prérequis défini par ID de donjon. Une fois accessible, le compteur comprend seulement les améliorations dont l'objet, le rang, le coût en Gold et les trophées satisfont les règles existantes. Le message `No upgrades available` est présenté si le compteur vaut zéro.
- Talents montre les points disponibles et les talents achetés sur le total des définitions, avec une progression violette discrète.
- Explorer's Guild affiche son prérequis réel et son coût de fondation sans réaliser d'achat dans Town. Une guilde fondée montre les explorateurs en mission et inactifs, les sièges disponibles et les parts du joueur en attente : Gold net, XP et valeur de vente ajustée du butin en attente. Aucun revenu brut n'est substitué à la part nette.

### 37.2. Exploration et catalogue

La page Exploration présente un résumé compact du progrès, le statut Automation Locked/Available/Configured, puis le catalogue de donjons. Les filtres `All`, `Available` et `Completed` affichent leurs comptes ; `All` est sélectionné au départ. Les définitions gardent leur ordre source. Available exclut les donjons terminés et verrouillés ; Completed utilise les identifiants personnellement terminés. Une catégorie vide reçoit un état vide explicite.

Les cartes s'organisent en trois colonnes larges, deux colonnes intermédiaires et une colonne sur mobile. Elles affichent l'illustration Lucide enregistrée, le rang, l'état, le nom, la description, la difficulté et le nombre de salles. Le badge Miniboss n'apparaît que si `minibossRoomIndex` existe. Un donjon verrouillé reste désactivé et expose ses prérequis réels. Le premier donjon accessible non terminé dans l'ordre des données porte le badge Next. Aucune rencontre ni récompense n'est révélée.

Chaque carte accessible propose `Start Expedition`, qui démarre toujours une expédition manuelle. Une carte terminée propose un menu Automation unique : `Start Automated Expedition`, `Start Repeat Session` et `Configure Automation`. Les options de lancement conservent leurs conditions et validations actuelles ; une option indisponible est désactivée et explique son prérequis. Configurer l'automatisation n'amorce jamais une expédition.

### 37.3. Automation Settings drawer

Le formulaire d'automatisation est retiré du contenu principal d'Exploration et placé dans un drawer latéral à droite, pleine hauteur et de largeur 540–620 px sur desktop, pleine largeur sur mobile. L'en-tête et le pied restent fixes, le contenu interne défile. Overlay, Escape, piège de focus et restitution du focus utilisent le composant Modal existant ; `Done` ferme le drawer. Une seule des sections Exploration, Safety, Consumables, Repeat et Economy est ouverte à la fois, Exploration par défaut. Chaque section montre un résumé de ses réglages et son état de déblocage.

Les contrôles utilisent exclusivement les talents, réglages et actions existants : Auto Advance ; Safe Passage avec retrait HP 5–90 % par pas de 5 et évitement d'une défaite prédite ; Field Medic avec soin 10–90 % par pas de 5 et sélection de potion ; Battle Preparation avec consommables d'attaque et de défense, mode désactivé/début d'expédition/avant boss, stock, effet et durée jusqu'à la fin de l'expédition ; Endless Expeditions avec répétition, mode limité/illimité, limites de 1 à 1000 et limites figées au démarrage ; Loot Trader, Stockkeeper avec réserve Gold et cibles par potion, et Guild Steward seulement si la guilde est fondée. Les prix de réapprovisionnement reflètent la remise existante. Les talents verrouillés sont représentés par un message de prérequis sans exposer de contrôles inactifs.

### 37.4. Styles, version et limites

Les styles Town, Exploration et Automation résident dans un module SCSS de fonctionnalité importé par `src/styles/main.scss`. Le responsive couvre les largeurs de référence et `prefers-reduced-motion`. La version de l'application est `1.6.1` dans `package.json` et `package-lock.json`; le drawer de navigation existant affiche cette version depuis les métadonnées du paquet.

Cette livraison ne refond pas les écrans de combat, d'intermission, d'inventaire, de marchand, de forge, de talents, de guilde ou de statistiques. Les illustrations restent des placeholders Lucide. Elle ne modifie aucun équilibrage, prix, donnée, transaction, système d'automatisation ou comportement de sauvegarde.

### 37.5. Retour depuis le résumé d'expédition

Après une victoire, une retraite ou une défaite, l'action du résumé s'intitule `Return to Exploration`, utilise l'icône Compass et ouvre la page Exploration en haut de page. Les traitements de fin d'expédition, récompenses sécurisées ou perdues, soins, règlement économique, récupération éventuelle des gains de guilde et nettoyage de l'expédition restent ceux du store existant. Les boutons `Back to Town` et `Return to Town` des autres interfaces et transitions ne changent pas. Une session automatique suit toujours ses règles existantes ; si le joueur active l'action manuelle de sortie pendant un état de session actif, le même mécanisme d'arrêt explicite s'applique avant le nettoyage, tandis que le scheduler et ses conditions d'arrêt ne sont pas modifiés.

---

## 38. V1.6.2 — Combat & Expedition Overhaul

Ce lot refond uniquement les présentations du combat, de l'intermission et du bilan d'expédition, ainsi que l'affichage de session automatique. Il conserve les stores, le moteur, les récompenses, les consommables, les transitions, les règles de sauvegarde et les conditions d'arrêt de l'automatisation.

### 38.1. Écran de combat

L'expédition active commence par un en-tête compact qui présente le donjon et la salle, puis une piste horizontale des salles. Les salles terminées, la salle actuelle et la prochaine salle révélée après une décision peuvent afficher leur identité réelle ; les salles futures inconnues restent masquées. La piste défile horizontalement dans son propre conteneur sur les petits écrans.

Les cartes Explorer et monstre ont une hauteur commune lorsqu'elles sont côte à côte, s'alignent en haut et gardent un portrait de hauteur uniforme. Les informations affichées viennent des stores et définitions existants : HP, attaque, défense, intervalle, progression d'attaque, équipement, récompenses et passifs. Les intervalles et le compte à rebours reflètent la vitesse de combat actuelle ; la progression de l'attaque reste pilotée par le temps logique du moteur. Les animations de combat conservent leurs événements réels et respectent `prefers-reduced-motion`.

Le journal de combat est repliable et défile dans une zone limitée. L'écran s'adapte aux cartes côte à côte sur écran large et les empile sur petit écran.

### 38.2. Intermission

Après une salle résolue, l'intermission présente le résultat de la salle, la santé courante, l'or temporaire, l'XP gagnée et la valeur de revente estimée du butin non sécurisé. Le sac complet et ses objets se consultent dans une section repliable. L'aperçu de la prochaine salle n'est montré que si cette salle existe ; ses objets et passifs proviennent des définitions et bonus déjà en vigueur.

Les consommables continuent d'appeler l'action existante du store et affichent leur quantité, effet, disponibilité et résultat. Une barre de décision fixe au bas de l'écran propose les actions existantes de retraite et de poursuite ; la page réserve l'espace nécessaire pour ne pas masquer son contenu. Le lancement manuel de la salle suivante ramène la page en haut une fois. Les transitions automatiques ne déclenchent pas de défilement répété.

### 38.3. Bilan et session automatique

Le bilan conserve les issues de victoire, défaite et retraite. Il distingue l'or sécurisé de l'or perdu, indique l'XP gagnée y compris après une défaite, et décrit le butin selon qu'il a été sécurisé ou perdu. Les nouveaux donjons révélés sont déterminés par la différence entre les identifiants terminés avant et après l'expédition ; aucune nouvelle donnée persistée n'est requise. Les transactions automatiques ne sont affichées que depuis leur rapport existant.

Le bilan garde une action unique `Return to Exploration`, avec Compass, et se place en haut lorsqu'il s'ouvre. La sortie conserve l'arrêt manuel de session et le nettoyage déjà en place. Le panneau `Auto Expedition` met en avant durée, expéditions, Gold et XP ; les détails des victoires, retraites, défaites, consommables et butin sont repliables. Les actions d'arrêt et de fermeture conservent leurs callbacks existants.

### 38.4. Architecture et styles

Les composants de combat résident sous `src/components/combat/` ; les composants d'expédition sous `src/components/expedition/`. `App.tsx` conserve l'orchestration et les effets liés aux événements, tandis que les composants d'écran rendent les états fournis. Les styles propres à ces écrans résident dans `src/styles/features/_combat-expedition.scss`, importé depuis `src/styles/main.scss`. Le responsive couvre les tailles desktop, tablette et mobile. La version de l'application est `1.6.2` dans `package.json` et `package-lock.json`.

Ce lot n'ajoute pas les illustrations, les nombres flottants supplémentaires, un journal distant, des règles de combat ou de nouveaux comportements de progression ; il ne modifie aucun équilibrage, prix, transaction ou format de sauvegarde.



### 38.5. Police et hiérarchie visuelle

Roboto est la famille unique utilisée dans toutes les zones du jeu, y compris pour le logo textuel, la navbar, les titres, boutons, cartes, formulaires, modales et notifications. Le fichier src/styles/main.scss charge la famille Roboto depuis Google Fonts ; src/styles/base/_typography.scss définit la pile globale avec des polices système de secours et les contrôles héritent de cette famille. Aucune exception typographique ni variable distincte pour les titres. La hiérarchie repose sur les tailles et graisses de Roboto ; les statistiques conservent tabular-nums.

### 38.6. Présentation des intermissions et du bilan

Les écrans inter-salles suivent cet ordre : en-tête du donjon et piste des salles, résultat de salle, ressources, prochaine rencontre révélée, butin de la salle, sac de butin cumulatif repliable, consommables, puis barre fixe. Les deux actions restent accessibles et l’espace inférieur empêche leur recouvrement du contenu. Les cartes de butin emploient le même composant illustré dans le butin de salle, le sac d’expédition ouvert et le bilan.

Le bilan centre verticalement l’icône de résultat et son titre, puis affiche uniquement Gold, XP et valeur du butin dans la grille principale. Le nombre de salles, monstres vaincus et durée restent secondaires. Le butin est présenté en cartes partagées avec le reste de l’expédition. Les règlements automatiques sont des lignes structurées avec leurs montants et détails consultables. Aucune donnée ni transaction ne sont recalculées par les composants.

## 39. V1.6.3 — Inventory, Merchant & Blacksmith Overhaul

Cette version réorganise les écrans d'inventaire, du marchand et du forgeron autour de composants visuels d'objets réutilisables. Les règles de jeu, prix de base, formules, progression et format de sauvegarde restent ceux des systèmes existants.

### 39.1. Composants communs

Les vues partagent les composants `ItemVisual`, `ItemCard`, `ItemDetailsPanel`, `ItemQuantityBadge`, `EquipmentComparison`, `ItemPrice`, `ItemFilters` et `QuantitySelector`, situés dans `src/components/items/`. Les illustrations restent des icônes de remplacement. Les données affichées viennent des définitions et stores existants ; aucune rareté, description ou provenance n'est inventée. Les styles responsives sont définis dans `src/styles/features/_items.scss`, `_inventory.scss`, `_merchant.scss` et `_blacksmith.scss`, chargés par `src/styles/main.scss`.

### 39.2. Inventaire

L'inventaire présente Loot, Equipment et Consumables. La recherche insensible à la casse, les filtres par catégorie et le tri du butin par nom, quantité, valeur unitaire ou valeur totale ne modifient que l'affichage.

Loot distingue les objets ordinaires des trophées de boss et indique quantité, valeur unitaire, valeur totale et éventuel prix de vente ajusté par les talents. L'inventaire ne vend pas directement le butin. Equipment conserve les cartes d'arme et d'armure équipées visibles malgré les filtres et n'affiche que les équipements possédés. Les détails montrent les statistiques de base et effectives, le rang de forge, la comparaison avec l'objet porté et la valeur de revente définie par le prix d'achat initial. Équiper un objet exige une action explicite ; vendre un équipement amélioré avertit de la perte permanente de son rang, sans remboursement des coûts de forge. Consumables n'affiche que les quantités possédées, les effets réels, la maîtrise de potion applicable et les restrictions d'utilisation existantes ; aucune consommation en ville n'est ajoutée.

### 39.3. Marchand

Le marchand conserve ses catégories Weapons, Armor, Potions et Sell Loot, ainsi que l'ordre de progression du catalogue. Les filtres d'équipement distinguent All, Unlocked, Affordable et Owned ; la recherche ne change pas l'état des objets. Les niveaux de progression restent repliables avec leur accessibilité et leurs conditions réelles. L'équipement de départ sans prix d'achat n'est pas présenté comme achetable.

L'achat de potions accepte une quantité entière positive, initialisée à un, modifiable par saisie ou raccourcis. Le prix unitaire reprend le calcul de réduction existant et le coût total exact est affiché avant l'achat. Le store effectue l'achat en une transaction : quantité, or et inventaire sont validés ensemble ; un achat non finançable est refusé sans achat partiel et les clics concurrents sur le même objet sont bloqués pendant l'opération. La promesse de persistance existante est attendue. Le réapprovisionnement automatique continue d'utiliser son chemin existant et ses règles ne changent pas.

Sell Loot distingue le butin ordinaire des trophées/matériaux de forge. La vente individuelle et la vente de tout le butin ordinaire réutilisent les règles de vente et d'arrondi existantes. Sell All Ordinary exclut les trophées et tous les objets protégés par `autoSellPolicy`. La vente manuelle d'un trophée demande confirmation. Les politiques de vente automatique ne sont pas modifiées.

### 39.4. Forgeron

Le forgeron présente les armes et armures réellement possédées, avec les objets équipés mis en évidence. Le filtre Upgrade Available ne conserve que les objets ayant un prochain rang valide, non maximal et dont l'or et le trophée requis sont possédés, lorsque le forgeron est disponible. Les détails affichent rang actuel et prochain rang, aperçu calculé par les formules existantes, coûts exacts, quantité possédée/requise, trophée et donjon source. Les ressources manquantes sont listées. Le rang maximal est affiché sans action d'amélioration disponible ; les équipements sans voie d'amélioration sont identifiés.

### 39.5. Responsive et version

Les catalogues d'équipement du marchand utilisent trois colonnes sur grand écran, deux sur tablette et une sur mobile. L'inventaire et le forgeron réorganisent leurs zones de détails et leurs listes pour les petits écrans. La version d'application est `1.6.3` dans `package.json` et `package-lock.json`.

## 40. V1.6.4 — Talent Tree Overhaul

Cette version remplace la présentation en grandes cartes du talent tree par un arbre interactif compact. Elle ne modifie ni les données historiques des 128 talents, ni leurs IDs, coûts, effets, prérequis, ordre métier, points, règles d'achat ou sauvegardes.

### 40.1. Composants et sources

L'écran s'appuie sur `PageContainer`, `PageHeader` et le bouton du design system. Les composants sous `src/components/talents/` séparent les nœuds, le graphe, le panneau de détails, les progressions et le modèle de présentation. `src/components/TalentTreeView.tsx` reste un point d'entrée de compatibilité pour l'orchestration existante. Aucune bibliothèque de graphe n'est ajoutée.

Les quatre branches conservent leurs couleurs et icônes de branche. Les bonus de résumé et les aperçus d'effet proviennent de `getTalentBonuses` et des définitions de `src/data/talents.ts`. L'écran ne réimplémente pas les règles métier.

### 40.2. Graphe de prérequis

Les chemins sont dérivés des liens `prerequisites` réels. Chaque branche expose son véritable talent racine, son chemin de rangs statistiques et ses talents spéciaux. Une chaîne statistique linéaire est disposée en serpentin compact ; une arête n'est affichée qu'entre deux talents qui se référencent effectivement comme prérequis. Les chaînes de talents spéciaux sont construites de la même façon.

La branche Exploration conserve les chemins statistiques Prosperity/Wisdom et spéciaux. Le point de bifurcation est découvert à partir des dépendances réelles de Swift Expeditions II ; les chemins Rewards et Automation suivent chacun leurs propres chaînes de prérequis. Les sélecteurs mobile affichent Stats, Special, Rewards et Automation lorsque ces chemins existent, sans supprimer ni filtrer les autres talents.

### 40.3. Sélection, état et achat

Un nœud est toujours sélectionnable, y compris si son talent est verrouillé ou coûte plus de points que le solde disponible. Le nœud ne déclenche jamais d'achat. Le panneau de détails présente le coût, la description, l'effet, l'état, chaque prérequis et les points disponibles. Un prérequis peut être sélectionné depuis ce panneau, sans achat automatique.

Seul le bouton explicite `Purchase Talent` appelle la transaction `unlockTalent` existante. Le store reste responsable de la validation des points, prérequis, restrictions de ville et sauvegarde. L'interface conserve la sélection après achat et rend le nouvel état, les bonus, les points et les nœuds accessibles à partir des données restaurées. Les talents achetés affichent `Purchased · Effect Active` sans bouton d'achat ; les achats indisponibles restent désactivés.

`Next Available Talent` apparaît uniquement lorsqu'un talent de la branche est achetable avec les points et prérequis présents. Il sélectionne et amène au nœud, sans l'acheter. La légende différencie Purchased, Available, Locked et Not Enough Points avec texte et icône.

### 40.4. Présentation et responsive

L'en-tête affiche niveau et points disponibles, la progression globale compte les talents et leurs coûts depuis les données et le sélecteur conserve quatre cartes de branche. Le résumé utilise les bonus réels de la branche, avec les détails complémentaires repliables. Les nœuds statistiques mesurent environ 45–50 px sur mobile et 50–52 px sur desktop ; les talents spéciaux utilisent des cartes horizontales compactes. Le panneau de détail de 320 px reste à droite sur grand écran puis passe sous l'arbre. Sur mobile, les branches tiennent sur deux colonnes et des sélecteurs de chemins évitent de comprimer l'arbre.

Les styles sont centralisés dans `src/styles/features/_talents.scss`. Les anciennes règles de l'arbre V1.5.3 et les anciens sélecteurs d'arbre inutilisés sont retirés de `_legacy.scss`. La typographie demeure Roboto et les animations respectent `prefers-reduced-motion`.

## 41. V1.6.5 — Explorer’s Guild Overhaul

Cette version restructure exclusivement la présentation de l’Explorer’s Guild. Les règles de progression, de mission, d’économie, de recrutement, de sauvegarde et d’automatisation restent celles des versions précédentes.

### 41.1. Structure de la guilde

La page utilise `PageContainer`, `PageHeader` et les onglets du design system. Le tableau de bord reste visible au-dessus de quatre onglets : Explorers, Recruitment, Upgrades et Rewards. L’onglet Explorers est sélectionné à l’entrée. Le changement d’onglet et les filtres locaux ne modifient pas l’état persistant et ne génèrent pas de nouvelles offres.

Le dashboard affiche les explorateurs recrutés par rapport aux places ouvertes, les explorateurs actifs par rapport au roster, le Gold réellement réclamable et le Player XP réellement réclamable. Les ressources compactes exposent leur montant exact au survol. Une barre Claim All reste immédiatement sous ces indicateurs ; elle utilise la transaction globale existante, est désactivée en lecture seule ou lorsqu’aucune récompense n’attend, et distingue la valeur du loot du Gold récupérable.

### 41.2. Explorers

Le roster présente des entrées compactes sélectionnables, filtrables par All, Exploring et Idle, avec recherche insensible à la casse et tri par nom, niveau, puissance, vitesse, durée restante de mission ou Gold en attente. Le tri n’altère jamais l’ordre métier sauvegardé. Une seule fiche de détail est affichée à côté du roster sur écran large et sous celui-ci sur écran étroit. La sélection est conservée pendant les mises à jour du scheduler et bascule vers un explorateur restant si le sélectionné est renvoyé.

La fiche détaille le rang, le niveau, la progression personnelle d’Explorer XP, les statistiques effectives fournies par les fonctions de progression, les bonus de niveau et de guilde, la mission active ou l’état inactif, les récompenses déjà obtenues et les commandes de gestion. Le sélecteur d’affectation affiche les donjons, les durées calculées et les conditions réelles d’éligibilité. Les missions actives exigent une confirmation lors d’un changement ou rappel ; le renvoi utilise une confirmation qui explique les pertes et la récupération des récompenses terminées. Le renommage conserve sa validation existante dans une modale du design system.

### 41.3. Recrutement, améliorations et récompenses

Recruitment sépare la gestion des places et l’embauche. Les capacités, coûts, conditions et candidats proviennent des données et actions existantes. La sélection de candidats n’est créée que par l’action de recrutement lorsqu’aucune sélection n’existe ; ouvrir l’onglet ne renouvelle pas les propositions. La modale compare les candidats et expose leur coût et leurs valeurs réelles.

Upgrades affiche uniquement les améliorations collectives existantes, leurs prix, rangs et bonus. Le rang maximal est dérivé de la définition des prix. Rewards distingue Gold, Player XP, valeur et quantité du butin, missions achevées et parts joueur. Les totaux globaux ou individuels appellent les actions de réclamation existantes ; aucune logique de paiement supplémentaire n’est ajoutée.

### 41.4. Multi-onglet, styles et responsive

Le message de lecture seule dépend toujours de `guildWriterActive`. Les actions restent désactivées hors de l’onglet navigateur gestionnaire et les composants ne démarrent aucun scheduler. Les calculs hors ligne, leur limite, les transactions de récompenses et la compatibilité des sauvegardes ne sont pas modifiés.

Les styles dédiés sont dans `src/styles/features/_guild.scss`, chargé par `src/styles/main.scss`. Les anciens styles GuildView ont été retirés de `_legacy.scss`. La mise en page passe à deux colonnes de dashboard sur tablette/mobile, garde quatre onglets répartis sur deux lignes en petit écran, empile roster et détail sur mobile, et passe les candidats en une colonne. La typographie reste Roboto et les transitions respectent `prefers-reduced-motion`.


## 42. V1.6.6 — UX/UI Finalization

Cette version finalise la présentation des statistiques de revenus, des paramètres, du récapitulatif de progression hors ligne et des notifications. Elle ne modifie ni les données de progression, ni les calculs, ni les paiements, ni le système de progression hors ligne.

### 42.1. Income Statistics

La page présente les totaux de Gold, d'XP joueur et de valeur de butin, puis la répartition de chaque total entre Personal Manual, Personal Auto et Guild à partir des agrégats déjà stockés. Les barres et leurs détails exposent les montants et parts calculés par source, avec une présentation textuelle accessible et une légende. Les totaux nuls affichent un état vide sans calcul de pourcentage invalide. Le tableau récapitulatif desktop devient une liste de cartes sources sur petit écran. La valeur de butin reste identifiée comme valeur de base estimée et n'est pas assimilée à du Gold versé. Aucune série temporelle ou statistique horaire n'est déduite.

### 42.2. Settings et sauvegarde

Settings regroupe dans cet ordre Save Management, Statistics, Game Information et Danger Zone. L'état de sauvegarde et son erreur viennent du store existant ; l'heure de la dernière écriture réussie est affichée au format local anglais, et l'absence de sauvegarde est explicite. Export et import chiffrés, validation, confirmations et remise à zéro continuent d'utiliser les services et actions existants. Les opérations incompatibles sont désactivées pendant une opération en cours. L'information de stockage indique « Local · Encrypted » sans revendiquer une protection absolue. La version d'application est lue depuis package.json.

### 42.3. Resume hors ligne et notifications

Le récapitulatif hors ligne utilise la modale partagée, avec la durée réelle d'absence et la durée simulée distinguées lorsque la limite de simulation s'applique. Il sépare missions, Gold et XP joueur en attente, valeur du butin et niveaux effectivement gagnés. Les récompenses de guilde restent présentées comme réclamables, sans les compter comme déjà versées. Le bouton Continue to Town conserve son comportement. Les notifications success, error, warning, info et loading sont réutilisables, empilées sans dépasser trois éléments visibles et fermables. Les erreurs persistantes restent visibles jusqu'à résolution/dismissal au lieu de disparaître comme un succès.

### 42.4. Presentation, responsive et accessibilite

Les vues utilisent les composants de page, de modale et de confirmation partagés ainsi que des styles SCSS de fonctionnalité. Les listes, distributions, cartes de statistiques et modales se réorganisent selon les largeurs disponibles, avec défilement interne pour le résumé hors ligne. Les informations de distribution sont disponibles au clavier et exposées avec des libellés, les actions occupées sont désactivées, et les animations ajoutées respectent prefers-reduced-motion. La police demeure Roboto. Le titre et la langue HTML restent Dungeonrise et anglais ; un favicon SVG local remplace l'icône Vite inutilisée. Les versions de package.json et package-lock.json sont 1.6.6.


## 43. V1.6.7.0 — Art Asset Foundation

Cette version prepare l’integration des illustrations sans inclure ni generer d’images. Les assets utilisent la convention `{prefixe-de-categorie}-{id-reel}.webp`, dans le dossier centralise de leur categorie. Par exemple, `public/assets/art/monsters/monster-giant-rat.webp` correspond a l’ID metier `giant-rat`. Les prefixes et dossiers sont declares une seule fois dans `src/data/artAssetConfig.ts`; les IDs ne sont jamais derives des noms affiches.

### 43.1. Decouverte Vite et resolution

Le plugin local `build/artAssetDiscovery.ts` parcourt `public/assets/art/` au demarrage du serveur et lors du build, puis genere le module virtuel `virtual:dungeonrise-art-assets`. Il ne garde que les fichiers WebP dont le prefixe correspond a la categorie et dont l’ID respecte la forme kebab-case. Aucun import, JSON ou registre par item n’est maintenu a la main. Le module virtuel utilise les memes dossiers/prefixes centralises et les chemins sont prefixes par Vite `BASE_URL`.

En developpement, les ajouts, changements et suppressions de WebP invalident uniquement le module virtuel. `src/data/artAssets.ts` accepte cette mise a jour HMR et notifie les composants d’illustration ; la page et l’expedition active ne sont pas rechargees. Une revision de fichier modifie l’URL pour eviter de reutiliser une image en cache. Les assets sont demandes a l’affichage, les catalogues sont differes et les portraits de combat eager. Aucun prechargement global n’est effectue.

`ArtImage` utilise l’illustration decouverte, sinon conserve l’icone Lucide, son fond et son conteneur. Une image illisible retourne au fallback. L’etat d’erreur est lie a la categorie, l’ID et la revision de l’URL, donc un ID change ou une image remplacee peut etre charge sans boucle. Les images ne sont pas stockees dans les sauvegardes. La banniere panoramique Town utilise l’asset `town-overview.webp` (ID `overview`) seulement s’il est present ; sinon l’entete Town actuel reste visible sans zone vide.

### 43.2. Manifeste et livraison

`ART_ASSETS.md` liste tous les IDs existants pour les six destinations Town, dix donjons, cinquante monstres, quarante equipements, onze consommables, quarante-sept loots, le portrait du joueur et trois portraits generiques de guilde, plus la banniere Town. Le manifeste indique chemin, dimensions recommandees, description disponible et etat de disponibilite. Dans cette livraison, l?illustration Town overview est disponible et les autres illustrations absentes restent marquees Pending ; les fallbacks Lucide continuent de fonctionner. Les versions `package.json` et `package-lock.json` sont `1.6.7.0`.

## 44. V1.7.1 — Illustration & Shared UI Components

### 44.1. Illustrations et composants d'objets

Le manifeste automatique, les IDs métier, la convention WebP, la révision des URL, la résolution via `BASE_URL` et le HMR restent gérés par `build/artAssetDiscovery.ts`, `artAssetConfig.ts` et `artAssets.ts`. `ArtImage` conserve une icône Lucide dans un conteneur dimensionné pendant le chargement, révèle l'image après son chargement et garde le fallback en cas d'échec. Les états de réussite et d'erreur sont associés à la catégorie, l'ID et l'URL révisée ; un remplacement d'asset reçoit donc un nouvel état. Les images déjà chargées restent immédiatement visibles lors d'un remount cosmétique de portrait en combat.

Les variantes de présentation `hero`, `landscape`, `combat`, `encounter`, `item-card`, `item-detail`, `thumbnail`, `loot` et `tooltip` sont des repères CSS responsives, sans imposer de grandes dimensions aux usages non refondus. Town et dungeons utilisent `cover`; monstres, portraits, équipements, consommables et loot utilisent `contain`. `ItemVisual`, `ItemCard` et `LootItemCard` réutilisent `ArtImage` et les fallbacks existants. Les cartes de loot contraignent le portrait dans un cadre carré avec overflow local, taille flexible et contenu séparé ; les grilles de butin gardent des cartes d'environ 170–190 px et n'étirent pas une carte seule. Les cartes de récompenses de guilde reçoivent leur vrai ID de loot et leur catégorie pour découvrir l'illustration disponible.

### 44.2. Tooltips et ressources

Le composant partagé `Tooltip` accepte du contenu React structuré et garde les usages texte. Il propose les variantes `simple`, `detailed`, `item`, `passive` et `stat`, un délai de survol/focus de 200 ms, une seule fiche active, ouverture au toucher, fermeture avec Escape ou clic extérieur, et un portail fixe repositionné selon le viewport. Son niveau d'affichage est inférieur aux modales. Les tooltips de butin exposent les données de l'objet, les quantités et valeurs exactes, la rareté et les notes trophée/forge disponibles. Les capacités passives conservent leur carte actuelle et ouvrent une fiche depuis leur icône avec description, condition réelle et état/progression disponible. Les ressources et totaux utilisent `formatCompactNumber` à l'écran et `formatExactNumber` dans leurs détails accessibles ; les valeurs métier ne sont pas transformées.

### 44.3. Apparence, accessibilité et limites

Settings expose l'option locale `Reduce Animations`, enregistrée indépendamment dans `localStorage` sous `dungeonrise:reduce-animations`. Elle ne change que des transitions décoratives. La préférence système `prefers-reduced-motion` demeure prioritaire et les timers, simulations, attaques et automatisations ne changent pas. Les tokens SCSS partagés regroupent les espacements, rayons, transitions, ombres, couches et tailles de miniatures. La police reste Roboto et les interfaces demeurent en anglais. Le chapitre ne comprend ni refonte des écrans planifiée dans les versions 1.7.2–1.7.6, ni nouvelles mécaniques, ni schéma de sauvegarde. Cette version a été publiée dans les métadonnées comme `1.7.1`, puis validée par le joueur après son playtest.

## 45. V1.7.1.1 — Visual Foundation Hotfix

Ce correctif harmonise des composants visuels introduits en V1.7.1, sans modifier les règles du jeu, les récompenses, les transactions, les timings de combat ni le schéma de sauvegarde.

### 45.1. Cartes de butin et récompenses de guilde

L'inventaire et les récompenses groupées de guilde réutilisent `LootItemCard`, avec la même illustration, quantité, valeur unitaire et totale, prix ajusté applicable, ainsi que les informations de trophée, forge et protection disponibles. La variante compacte reste disponible pour les listes denses. La sélection conserve son action existante et le détail est accessible séparément par tooltip, sans contrôle interactif imbriqué. Les grilles utilisent des colonnes responsives plafonnées afin qu'une carte isolée ne s'étire pas sur toute la page. Les valeurs sont celles des stores et définitions existantes.

Dans les détails d'explorateur de guilde, l'élément `<summary>` est le premier enfant direct de `<details>`. L'action Claim Rewards est un contrôle distinct. Cette structure garde le repli/dépliage natif et l'action de réclamation indépendants.

### 45.2. Illustrations et capacités passives

Les portraits illustrés de combat reçoivent un fondu latéral discret appliqué à l'image réelle dans son conteneur. Le masque ne couvre pas l'illustration et ne s'applique pas au placeholder Lucide ni à son fond. Les cadres et dimensions existants sont conservés.

Les capacités passives sont présentées en lignes compactes ; une seule ligne « Passive Ability » précède une liste de plusieurs passifs. Chaque ligne ouvre un tooltip contenant description, effet, déclencheur et état/progression disponibles. En l'absence d'état de combat, notamment dans Next Encounter, le tooltip ne prétend pas afficher un état courant.

### 45.3. Réduction des animations

La préférence locale Reduce Animations et `prefers-reduced-motion` réduisent/suppriment les mouvements cosmétiques de combat et les flashes. Les nombres de dégâts et de soin demeurent visibles, sans mouvement, pendant leur durée d'affichage déjà définie. Les événements, timers, simulation, attaques et automatisations gardent leur fonctionnement et leurs durées logiques inchangés.

### 45.4. Métadonnées

La version technique de `package.json` et `package-lock.json` est `1.7.1+hotfix.1`, affichée dans l'interface comme `V1.7.1.1`. Après son playtest, cette version est désormais la dernière version validée par le joueur. Aucun lot V1.7.2 ou ultérieur n'est inclus dans ce chapitre.

## 46. V1.7.2 — Town & Exploration Overhaul

Cette livraison refond uniquement les présentations Town et Exploration à partir des composants UI partagés, des données existantes et du système automatique d'illustrations. Les règles de progression, de déblocage, d'expédition, de récompenses, d'économie, de guilde, de forge et d'automatisation ne changent pas. Le schéma de sauvegarde reste inchangé.

### 46.1. Town

Town commence par une bannière panoramique compacte de 200 px environ sur desktop, 180 px sur tablette et 120–160 px sur mobile. Elle charge l'asset `town/overview` par `ArtImage`, recouvre son cadre en `cover`, garde le fallback prévu lorsqu'il manque ou échoue, et place seulement le titre Town en bas à gauche sur un léger fondu sombre. Aucun message de retour ou slogan n'est affiché.

Les six destinations restent Exploration, Inventory, Merchant, Talents, Explorer's Guild et Blacksmith, chacune avec son identifiant et son action de navigation existants. Elles sont présentées dans une grille de trois colonnes desktop, deux colonnes tablette et une colonne mobile, sans carte large. Chaque carte verticale utilise une illustration paysage sur toute sa largeur, un fondu inférieur limité à l'illustration, puis un titre avec icône et des informations dynamiques calculées à partir des données existantes. Les cartes s'étirent naturellement dans chaque rangée ; la surface de navigation est accessible au clavier et les tooltips de ressources restent des contrôles séparés.

Exploration montre les donjons terminés sur le total, leur progression et le prochain donjon réellement déverrouillé et non terminé, ou All dungeons completed. Inventory indique le nombre d'objets de butin sécurisé et la valeur de vente estimée ajustée, distincte du Gold détenu ; les valeurs compactes exposent le montant exact dans le tooltip partagé. Merchant indique le nombre d'améliorations d'équipement achetables par rapport à l'équipement porté, ou No affordable upgrades. Talents expose les points disponibles, les talents débloqués sur le total et la progression, avec mise en avant des points positifs.

Explorer's Guild distingue l'état verrouillé avec le nom exact du donjon requis et le coût de fondation, l'état accessible à fonder avec vérification du Gold, puis l'état fondé. Ce dernier montre les explorateurs actifs sur le roster recruté, les places libres calculées, et Gold, XP et valeur de loot en attente. Rewards Ready n'apparaît qu'en présence de récompenses. La carte ne réclame rien automatiquement ; l'accès à l'écran verrouillé garde le comportement existant. Blacksmith indique son prérequis nommé lorsqu'il est verrouillé et le nombre actuel d'améliorations réellement possibles lorsqu'il est disponible, sinon No upgrades available.

### 46.2. Exploration et catalogue de donjons

Le catalogue conserve les composants de page, la progression, les états d'automatisation, les notifications, prédictions, lancement manuel, paramètres d'automatisation et sessions répétées. Chaque carte utilise l'illustration découverte pour son ID réel de donjon, son fallback Lucide existant et `object-fit: cover`. Une large zone panoramique reçoit un fondu inférieur vers la surface de la carte. La carte ne masque plus les menus d'automatisation ; le menu natif reste navigable au clavier et ses actions conservent les restrictions et explications existantes.

Les cartes exposent directement le rang, le nom, l'état, la difficulté, le nombre de salles, la présence d'un miniboss, les prérequis verrouillés et les actions. La description complète et les mêmes métadonnées sont accessibles dans le tooltip Info partagé, au survol, au focus clavier et au toucher. Aucun détail caché sur les ennemis ou boss n'est ajouté. Un donjon terminé reste rejouable et conserve son menu d'automatisation. L'unique prochain donjon est le premier déverrouillé/non terminé dans l'ordre métier ; son badge Next Objective, son contour doré et son action principale le distinguent. Les donjons verrouillés gardent leurs images légèrement assombries/désaturées sans réduire la lisibilité des textes.

Les filtres sont All, Uncompleted, Completed et Locked. Uncompleted contient uniquement les donjons déverrouillés et non terminés ; Locked contient ceux non terminés et encore verrouillés ; Completed reprend les donjons terminés. Les trois catégories sont disjointes et couvrent le catalogue. Leurs compteurs sont calculés depuis `DUNGEONS`, `completedDungeonIds` et `isDungeonUnlocked`, les résultats gardent l'ordre métier et les vues vides sont spécifiques à chaque filtre. Les changements de filtre ne modifient aucune progression persistée.

### 46.3. Responsive, accessibilité et limites

Town et Exploration utilisent trois colonnes à partir de 1100 px, deux de 600 à 1099 px et une sous 600 px. Les illustrations gardent un ratio proche de 16:9 et des hauteurs contenues ; le catalogue utilise 20 px d'écart desktop, 16 px tablette et 12 px mobile. Les filtres passent en grille 2 × 2 sur mobile ; les boutons restent tactiles, les exigences peuvent revenir à la ligne et les actions de donjon s'empilent sur petit écran. Le drawer d'automatisation conserve ses sections et son contenu, reste défilable et respecte l'inset inférieur mobile. Les mouvements de cartes respectent Reduce Animations et `prefers-reduced-motion`.

La version technique de `package.json` et `package-lock.json` est `1.7.2`. La V1.7.2 est désormais la dernière version validée par le joueur après playtest. V1.7.3 est le lot suivant ; son statut est documenté au §47.

## 47. V1.7.3 — Combat & Expedition Overhaul

Cette livraison refond les interfaces de combat, de suivi des salles, d'inter-salle, de consommables et de rapport d'expédition. Elle ne modifie ni l'équilibrage, ni les statistiques, ni les règles de résolution, les récompenses, les consommables, les transactions, les sauvegardes ou les automatisations. Les illustrations emploient les catégories et identifiants réels du manifeste ; les fallbacks `ArtImage` restent actifs lorsque les fichiers manquent.

### 47.1. Combat et suivi des salles

Sur desktop, les cartes Explorer et Monster gardent deux colonnes de même largeur, alignées en haut et étirées naturellement, avec une colonne VS centrale. Les portraits préexistants, leurs fondus latéraux, les PV actuels et maximum, les barres proportionnelles, le temps restant, la vitesse choisie et les statistiques réellement fournies par le moteur sont conservés. Le texte répétitif sous la barre d'attaque a été retiré et le sélecteur x1/x1.5/x2 a été rapproché de l'en-tête compact d'expédition.

Sur mobile, les mêmes instances des cartes sont empilées et repliées par défaut. Chaque résumé compact conserve portrait, identité, catégorie ou niveau, PV, deux barres, attaque, défense, intervalle et indicateurs de passifs. Un seul panneau de détails est ouvert à la fois ; il expose équipements/bonus ou récompenses/passifs sans changer les données de combat. Les miniatures d'équipement utilisent les IDs de définition, les rangs réels et la statistique effective déjà calculée par la formule de forge ; les tooltips partagés donnent type, base, rang et résultat effectif.

Le suivi de salles utilise une grille adaptative desktop pouvant montrer les dix salles sans défilement. Les tooltips nomment le type, l'adversaire et l'état uniquement après révélation. Les inconnues ne donnent que le numéro et « Unknown encounter ». Sur mobile, le défilement reste local au suivi et se repositionne seulement lors d'un changement de salle ou de phase. Les styles miniboss et boss gardent leurs badges et accents ; une brève introduction purement visuelle du boss ne bloque pas la simulation et respecte les préférences de réduction du mouvement.

Les animations de portrait continuent de consommer les vrais événements et leur durée visuelle est synchronisée à la vitesse de combat. En mobile empilé, l'impulsion d'attaque est verticale et courte. `Reduce Animations` et `prefers-reduced-motion` annulent ou suppriment les effets cosmétiques ; aucun effet ne change `tickAt`, les attaques, les dégâts ou les transitions.

### 47.2. Journaux de combat temporaires

`advanceCombat` conserve son flux de dix événements récents pour les effets et expose en plus le lot exact produit par l'appel courant. Le store ajoute ce lot, dans l'ordre et sans déduplication artificielle, à un journal d'interface propre au combat, plafonné à 2 000 événements. Une indication signale l'omission des événements les plus anciens si cette limite est dépassée. Les simulations de prédiction restent isolées. Ce journal n'entre pas dans la sauvegarde et est vidé au démarrage ou à la remise à zéro du combat.

Combat Log affiche trois événements lorsqu'il est replié, puis l'historique conservé avec défilement interne lorsqu'il est ouvert. Le suivi automatique reste actif seulement lorsque l'utilisateur lit près du bas. Avant la résolution d'un combat terminé, l'interface capture un instantané lié à l'expédition, à l'index de salle et à l'ID/nom du monstre. Last Combat Log réutilise le même composant dans l'inter-salle ; il n'est pas montré pour une salle de trésor et le démarrage du combat suivant vide le journal actif.

### 47.3. Inter-salle, consommables et actions

L'inter-salle garde l'ordre résultat, ressources, Last Combat Log, prochaine rencontre, loot de la salle, Expedition Loot, consommables, notifications d'automatisation puis barre d'actions. Last Combat Log occupe toute la largeur sous les ressources ; il est replié à chaque salle, montre les trois derniers événements et développe l'historique dans une zone à défilement interne. Il n'est pas affiché pour une salle au trésor. Les valeurs sont lues des états réels ; le Gold temporaire demeure distinct du Gold sécurisé. Les cartes de loot partagées ne changent pas. Les consommables restent groupés en Health, Attack et Defense, avec leurs illustrations réelles, quantité et effet essentiel. Les tooltips présentent les valeurs exactes et restrictions existantes. La barre fixe mesure sa hauteur réelle avec `ResizeObserver`, réserve l'espace correspondant sous le contenu et prend en compte les safe areas mobiles.

### 47.4. Rapport, responsive et limites

Le rapport garde les états completed, ended/retreated et failed, les ressources, la durée, la progression, les déblocages, les transactions et les listes de loot déjà fournies par le jeu. Automatic Transactions est fermé par défaut et développe uniquement les lignes et listes existantes, sans exécuter d'action. Return to Exploration reste l'unique navigation du rapport et devient accessible en bas sur mobile. Aucun système ou contenu de gameplay, aucune nouvelle donnée persistée et aucune règle économique ne sont ajoutés.

La version technique de `package.json` et `package-lock.json` est `1.7.3`. V1.7.2 est la dernière version validée par le joueur ; V1.7.3 est documentée et compilée, mais attend son playtest. Town et Exploration de V1.7.2 restent dans leur périmètre inchangé.

## 48. V1.7.4 — Inventory, Merchant, Blacksmith & Guild Overhaul

Ce lot améliore les quatre vues Inventory, Merchant, Blacksmith et Explorer's Guild sans modifier le gameplay, les prix, les récompenses, les conditions d'accès, les transactions ni le format de sauvegarde. Il réutilise `ArtImage`, les cartes d'objets, `LootItemCard`, `EquipmentCard`, `Tooltip`, `Modal`, `QuantitySelector`, `Tabs`, `Select` et les fonctions métier existantes.

### 48.1. Inventory

Les catégories Loot, Equipment et Consumables conservent leurs compteurs, recherche, filtres, tris, valeurs et actions. Les cartes utilisent les illustrations et le fondu partagés ; les équipements affichent leur statistique effective et leur rang de forge, les butins leur quantité et leurs valeurs, et les consommables leur effet et leur quantité. Sous 768 px, les cartes restent en grille de deux colonnes avec `minmax(0, 1fr)`, y compris à 320 px. Les détails sélectionnés s'ouvrent en bottom sheet tactile, avec backdrop, fermeture dédiée et Échap, scroll de page verrouillé/restauré, contenu interne défilant et inset inférieur sécurisé. Aucune fiche n'est ouverte automatiquement au chargement.

### 48.2. Merchant

Le marchand conserve Weapons, Armor, Potions et Sell Loot, les filtres et recherches, les groupes de donjon, les ventes protégées, les transactions en quantité et leurs gardes. Les comparaisons d'équipement utilisent le rang effectif porté ; un item catalogué non possédé est comparé au rang +0. `Upgrade Available` apparaît uniquement pour une pièce non possédée, débloquée, achetable avec le Gold courant et strictement supérieure à l'équipement porté. Les groupes déverrouillés commencent ouverts, les groupes verrouillés fermés, et un changement manuel de leur état n'est pas réappliqué à chaque rendu. Les items verrouillés gardent leur illustration visible, légèrement atténuée. Les cartes de potion passent en grille à deux colonnes compacte sur mobile.

### 48.3. Blacksmith

La liste, le panneau de détail, les coûts, les matériaux et la transaction d'amélioration gardent les fonctions métier existantes. Les cinq rangs sont accessibles avec clavier et tooltip ; chaque tooltip indique rang, statistique effective, gain, coût et état lorsque disponibles. Le panneau Required Materials distingue les ressources suffisantes et insuffisantes ; l'origine du trophée est exposée par le tooltip partagé. Les rangs futurs restent informatifs et le bouton principal ne peut acheter que le rang suivant. Le rang maximal masque le coût et l'action suivants comme auparavant.

### 48.4. Explorer's Guild et revenu estimé

Les quatre onglets, recrutements, missions, améliorations et récoltes existantes sont conservés. Les candidats mettent en évidence tous les ex æquo en meilleure puissance, vitesse et coût, sans recommandation globale. Les récompenses en attente continuent à utiliser `LootItemCard` et apparaissent en deux colonnes sur mobile. Les détails d'un explorateur sélectionné sont présentés dans une bottom sheet mobile ; les portraits conservent l'attribution déterministe et `ArtImage` garde son fallback Lucide lorsqu'un fichier est absent.

`getExpectedGuildHourlyIncome` est une fonction pure, dérivée de l'explorateur actif, du donjon et des rangs d'amélioration. Elle utilise la durée effective issue de vitesse/niveau/améliorations, les bonus existants, les bornes de récompenses et les constantes de partage. Pour les plages entières de Gold et d'XP, elle moyenne les valeurs après `Math.floor`. L'espérance de loot inclut quantités garanties uniformes, butin probabiliste, bonus de quantité et parts joueur ; la valeur est une valeur de revente potentielle, distincte du Gold direct. Les parts appliquées sont sans biais en espérance et proviennent des constantes de données. Le calcul ne tire pas de nombres aléatoires, ne fait pas avancer les missions, ne crédite aucune récompense, n'altère pas l'historique et n'est pas sauvegardé. Un explorateur inactif affiche `No Active Mission` et zéro. Les détails donnent revenu exact, durée moyenne et missions théoriques par heure ; les valeurs sont recalculées seulement quand les attributs utiles changent, pas à chaque tick de progression.

La version technique de `package.json` et `package-lock.json` est `1.7.4`. V1.7.4 ne démarre pas le lot suivant et ne change aucun schéma persistant.

## 49. V1.7.4.1 — Inventory, Merchant & Blacksmith Hotfix

Ce correctif ne change aucune mécanique, donnée d'équilibrage, transaction ou sauvegarde.

Les nœuds de forge gardent chacun une boîte de 48 px sur desktop, 40 px sous 421 px et 36 px sous 361 px. Leurs wrappers Tooltip sont fixes et non-rétrécissables ; seules les quatre lignes de connexion s'étirent. Les nœuds restent alignés, carrés et accessibles au clavier, avec un état rempli, suivant ou verrouillé dérivé du rang réel.

Les cartes d'armes, d'armures et de potions du marchand utilisent la même illustration carrée que les cartes Loot : image contenue et centrée, surface neutre, fallback Lucide agrandi en l'absence d'asset et fondu inférieur de 18 % vers le fond de la carte. Les couleurs de catégorie restent dans les icônes de fallback et les accents. Les prix de potions conservent l'unité, le total suit la quantité, et le bouton montre le coût de l'achat lorsqu'il est disponible.

Dans Inventory, chaque panneau latéral permanent porte une classe dédiée desktop et est masqué sous 768 px. La grille occupe alors toute la largeur ; les détails existent uniquement dans la bottom sheet mobile. Le passage au desktop démonte la sheet, libère le scroll et conserve l'ID sélectionné. Les sélecteurs mobile utilisent `max-width: 767px`, sans masquer globalement le composant partagé `ItemDetailsPanel`.

La version npm utilise `1.7.4+hotfix.1`, transformée par l'affichage existant en `V1.7.4.1`.

## 50. V1.7.4.2 — Blacksmith & Merchant Final Visual Hotfix

Ce correctif est visuel uniquement et ne change aucune fonctionnalité métier, prix, statistique, équilibrage, transaction ou sauvegarde.

Le rail de rangs de la forge distingue explicitement les nœuds (`forge-rank-node`) des traits (`forge-rank-connector`). Sur desktop (768 px et plus), les nœuds mesurent 64 × 64 px avec texte 16 px et icône 18 px. Sous 768 px, les tailles précédentes restent en place : 48 px, puis 40 px sous 421 px et 36 px sous 361 px, avec les textes et icônes mobiles conservés. Les traits sont des lignes horizontales de 2 px, centrées sur les nœuds, en gris (#414653) ou cuivre (#C18A54) quand le rang relié est validé. Les cinq rangs restent contenus dans la largeur disponible.

Seules les cartes d'armes et d'armures du catalogue Merchant deviennent compactes sur desktop. Leur grille utilise des colonnes de 176 à 190 px et s'aligne au début de la rangée au lieu d'étirer un petit groupe. Leur illustration carrée, son fondu, les données, comparaisons, badges, prix, déblocages, tooltips et boutons restent inchangés. Les cartes de potions, de vente, d'inventaire, de récompenses et d'expédition ne prennent pas cette variante ; mobile conserve les dimensions et la grille validées.

La version npm utilise `1.7.4+hotfix.2`, transformée par l'affichage existant en `V1.7.4.2`.

### 47.5. Correctifs après playtest

Les listes Loot Found, Expedition Loot, Loot Secured et Loot Lost utilisent deux colonnes de même largeur sur mobile, sans modifier la grille desktop ni les autres vues de loot. La barre d'actions inter-salle renouvelle son verrou anti-double-clic pour chaque paire expédition/salle. Ainsi, si une transition synchrone vers une salle au trésor conserve le composant inter-salle monté, le verrou de la salle précédente n'empêche pas la décision suivante ; les gardes de transition métier, dont `automationTransitionInFlight`, restent actives. Aucun Gold, XP ou loot n'est recalculé ou attribué par ce correctif.

## 51. V1.7.5 — Talents Overhaul

Cette livraison refond uniquement l’ergonomie de consultation de l’arbre existant. Les 128 définitions, coûts, IDs, prérequis, effets, transactions et sauvegardes restent inchangés. Chaque rendu monte seulement la branche sélectionnée ; les comptes et la progression sont calculés depuis `TALENTS`, et les connexions proviennent des véritables prérequis.

Les quatre onglets de branche affichent compte acquis, progression et nombre de talents immédiatement achetables selon le solde de TP. Une branche conserve sa dernière sélection pendant la session. Le résumé montre trois effets principaux issus des talents acquis et garde les autres effets dans « All Branch Effects ». La progression globale compte les talents acquis séparément des TP investis et du coût total.

Les talents statistiques forment un serpentin dont le nombre de colonnes s’adapte à la largeur mesurée ; les connexions entre rangs et changements de ligne suivent les prérequis réels. Les nœuds affichent l’icône d’effet, nom/rang réel, effet principal, coût et état. Les talents spéciaux restent dans des chaînes compactes ; les embranchements Rewards et Automation d’Exploration restent après Swift Expeditions II. Les états Purchased, Available, Not Enough Points, Locked et Selected ont des présentations distinctes. Les nœuds utilisent le Tooltip partagé, sans attribut `title` natif.

Après une transaction réussie par l’action existante `unlockTalent`, l’interface lit les IDs post-transaction dans Zustand. Un unique successeur dont tous les prérequis sont satisfaits est automatiquement sélectionné, même si son coût excède les TP restants. Plusieurs successeurs sont présentés dans « Choose Your Next Talent » sans en acheter aucun ; aucun successeur laisse le talent acquis sélectionné. Une transaction refusée ne change pas la sélection et aucune action d’achat n’est déclenchée par un effet React. Les états de branche, sélection, sous-chemin et bottom sheet restent locaux à l’interface.

Le panneau de détails compare Attack, Defense, Maximum HP et Attack Interval avec `calculatePlayerStats`, les équipements équipés et leurs rangs de forge réels, sans bonus temporaire d’expédition. Les autres effets réutilisent les bonus calculés ; pour un talent déjà acquis, la prévisualisation ne l’ajoute pas une seconde fois. Description et effet ne sont pas répétés. Les prérequis réels restent consultables et ne déclenchent jamais un achat.

À 767 px et moins, les branches s’affichent en grille 2 × 2, l’arbre prend la largeur disponible et les sous-onglets Stats, Special, Rewards et Automation restent sans débordement horizontal. Le panneau desktop est retiré de la disposition ; la fiche sélectionnée s’ouvre dans une bottom sheet basée sur `Modal`, avec focus piégé/restauré, Échap, contenu défilable et achat sticky. Un achat successif garde la fiche ouverte. Les transitions et le défilement respectent Reduce Animations et `prefers-reduced-motion` ; un seul Toast de résultat est conservé.

Les critères de validation couvrent les 128 talents, les quatre branches, les coûts/prérequis, les achats linéaires et les embranchements, les comparaisons de stats, les sauvegardes existantes, le clavier et les largeurs de 1920 à 320 px. Les scénarios manuels navigateur restent à exécuter avant validation joueur. Les versions npm de `package.json` et `package-lock.json` sont `1.7.5`.

## 52. V1.7.5.1 — Talent Tree Visual Hotfix

Ce correctif ne change aucune définition de talent, statistique, condition de déblocage, transaction ni donnée sauvegardée.

Les rangées de talents statistiques utilisent une grille explicite dont le nombre de colonnes reste calculé selon la largeur disponible. Les rangées normales occupent les colonnes depuis la gauche ; les rangées inversées sont alignées depuis la droite. Une rangée incomplète garde ainsi ses emplacements de colonnes sans créer de cartes vides interactives, et les traits ne sont rendus que pour les liens de prérequis réels. La largeur retenue par colonne tient compte de la carte et de son connecteur afin d’éviter leur chevauchement.

Les nœuds spéciaux, dont les branches Rewards et Automation, ainsi que leurs wrappers Tooltip, occupent toute la largeur de leur colonne. Ils gardent leur hauteur et leur icône existantes, avec une zone centrale flexible pour les noms longs et une indication d’état distincte du coût à droite. Les nœuds compacts linéaires et la racine conservent leur largeur dédiée. Les connecteurs verticaux restent centrés.

La version technique npm de `package.json` et `package-lock.json` est `1.7.5+hotfix.1`, affichée comme `V1.7.5.1` par le formateur de version existant.

## 53. V1.7.6.1 — Visual Bugfixes

Cette livraison corrige l'affichage sans changer l'équilibrage, les mécaniques de gameplay, les récompenses, les statistiques d'objets, les talents, les transactions ni la structure des sauvegardes. La version npm est `1.7.6.1`, affichée comme `V1.7.6.1`.

Les variantes compactes d'illustration dans les lignes de vente et la liste du Blacksmith sont contraintes aux dimensions de leur case. Les cartes de loot ordinaires et les trophées réservent les mêmes lignes au nom, au badge de trophée, à la valeur unitaire et au total ; les prix restent alignés en bas. Le trophée reste identifiable par son badge et sa bordure, tandis que sa rareté, son rôle de matériau et sa protection de vente automatique sont consultables dans le Tooltip partagé. Les cartes remplissent la hauteur de leur ligne et les grilles mobiles gardent deux colonnes lorsque la largeur le permet.

Le composant de notification partagé expose les variantes success, error, warning, info et loading, ferme une notification au clic, termine sa fermeture par une transition courte et nettoie ses minuteries sans les relancer aux rendus ordinaires. Le conteneur ne capture pas les clics hors des notifications, respecte les safe areas, se place au-dessus de la barre d'actions lors d'une expédition active et les animations suivent `prefers-reduced-motion`. L'application garde au plus deux notifications ordinaires, regroupe une montée de niveau par son ID de groupe et met à jour son intervalle de niveaux ainsi que ses points de talent depuis les changements réels du store. Les notifications importantes restent prioritaires.

`CompactValue` réutilise le formateur compact et le Tooltip commun : les nombres abrégés exposent leur valeur exacte et leur unité. Les statistiques de combat, quantités, rangs et valeurs de transaction gardent leur précision. Les estimations de revente de Town, Inventory, Merchant, Guild et des récompenses d'expédition appliquent le bonus actif une seule fois à l'aide de `adjustedLootSale`. Leurs détails distinguent valeur de base, bonus, valeur estimée et Gold réellement détenu. La protection des trophées contre la vente automatique reste inchangée. Les statistiques historiques Income Statistics continuent de représenter la valeur de base des loots sécurisés.

Dans Inventory, Guild Explorers et Blacksmith, le panneau suit le premier élément réellement visible si la sélection sort du filtre et disparaît si aucun résultat n'existe. Sur mobile, une sélection automatique ne lance pas la bottom sheet ; une fiche invalide est fermée. Les talents acquis affichent leur effet actif sans comparaison identique ; l'arbre complet et Town indiquent l'achèvement. Les améliorations de guilde au rang maximal ne montrent plus de gain futur nul, et l'équipement de forge au rang +5 garde ses cinq nœuds, son rang maximal et sa statistique effective sans coût fictif.

Combat et Next Encounter utilisent le même badge compact de capacité passive. Next Encounter ne présente pas d'état d'activation futur et conserve les informations de salles révélées par le système existant. Les ajustements d'interface ne changent aucun effet de capacité ni calcul de combat.

La compilation de production passe avec `npm.cmd run build`. Les vérifications responsive et d'interaction dans un navigateur restent à effectuer manuellement avant validation visuelle.

## 54. V1.7.6.2 — Final UX Improvements

Cette version conserve les règles d'équilibrage et les illustrations validées. La bannière Town et les cartes des bâtiments utilisent des dimensions plus compactes et responsives. L'Exploration propose une liste de favoris composée uniquement de donjons accessibles, un filtre Favorites, un raccourci vers le dernier donjon lancé et conserve le filtre choisi. Le dernier donjon n'est mis à jour qu'au lancement effectif d'une expédition personnelle (manuelle, automatique ou répétée), jamais par les missions de guilde.

Inventory conserve son mode Grid par défaut et propose Compact, des tris adaptés aux loots, équipements et consommables, ainsi qu'un sens de tri. Les cartes et panneaux de détails existants restent la source de contenu ; la sélection reste stable lors du changement de présentation. Merchant propose les filtres combinables Upgrades Only et Affordable Only. La comparaison d'amélioration utilise les statistiques effectives, rang de forge inclus, y compris pour un objet déjà possédé. L'ouverture manuelle des paliers est conservée.

Les panneaux de détails Inventory, Blacksmith, Talents et Guild restent sticky dans leurs colonnes desktop, sous la navbar et avec un défilement interne lorsque nécessaire ; leurs présentations mobiles existantes restent en place. Guild Explorers affiche une estimation horaire des revenus nets pour les explorateurs en mission active. Gold, XP et valeur de vente du loot sont distincts ; les tris individuels réutilisent les mêmes calculs et exposent le taux correspondant dans chaque ligne.

Le panneau d'une session répétée est replié par défaut. Stop after expedition laisse finir l'expédition courante, règle ses transactions et empêche le départ suivant ; Resume Repeat annule cette demande tant que la session n'est pas clôturée. Switch to manual ferme le bilan automatique, arrête ses décisions et ses redémarrages, mais conserve les PV, buffs, combat, progression et récompenses non sécurisées de l'expédition courante. L'origine statistique Personal Auto ou Personal Manual est figée au lancement de l'expédition et ne change pas lors d'un passage en manuel. Une session clôturée ne reçoit plus de statistiques ultérieures. Le retour sticky du rapport reste l'unique action de retour.

Les préférences d'interface sont enregistrées dans la sauvegarde chiffrée existante sous le schéma 18. Les migrations précédentes fournissent des valeurs par défaut ; identifiants de donjon invalides et valeurs d'énumération invalides sont filtrés ou remplacés. Aucune session d'automatisation, modale, tooltip, bottom sheet, survol ou position de défilement n'est persistée. Le suivi du dernier donjon et les préférences ne modifient pas les récompenses.

La compilation de production a été exécutée avec `npm.cmd run build`. Les parcours d'interaction et les contrôles visuels aux tailles indiquées par la spécification doivent encore être vérifiés manuellement dans un navigateur avant validation visuelle.

## 55. V1.7.6.3 — Responsive & Performance

Cette livraison ne change ni les règles de jeu, ni les tables de contenu, ni les illustrations, ni les récompenses. Elle ne développe aucun contenu V1.8 et ne modifie pas le schéma de sauvegarde 18.

Le viewport accepte `viewport-fit=cover`. La navbar mobile tient compte de l'encoche supérieure et des safe areas latérales ; l'application, les panneaux sticky, les modales, les popovers et les bottom sheets utilisent `dvh` avec un fallback `vh`. Le clipping horizontal global du body a été retiré afin qu'un éventuel débordement reste visible et puisse être corrigé à sa source. Les petites commandes tactiles existantes (fermeture, sélection de mode, vitesse, quantité et tri) disposent d'une zone d'au moins 44 px lorsque le pointeur est tactile.

Pendant un combat, la coque App n'écoute plus les objets complets du store combat et de l'expédition. Elle utilise des sélecteurs ciblés et shallow ; les cartes du joueur et du monstre lisent leurs états animés séparément. Le moteur conserve la même référence aux événements et états passifs tant qu'ils n'ont pas changé, et le store conserve la même référence au journal lorsqu'aucun nouvel événement n'est créé. La boucle `requestAnimationFrame` ne tourne que pendant un combat actif. Ces changements ne modifient pas les deltas simulés, les attaques ou les récompenses. Le panneau d'une session répétée met son horloge d'affichage à jour chaque seconde seulement pendant une session active.

Inventory, Merchant, Blacksmith, Talents, Guild, Settings et Income Statistics sont chargés à la demande dans sept chunks fonctionnels avec un fallback de chargement discret. Town, Exploration et les composants essentiels de combat restent dans le chunk initial. Le build observé produit un chunk initial d'environ 652 kB non compressé et 181 kB gzip ; Vite conserve un avertissement au seuil de 500 kB. Aucun outil d'analyse supplémentaire ni benchmark n'a été ajouté. Le découpage réduit le transfert initial, mais le chunk principal reste au-dessus du seuil d'avertissement.

À la V1.7.6.3, le service de sauvegarde conserve sa file d'écriture séquentielle, son verrou et son chiffrement, et prend un snapshot JSON indépendant avant les opérations asynchrones. Le schéma 18 est celui de cette version ; la collection de talismans et sa migration au schéma 19 sont décrites au §56.

Les données de donjons, monstres, équipements et loots continuent d'être décrites par des listes à identifiants stables, et les calculs de statistiques restent centralisés. L'emplacement d'équipement conserve les deux catégories réellement définies (weapon et armor) ; aucun emplacement hypothétique n'a été ajouté. Les structures de talents et de contenus continuent à être présentées depuis leurs données existantes. Une abstraction générique des emplacements ou statistiques n'est pas ajoutée avant la définition de la V1.8.

La compilation `npm.cmd run build` passe. Une tentative de lancer Microsoft Edge headless pour les vérifications visuelles n'a pas démarré : le processus graphique Chromium a terminé sur une erreur de GPU sous cet environnement. Aucune résolution, aucun parcours d'interface ni Safari iOS ne sont donc déclarés testés ; la validation visuelle reste à faire dans un navigateur normal.

## 56. V1.8 — Legendary Talismans

Cette section couvre la fondation **V1.8.1** et distingue les bonus ultérieurs des données déjà enregistrées.

### 56.1. Collection et données

Les talismans légendaires constituent une collection permanente séparée de l'inventaire. Une définition statique unique par donjon est publiée dans `src/data/legendaryTalismans.ts`; les identifiants de collection sont les seuls éléments persistés. Ils ne sont ni équipables, ni vendables, ni forgeables et ne modifient pas encore les statistiques.

Les montants des effets sont des ratios décimaux : `0.02` signifie 2 %. Les probabilités de drop suivent la même convention, avec un tirage réussi uniquement quand `randomValue < dropChance`.

| ID | Donjon | Boss final (ID) | Talisman | Drop | Effet(s) défini(s), inactif(s) en 1.8.1 |
| --- | --- | --- | --- | ---: | --- |
| `matriarchs-charm` | `rat-nest` | `rat-matriarch` | Matriarch's Charm | 2 % | +2 % Attack |
| `forgotten-amulet` | `forgotten-caverns` | `goblin-chief` | Forgotten Amulet | 1,75 % | +2 % Defense |
| `miners-heart` | `abandoned-mines` | `deepstone-golem` | Miner's Heart | 1,5 % | +5 % Max HP |
| `soulstone` | `sunken-crypt` | `crypt-warden` | Soulstone | 1,25 % | +10 % Potion Healing |
| `emberheart` | `emberfall-keep` | `ashen-commander` | Emberheart | 1 % | +5 % Attack against Final Bosses |
| `venomroot-pendant` | `venomroot-burrows` | `venomroot-queen` | Venomroot Pendant | 0,8 % | 5 % Attack Interval Reduction |
| `stormglass-jewel` | `stormglass-sanctum` | `stormglass-archon` | Stormglass Jewel | 0,65 % | +8 % Personal XP |
| `hollow-kings-sigil` | `the-hollow-citadel` | `the-hollow-king` | Hollow King's Sigil | 0,5 % | +10 % Personal Gold |
| `frozen-heart` | `frostveil-bastion` | `frostbound-colossus` | Frozen Heart | 0,35 % | 5 % Incoming Damage Reduction |
| `sovereigns-relic` | `duskspire-vault` | `dread-sovereign` | Sovereign's Relic | 0,25 % | +5 % Attack, +5 % Defense, +10 % Max HP |

Chaque définition porte aussi une clé d'illustration future `art/talismans/<id>`. Aucun fichier image n'est créé ou modifié en V1.8.1.

### 56.2. Acquisition

Une seule tentative indépendante a lieu à la résolution d'une victoire personnelle contre le boss signalé par les données comme boss, dans la dernière salle de l'expédition. Le donjon sert à retrouver sa définition ; aucun nom affiché n'est utilisé comme identifiant. Le tirage du talisman est distinct du loot normal et est effectué après les tirages ordinaires afin de conserver leur séquence. Aucun bonus de chance, de loot, de guilde, d'économie, de talent ou de première victoire ne l'affecte.

Les combats ordinaires, miniboss, trésors, retraite, défaite, missions de guilde et progression hors ligne ne lancent pas de tentative. Une découverte ne change pas les réglages ni le statut d'une session automatisée ou répétée. `resolveCombat` quitte immédiatement si la salle n'est plus en phase de combat ; la salle finale passe synchroniquement en résultat avant toute attente de sauvegarde, ce qui empêche un second appel de relancer le tirage, même si le premier a échoué. Les talismans déjà présents sont exclus avant l'appel aléatoire. L'ajout lui-même est idempotent.

Lors d'une nouvelle découverte, l'ID est ajouté à la collection et exposé sur le résultat de cette expédition via `discoveredTalismanId`. La finalisation existante enregistre la collection dans la sauvegarde, avant le démarrage de l'expédition répétée suivante. Une sauvegarde de victoire historique ne rejoue pas le combat et ne déclenche aucun tirage.

### 56.3. Sauvegarde et compatibilité

Le schéma chiffré passe de 18 à 19. Les versions antérieures sont toujours lues via leurs migrations existantes et reçoivent `discoveredTalismanIds: []` ; leurs donjons achevés, trophées et autres éléments ne donnent aucune découverte rétroactive. Les imports et exports comprennent maintenant la collection. Le chargement filtre les IDs inconnus et retire les doublons ; la sauvegarde ne stocke pas les définitions complètes. Réinitialiser ou supprimer la progression vide aussi la collection. Aucun bonus n'est appliqué pendant la restauration.

### 56.4. Découpage des versions

- **V1.8.1 (ce lot)** : modèles, dix définitions, tirage et acquisition, collection persistante, résultat de découverte, compatibilité du schéma 19. Aucun bonus effectif et aucune interface Talismans.
- **V1.8.2 (ce lot)** : activation des effets cumulés des talismans, avec snapshot par expédition personnelle. Les définitions et probabilités de V1.8.1 ne changent pas ; la guilde reste isolée.
- **V1.8.3 (prévu)** : interface définitive de collection, états découverts/inconnus et notifications légendaires.
- **V1.8.4 (prévu)** : intégration des illustrations réelles.

Le build de production est requis pour valider l'implémentation. Les tests de seuils avec source aléatoire injectée sont des vérifications locales de la fonction pure et ne créent aucun bouton de triche ni probabilité de test dans l'application.

### 56.5. V1.8.2 — Bonus permanents

Les bonus sont recalculés depuis les IDs découverts et les définitions de `src/data/legendaryTalismans.ts`. `getTalismanBonuses` déduplique les IDs, ignore les inconnus/non découverts et additionne les ratios d'un même effet (par exemple 0,02 + 0,05 = 0,07). Les ratios agrégés ne sont pas persistés. La collection vide conserve exactement les résultats pré-talisman.

Au début de chaque expédition personnelle, le store capture un snapshot immutable des bonus. Combat réel, consommables, récompenses et prédictions utilisent ce snapshot jusqu'à la fin. Une découverte pendant le boss final est immédiatement ajoutée à la collection et sauvegardée, mais ne change ni ce combat ni ses récompenses ; l'expédition répétée suivante calcule un nouveau snapshot avant son premier combat. Les écrans de ville affichent les statistiques prévisionnelles depuis la collection actuelle. Aucun changement de bonus ne soigne ni ne change les PV d'une expédition déjà en cours. Aucun snapshot de session active n'est persisté et le schéma de sauvegarde 19 reste inchangé.

Les statistiques permanentes sont d'abord calculées avec la formule existante (base, équipement, rangs de forge et talents). Pour chaque ratio positif Attack, Defense ou Max HP, le gain vaut `max(1, round(baseEffectiveStat × ratio))`, appliqué une fois après agrégation. Les bonus plats temporaires d'attaque/défense sont ajoutés ensuite et ne sont donc pas amplifiés. Venomroot applique son ratio d'intervalle après l'arrondi des modificateurs de talent, sans arrondi en secondes et avec la limite minimale de 1 ms.

Soulstone applique `round((base healing + Potion Mastery) × (1 + ratio))` uniquement aux potions de soin, avec plafond des PV manquants et sans changer les règles d'utilisation. Second Wind, Resting Place, autres soins et potions de statistiques restent inchangés. Emberheart applique `max(1, round(attack after boss talents and temporary buffs × ratio))` uniquement au boss final identifié par le type `boss` de la salle ; Opening Strike fixe n'est pas multiplié. Le moteur de prédiction partage les mêmes règles et le même moteur de simulation.

Frozen Heart applique l'arrondi normal du moteur (`round(damage × (1 - ratio))`) une seule fois après la défense, les réductions existantes et les dégâts bonus du chemin passif. Un dégât nul reste nul. Stormglass augmente l'XP des récompenses de combat personnelles ; Hollow King's Sigil augmente le Gold des combats personnels et des salles de trésor. Les rapports Personal Manual/Auto enregistrent les montants réellement accordés sans ajouter de source de revenu talisman. Ventes de loot/équipement, trésors d'objets, guilde, missions, gains hors ligne et statistiques historiques ne reçoivent aucun bonus.

Les comparaisons d'équipement d'Inventory évaluent l'attaque/défense totale actuelle puis recalculent la même statistique avec l'objet simulé, en conservant talents, forge et bonus de talisman. Les valeurs d'objets du Blacksmith restent les statistiques effectives d'objet/rang ; les valeurs finales du personnage utilisent le calcul centralisé.

- **V1.8.1** : fondation, collection persistante, acquisition et compatibilité du schéma 19.
- **V1.8.2** : bonus effectifs appliqués aux règles personnelles décrites ci-dessus.
- **V1.8.3 (à venir)** : interface de collection.
- **V1.8.4 (à venir)** : illustrations et équilibrage final.
