---
layout: home
hero:
  name: Elden Chill
  text: Le grimoire du Sans-Éclat
  tagline: Campagne, builds, bestiaire, afflictions et renaissance — catalogues et visuels tirés directement du jeu.
  image:
    src: /game/scenes/camp-aube.webp
    alt: Le camp d’Elden Chill à l’aube
  actions:
    - theme: brand
      text: Bien commencer
      link: /getting-started
    - theme: alt
      text: Explorer l’atlas
      link: /biomes
    - theme: alt
      text: Jouer
      link: https://elden-chill.fr
features:
  - icon: { src: /game/stats/strength.png, width: 40, height: 40 }
    title: Construire un build
    details: Trois objets, une cendre, quatre statistiques et des synergies qui comptent davantage que le niveau brut.
    link: /items
  - icon: { src: /game/emblems/crown.png, width: 40, height: 40 }
    title: Choisir sa route
    details: Une campagne ramifiée en dix chapitres, avec détours, zones à trait et niveaux mesurés.
    link: /biomes
  - icon: { src: /game/status/burn.png, width: 40, height: 40 }
    title: Lire le combat
    details: Pronostic, afflictions, phases de boss — tout ce qui décide du repli ou de la cendre.
    link: /combat
  - icon: { src: /game/emblems/claw.png, width: 40, height: 40 }
    title: Connaître l’ennemi
    details: Chaque créature avec sa silhouette, ses chiffres, ses afflictions et son butin.
    link: /bestiary
  - icon: { src: /game/status/dew_protection.png, width: 40, height: 40 }
    title: Préparer l’expédition
    details: Bénédictions, atouts, événements et contrats de zone avant chaque départ.
    link: /preparation
  - icon: { src: /game/emblems/star.png, width: 40, height: 40 }
    title: Recommencer plus fort
    details: Renaissance, arbre permanent et quatre épreuves après la campagne.
    link: /rebirth
---

<script setup>
import meta from "./.vitepress/meta.json";
</script>

## Le jeu en une minute

**Elden Chill** est un RPG incrémental solo dans le navigateur. Au camp, vous dépensez vos runes, équipez une arme, une armure, un accessoire et une cendre. En expédition, les combats s’enchaînent automatiquement : continuer augmente le rendement, mais une défaite fait perdre les runes portées.

La décision centrale reste : **pousser plus loin, ou rentrer sécuriser ses gains ?**

<div class="chiffres">
  <div><strong>{{ meta.zones }}</strong><span>zones</span></div>
  <div><strong>{{ meta.creatures }}</strong><span>créatures</span></div>
  <div><strong>{{ meta.boss }}</strong><span>boss</span></div>
  <div><strong>{{ meta.objets }}</strong><span>objets</span></div>
  <div><strong>{{ meta.panoplies }}</strong><span>panoplies</span></div>
  <div><strong>{{ meta.cendres }}</strong><span>cendres</span></div>
</div>

<div class="grille-scenes">
  <figure class="scene"><img src="/game/art/01-camp-depart.webp" alt="Le camp, point de départ"><figcaption>Le camp : on y revient entre deux expéditions.</figcaption></figure>
  <figure class="scene"><img src="/game/art/03-boss-gauntlet.webp" alt="Le défilé des boss"><figcaption>La route : chaque boss principal relève le plafond de niveau.</figcaption></figure>
</div>

Ce wiki suit le jeu en **version {{ meta.version }}** (révision `{{ meta.revision }}`, {{ meta.date }}). Ses catalogues et ses icônes sont régénérés depuis les modules du jeu pour éviter toute dérive.

- [Apprendre la boucle de jeu](./getting-started)
- [Comprendre les statistiques et le combat](./combat)
- [Parcourir la galerie](./art)
- [Consulter l’état des données](./data)

::: warning Œuvre de fan
Elden Chill est une œuvre de fan non commerciale inspirée par l’atmosphère d’Elden Ring, sans affiliation avec FromSoftware. Aucun fichier du jeu d’origine n’est utilisé.
:::
