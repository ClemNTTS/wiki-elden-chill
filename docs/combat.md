# Combat et statistiques

## Résolution automatique

Le héros est toujours à gauche, l’ennemi à droite, devant le décor de la zone. Le combat se résout par tours. La partie fractionnaire des attaques supplémentaires donne une chance d’attaque de plus : la Dextérité n’a donc pas de paliers secs. Chaque impact peut esquiver, critiquer et appliquer un statut.

Vous ne prenez que deux décisions pendant un combat : **déclencher la cendre** et **vous replier**.

## Pronostic

Sous les barres de vie, le jeu traduit l’état du combat en une phrase : « vous tenez ≈ 4 coups, il en tient ≈ 9 ». C’est une estimation — dégâts = attaque × 100 / armure, sans critiques, esquives ni afflictions — mais elle dit ce que les barres seules ne disent pas : 200 PV face à un loup ou face à un troll ne valent pas la même chose. Sous **3 coups encaissables**, la situation est signalée critique : c’est le moment de la cendre ou du repli.

Chaque soin affiche un chiffre vert sur le héros, et les PV d’un ennemi peuvent descendre sous zéro après le coup fatal : c’est voulu, cela montre le surplus de dégâts.

## Les quatre statistiques

| Statistique | Rôle réel |
| --- | --- |
| <img class="gi gi-inline" src="/game/stats/vigor.png" alt="">**Vigueur** | PV, soins et base de certains effets. |
| <img class="gi gi-inline" src="/game/stats/strength.png" alt="">**Force** | Socle des dégâts physiques par attaque. |
| <img class="gi gi-inline" src="/game/stats/dexterity.png" alt="">**Dextérité** | Attaques, esquive (maximum 50 %), armure et Force effective. |
| <img class="gi gi-inline" src="/game/stats/intelligence.png" alt="">**Intelligence** | Dégâts magiques après l’armure, runes et Force effective. |

La courbe d’attaques suit `(Dextérité / 60)^1,75` et récompense une spécialisation nette. L’Intelligence ajoute **0,8 dégât magique par point**, après la division par l’armure, et **1 % de runes par point** (plafond +150 %).

La statistique effective dominante décide aussi de l’[apparence du héros](./art#le-sans-eclat).

## Mitigation de boss (« Mitig Boss »)

**Mitig Boss** est le pourcentage de dégâts que vous réduisez **uniquement contre les attaques des boss**. Il ne diminue ni les dégâts des ennemis ordinaires, ni les dégâts que vous leur infligez.

Par exemple, avec **12 % de Mitig Boss**, une attaque de boss qui devrait infliger 100 dégâts n’en inflige plus que **88**. La valeur affichée dans la fiche de personnage est votre total actif, issu notamment de l’équipement, des panoplies et des atouts d’expédition.

## Armure et critiques

L’armure divise les dégâts physiques. Les dégâts magiques sont ajoutés ensuite, ce qui donne à l’Intelligence son identité contre les ennemis blindés.

Le critique utilise une ressource séparée : **1 point tous les 10 niveaux**, soit 15 au niveau 150.

| Axe | Base | Gain par point |
| --- | ---: | ---: |
| Chance | 5 % | +5 points de pourcentage |
| Multiplicateur | ×1,5 | +0,25 |

Au-dessus de 100 %, l’excédent de chance devient la probabilité d’un **super-critique**, qui double le multiplicateur.

Les dégâts de zone conservent leur rôle contre les groupes ; lorsqu’il ne reste qu’une cible, ils lui infligent désormais **50 %** de leur valeur au lieu d’être perdus.

## Afflictions

Les afflictions sont posées par certains coups, cendres, objets, dangers de biome ou phases de boss. Elles sont visibles sous les combattants, chacune avec son icône ; le [bestiaire](./bestiary) indique lesquelles chaque créature inflige. Il existe deux fonctionnements :

- Les **cumuls** ne disparaissent pas seuls : l’icône affiche leur nombre, jusqu’à ce qu’un seuil les consomme.
- Les **durées** diminuent au début du tour de la cible. Leur effet se produit alors une dernière fois avant leur disparition.

Les dégâts périodiques de **poison**, **putréfaction** et **brûlure** infligés à un ennemi peuvent critiquer. Leur bonus critique ne vaut que la moitié du bonus normal.

## Afflictions à cumuls

### <img class="gi gi-inline" src="/game/status/bleed.png" alt="">Saignement

Chaque charge augmente de **10 %** la chance d’hémorragie au prochain coup porté contre la cible. Si elle se déclenche, l’hémorragie ajoute **20 % des dégâts bruts du coup par charge** ; toutes les charges de saignement sont ensuite consommées. Par exemple, 3 charges donnent 30 % de chance d’ajouter 60 % des dégâts bruts de l’attaque.

Le saignement ne possède pas de résistance dédiée : il faut empêcher les applications, réduire les charges avec un effet d’équipement ou déclencher l’hémorragie avant qu’elles ne s’accumulent trop.

### <img class="gi gi-inline" src="/game/status/frostbite.png" alt="">Gelure

À **10 charges**, la gelure éclate au prochain coup : elle ajoute des dégâts égaux à **10 % des PV maximum de la cible + 30**, avec un plafond de **6 fois les dégâts bruts du coup**. Contre un boss, ces dégâts sont réduits de 30 %. L’explosion retire aussi **20 d’armure** à la cible. Les 10 charges sont consommées, mais les éventuelles charges excédentaires restent.

La Résistance Gel réduit les charges reçues, sans pouvoir les annuler entièrement.

### <img class="gi gi-inline" src="/game/status/toxin.png" alt="">Toxine

La Toxine est la montée en puissance propre à la **Faux du Charognard**. Chaque tic de poison qu’elle inflige à un ennemi ajoute 1 cumul de Toxine. À **8 cumuls**, elle explose au prochain coup et ajoute **8 % des PV maximum de la cible + 20** dégâts, plafonnés à **6 fois les dégâts bruts du coup**. Les cumuls du seuil sont consommés et les éventuels excédents restent.

Avec les trois pièces de la panoplie **Charognard toxique**, le seuil tombe à **6 cumuls**. La Toxine n’est pas appliquée par le poison ordinaire : elle nécessite cette arme.

### <img class="gi gi-inline" src="/game/status/madness.png" alt="">Folie

À **8 charges**, la folie explose au prochain coup : elle ajoute **150 % des dégâts bruts du coup + 40**, puis applique **1 tour d’étourdissement**. Huit charges sont consommées et les charges au-delà du seuil sont conservées.

La Résistance Folie réduit les charges reçues ; elle aide donc à retarder l’explosion plutôt qu’à la rendre impossible.

### <img class="gi gi-inline" src="/game/status/death_blight.png" alt="">Fléau mortel

À **12 charges**, le fléau mortel inflige un supplément égal à **12 % des PV maximum de la cible**, plafonné à **6 fois les dégâts bruts du coup**. Toutes ses charges sont alors retirées. C’est l’affliction conçue pour rester dangereuse contre les très grandes réserves de PV.

## Afflictions à durée

### <img class="gi gi-inline" src="/game/status/poison.png" alt="">Poison

Le poison inflige des dégâts au début de chaque tour pendant sa durée. Sur le joueur, les dégâts dépendent du niveau ; sur un ennemi, ils correspondent à **1 % de ses PV maximum**, augmentés de **50 % de l’Intelligence effective** du joueur. Réappliquer le poison ne cumule pas les dégâts : cela conserve la plus longue durée. Certains effets peuvent aussi convertir une partie de ces dégâts en soin.

La Résistance Poison réduit à la fois la durée reçue et les dégâts subis, sans jamais supprimer complètement l’effet.

### <img class="gi gi-inline" src="/game/status/scarlet_rot.png" alt="">Putréfaction

La putréfaction inflige des dégâts au début de chaque tour pendant sa durée. Sa base est de **5 % des PV maximum** de la cible. Sur le joueur, la Résistance Putréfaction réduit ces dégâts. Sur un ennemi, les dégâts sont plafonnés à **la moitié des dégâts infligés par le joueur pendant son tour** (sauf le premier tic, qui peut être à pleine puissance).

Comme le poison, une nouvelle application prolonge au mieux la durée existante au lieu d’ajouter un second effet. La Résistance Putréfaction réduit également la durée reçue.

### <img class="gi gi-inline" src="/game/status/burn.png" alt="">Brûlure

La brûlure inflige des dégâts au début de chaque tour pendant sa durée. Elle est plus forte quand la cible a déjà perdu des PV : elle prend le plus petit résultat entre **3 % des PV maximum du joueur** (2 % pour un ennemi) et **10 % des PV manquants**. Sur un ennemi, elle reçoit aussi **50 % de l’Intelligence effective** du joueur, plafonnés à la moitié des dégâts infligés pendant le tour. Réappliquer la brûlure conserve la durée la plus longue.

Il n’existe pas de statistique de résistance à la brûlure : les réductions spécifiques offertes par certains équipements restent le moyen de la contenir.

### <img class="gi gi-inline" src="/game/status/stun.png" alt="">Étourdissement

L’étourdissement fait perdre le tour suivant. Il ne provoque pas de dégâts et sa durée ne se cumule pas : une nouvelle application garde seulement la durée la plus longue. Il peut notamment être provoqué par la folie.

### <img class="gi gi-inline" src="/game/status/sleep.png" alt="">Sommeil

Le sommeil fait aussi perdre le tour suivant, mais il disparaît dès que la cible reçoit le moindre dégât. Contrairement à l’étourdissement, il faut donc l’exploiter avec des dégâts sur la durée ou comme fenêtre de répit : frapper immédiatement une cible endormie la réveille.

## Résistances et réduction des effets

Les résistances réduisent les charges ou durées appliquées par les dangers et attaques : **Gelure** réduit les charges de gelure, tandis que **Poison**, **Folie** et **Putréfaction** réduisent leur application respective. Même avec beaucoup de résistance, une application réussie laisse toujours au moins une charge ou un tour. Les équipements qui retirent directement des charges ou des tours s’ajoutent à cette protection.

## Autres effets

- <img class="gi gi-inline" src="/game/status/thorns.png" alt="">**Épines** renvoie à l’attaquant **15 % des dégâts reçus**, plus la moitié de votre Vigueur effective quand c’est vous qui les portez.
- <img class="gi gi-inline" src="/game/status/dew_protection.png" alt="">**Protection de Rosée** est un effet bénéfique : il renforce votre défense tant qu’il dure.

Les [traits de zone](./biomes#traits-de-zone) ajoutent leurs propres règles : soins interdits, repli impossible, poison ambiant, ennemis qui se renforcent à chaque tour.
