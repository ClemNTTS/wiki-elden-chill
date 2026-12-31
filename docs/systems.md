# Systèmes d’expédition

## Cycles et risque

Une expédition enchaîne rencontres, site de grâce et boss. Après chaque cycle, le nombre d’ennemis augmente de **25 %**. Les runes de base d’un cycle terminé sont sécurisées ; seule la prime de Ferveur reste exposée jusqu’au retour.

### Ferveur

Enchaîner les cycles sans rentrer fait monter la **Ferveur**, jusqu’au rang 10. Chaque rang place **25 % de runes supplémentaires** dans une réserve fragile et augmente la menace des ennemis de **12 %**. Les runes de base restent sécurisées à chaque cycle ; la réserve de Ferveur n’est versée qu’en rentrant volontairement au camp et elle est entièrement perdue en cas de mort.

Au rang 3, la Ferveur ajoute un tirage de butin ; au rang 6, elle augmente aussi la rareté du butin. Après le rang 10, la prime n’augmente plus, mais le danger continue de croître : rester indéfiniment n’est donc jamais gratuit.

## Automatisation

- **Redémarrage automatique** relance le biome après une mort et se coupe après cinq échecs sans cycle nettoyé.
- **Arrêt après cycle** rentre au camp après le nombre choisi ; zéro signifie ne jamais s’arrêter.

La coupure du redémarrage automatique se lit : elle est rappelée au bilan de l’expédition et par une puce au camp, jusqu’à ce que vous retouchiez le réglage.

## Pendant votre absence

Deux mécanismes distincts récompensent le temps passé loin du jeu.

### Runes d’absence

Onglet fermé, le camp continue de rapporter :

**runes = durée d’absence × débit de votre dernière expédition × 10 %**

- Le **débit** est ce que vous avez réellement gagné par seconde lors de votre dernière expédition d’au moins une minute : il suit votre build et votre zone.
- Il faut au moins **5 minutes** d’absence, et le temps ne rapporte plus au-delà de **8 heures**.
- À 10 %, une nuit de huit heures vaut environ cinquante minutes de jeu : jouer rapporte toujours plus qu’attendre.

### Réserve de vitesse

L’absence alimente aussi une réserve de temps, jusqu’à **une heure**. Activée pendant une expédition, elle accélère la boucle par **3** : une seconde réelle fait progresser trois secondes de jeu et consomme les deux secondes gagnées. Une heure de réserve tient donc trente minutes réelles. Le jeu rattrape également les minuteurs ralentis par un onglet en arrière-plan, dans une limite qui évite une longue rafale au retour.

## Événements

Caravane perdue, patrouille rare, autel oublié, piège ou choix de route peuvent accorder des runes, améliorer le butin, forcer une élite, purifier les effets, renforcer un danger ou débloquer une préparation.

## Contrats de zone

À partir du **niveau 100**, un contrat propose de retourner dans une zone déjà visitée. Un seul contrat est actif à la fois. Ses objectifs peuvent demander de vaincre des créatures ou des rares, finir des cycles, tuer un boss, atteindre un rang de Ferveur, obtenir un butin donné ou respecter une contrainte (par exemple ne pas mourir ou ne pas utiliser de cendre).

Les contrats sont communs, rares ou légendaires. Leur tirage commence avec les poids **62 / 30 / 1** : un légendaire est donc rare au départ. Honorer un contrat commun ajoute **1 Faveur**, un rare en ajoute **3**. La Faveur augmente le poids du légendaire jusqu’à 39 points : à son maximum, le prochain tirage a environ **30 %** de chance d’être légendaire. Tirer un légendaire remet la Faveur à zéro.

Les rares et légendaires peuvent avoir une échéance en cycles, mieux rémunérée mais perdue si elle expire. Un légendaire peut aussi lancer une chaîne de trois contrats dans des zones différentes. Les récompenses sont calculées sur le niveau du joueur : les contrats rares donnent un objet exclusif, les légendaires ajoutent un niveau ; les pièces exclusives de contrat appartiennent aux cinq panoplies d’archétype.

Un contrat en cours peut être relancé après **24 heures** à compter de sa demande. Un contrat expiré peut en revanche être remplacé immédiatement. La Faveur et le contrat actif sont conservés à la sauvegarde.

## Phases de boss

Certains boss changent de comportement lorsqu’ils franchissent leur seuil de seconde phase. Ils peuvent notamment se régénérer, doubler leur armure, attaquer plus vite, drainer des PV, imposer une affliction à chaque tour, renvoyer des dégâts, invoquer des échos ou changer d’affliction. Ces comportements se contrent par le build — pénétration, armure, dégâts de zone ou résistances — et non par une action manuelle pendant le combat automatique.

La liste complète des comportements est dans le [bestiaire](./bestiary#comportements-de-seconde-phase).

## Traits de zone

Quatorze zones tardives imposent une règle propre — festival sanglant, brume toxique, contrat de sang, repli interdit… Elle est annoncée sur la fiche de zone et se prépare avec la bonne bénédiction. Voir l’[atlas](./biomes#traits-de-zone).

## Le camp

### Zone conseillée et danger

Le camp répond à une seule question : « par où je repars ? ». Il propose la **zone ouverte la plus dure qui reste confortable** à votre niveau, et la repropose dès qu’elle change. Le libellé de danger d’une zone — Promenade, Mesuré, Dangereux, Mortel, Suicidaire — compare votre niveau au niveau de survie et de confort *mesurés* face à son boss.

### Butin par build

Chaque objet porte l’icône du build qu’il sert : <img class="gi gi-inline" src="/game/stats/vigor.png" alt="Vigueur"><img class="gi gi-inline" src="/game/stats/strength.png" alt="Force"><img class="gi gi-inline" src="/game/stats/dexterity.png" alt="Dextérité"><img class="gi gi-inline" src="/game/stats/intelligence.png" alt="Intelligence">. La règle : la statistique que l’objet *lit* (conversion, condition) désigne son build ; à défaut, celle qu’il *donne*. Sur la carte, le filtre « Butin pour » met en avant les zones utiles à votre build.

### Builds enregistrés

Trois emplacements mémorisent arme, armure, accessoire et cendre, rechargeables d’un clic. Ni statistique ni niveau n’y sont stockés : c’est un raccourci, pas une source de puissance. Un objet dont la condition n’est plus remplie n’est pas rechargé — l’emplacement reste vide et vous êtes prévenu.

### Inventaire

Filtres et recherche sont en tête de la liste. Chaque carte dit à quoi sert l’objet, affiche sa jauge de doublons et une pastille « Équipé » ou « Mieux · +N % ». Les meilleurs objets passent en tête, ceux dont la condition manque en fin de liste.

### Les actes et le mode Contempler

Le paysage du camp change quatre fois au fil des boss principaux — aube, nuit des lacs, crépuscule des braises, temps des cendres — et repart de l’aube à chaque renaissance. Le bouton **Contempler** efface tous les panneaux : restent le décor, le feu et le héros. Voir la [galerie](./art#le-camp-acte-par-acte).

## Journal et Codex

Le journal conserve événements, choix, déblocages, grands butins et points de passage, plus un résumé de la dernière expédition.

Le Codex tient en **cinq onglets**, chacun avec son compteur : Boss, Monstres, Panoplies, Zones, Événements. Boss, monstres et panoplies montrent tout, l’inconnu en silhouette ; zones et événements ne listent que le connu. Il compte aussi vos **victoires sur le boss de chaque zone**. Ces découvertes survivent à la renaissance.
