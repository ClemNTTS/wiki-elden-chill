import { defineConfig } from "vitepress";

const BASE = "/wiki-elden-chill/";

export default defineConfig({
  lang: "fr-FR",
  base: BASE,
  // Un seul thème, comme le jeu : la palette nocturne n'a pas de pendant clair.
  appearance: "force-dark",
  title: "Elden Chill",
  titleTemplate: ":title — Wiki",
  description: "Le grimoire officiel et à jour d’Elden Chill.",
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: `${BASE}game/logo.svg` }],
    ["link", { rel: "alternate icon", href: `${BASE}favicon.ico` }],
    ["meta", { name: "theme-color", content: "#100e0d" }],
    ["meta", { property: "og:title", content: "Elden Chill — Wiki" }],
    ["meta", { property: "og:description", content: "Campagne, builds, bestiaire et renaissance d’Elden Chill." }],
  ],
  themeConfig: {
    logo: "/game/logo.svg",
    siteTitle: "Elden Chill · Wiki",
    search: { provider: "local" },
    nav: [
      { text: "Commencer", link: "/getting-started" },
      { text: "Campagne", link: "/biomes" },
      { text: "Builds", link: "/items" },
      { text: "Bestiaire", link: "/bestiary" },
      { text: "Galerie", link: "/art" },
      { text: "Jouer", link: "https://elden-chill.fr" },
    ],
    sidebar: [
      {
        text: "Le jeu",
        items: [
          { text: "Vue d’ensemble", link: "/" },
          { text: "Bien commencer", link: "/getting-started" },
          { text: "Combat et statistiques", link: "/combat" },
          { text: "Systèmes d’expédition", link: "/systems" },
          { text: "Préparation", link: "/preparation" },
        ],
      },
      {
        text: "Encyclopédie",
        items: [
          { text: "Atlas des biomes", link: "/biomes" },
          { text: "Équipement et panoplies", link: "/items" },
          { text: "Cendres de guerre", link: "/ashes" },
          { text: "Bestiaire", link: "/bestiary" },
          { text: "Galerie", link: "/art" },
        ],
      },
      {
        text: "Fin de partie",
        items: [
          { text: "Renaissance et épreuves", link: "/rebirth" },
          { text: "Équilibrage", link: "/balance" },
          { text: "État des données", link: "/data" },
        ],
      },
    ],
    outline: { level: [2, 3], label: "Sur cette page" },
    docFooter: { prev: "Page précédente", next: "Page suivante" },
    returnToTopLabel: "Retour en haut",
    sidebarMenuLabel: "Menu",
    darkModeSwitchLabel: "Apparence",
    editLink: {
      pattern: "https://github.com/ClemNTTS/wiki-elden-chill/edit/main/docs/:path",
      text: "Corriger cette page",
    },
    socialLinks: [{ icon: "github", link: "https://github.com/ClemNTTS/elden-chill" }],
    footer: {
      message: "Que la Grâce guide tes pas.",
      copyright: "Elden Chill · œuvre de fan non affiliée à FromSoftware",
    },
  },
});
