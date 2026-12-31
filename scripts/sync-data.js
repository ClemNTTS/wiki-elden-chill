/*
 * Synchronise le wiki avec le dépôt du jeu.
 *
 * Les modules du jeu sont importés TELS QUELS, derrière le bouchon DOM que le
 * jeu fournit pour ses propres tests (tools/headless-stub.mjs). L'ancienne
 * version évaluait chaque fichier après avoir retiré ses imports : le premier
 * import ajouté côté jeu la cassait.
 *
 * Deux sorties :
 *   - les pages générées de docs/ (catalogues, bestiaire, atlas, galerie) ;
 *   - un manifeste de visuels, découpé par scripts/build-assets.py.
 *
 * Usage : npm run sync   (ELDEN_CHILL_GAME_PATH pour un autre emplacement)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GAME = path.resolve(ROOT, process.env.ELDEN_CHILL_GAME_PATH || "../elden-chill");
const DOCS = path.join(ROOT, "docs");
const jeu = (fichier) => import(pathToFileURL(path.join(GAME, fichier)).href);

const { mountDomStub } = await jeu("tools/headless-stub.mjs");
mountDomStub();

const { ITEM_SETS, HAZARD_LABELS, CONTRACT_ITEM_IDS, SETS_PAR_ARCHETYPE, CONTRACTS_MIN_LEVEL } = await jeu("constants.js");
const { ITEMS } = await jeu("item.js");
const { MONSTERS } = await jeu("monster.js");
const { BIOMES, LOOT_TABLES } = await jeu("biome.js");
const { FINAL_BIOME_ID, REBIRTH_NODES, TRIALS, LEVEL_CAP_BASE, LEVEL_PER_MAIN_BOSS, MAIN_BOSS_BIOMES, POINTS_PER_REBIRTH, REBIRTH_RUNE_BONUS, REBIRTH_LEVEL_BONUS } = await jeu("rebirth.js");
const { BIOME_GUIDE, BIOME_ORDER, getBiomePowerBand } = await jeu("world-map.js");
const { ASHES_OF_WAR } = await jeu("ashes.js");
const { BLESSINGS, PREP_CONSUMABLES, PREPARATION_UNLOCKS, EVENT_DEFS, getBiomeHazards } = await jeu("systems.js");
const icons = await jeu("icons.js");
const { getMonsterVisual, TINTS, EMBLEM_NAMES } = await jeu("monster-visuals.js");
const sprites = await jeu("sprites.js");
const { STATUS_EFFECTS } = await jeu("status.js");
const { BIOME_TRAITS } = await jeu("biome-traits.js");
const { COMPORTEMENTS } = await jeu("boss-phases.js");
const decors = await jeu("decors.js");
const { ACTES } = await jeu("camp-decor.js");
const { DEBUT } = await jeu("debut.js");

/* ------------------------------------------------------------------ */
/* Texte                                                               */
/* ------------------------------------------------------------------ */

// Le HTML généré est compilé par Vue : `{{` ouvrirait une interpolation.
const html = (v = "") => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\{\{/g, "{&#8203;{");
const sansBalises = (v = "") => String(v).replace(/<\/?(em|span|b|strong|i|small|br)\b[^>]*>/gi, "").replace(/\s+/g, " ").trim();
const texte = (v = "") => html(sansBalises(v));
const cellule = (v = "") => String(v).replace(/\|/g, "\\|").replace(/\n/g, " ");
const pct = (v) => (Number.isFinite(v) ? `${Math.round(v * 100)} %` : "—");
const nombre = (v) => (Number.isFinite(v) ? v.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0") : "—");
const ancre = (v) => String(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ecrire = (nom, corps) => fs.writeFileSync(path.join(DOCS, nom), `${corps.trim()}\n`);
const ENTETE = "<!-- Page générée par `npm run sync` : corrigez la donnée dans le jeu, pas ici. -->";

/* ------------------------------------------------------------------ */
/* Visuels                                                             */
/* ------------------------------------------------------------------ */

const ops = new Map();
const visuel = (op) => { ops.set(op.out, op); return `/game/${op.out}`; };
const img = (src, classe, alt = "", taille = null) =>
  src ? `<img class="gi ${classe}" src="${src}" alt="${html(alt)}"${alt ? ` title="${html(alt)}"` : ""}${taille ? ` width="${taille}" height="${taille}"` : ""} loading="lazy">` : "";

const decoupe = (icone, sortie, echelle) =>
  icone && icons.ATLASES[icone.atlas]
    ? visuel({ op: "crop", src: icons.ATLASES[icone.atlas].src, cell: icons.ATLASES[icone.atlas].src.includes("-32") ? 32 : icons.ICON_CELL, col: icone.col, row: icone.row, scale: echelle, out: sortie })
    : null;

const iconeObjet = (id, niveau = 1) => decoupe(icons.getItemIcon(id, niveau), niveau === 1 ? `items/${id}.png` : `items/${id}-niv${niveau}.png`, 3);
const iconeCendre = (id) => decoupe(icons.getAshIcon(id), `ashes/${id}.png`, 3);
const iconeStat = (id) => decoupe(icons.getStatIcon(id, 2), `stats/${id}.png`, 1);
const iconeStatut = (id) => decoupe(icons.getStatusIcon(id, 2), `status/${id.toLowerCase()}.png`, 1);
const iconeEmbleme = (nom) => decoupe(icons.getEmblemIcon(nom), `emblems/${nom}.png`, 2);

const spriteMonstre = (id) => {
  const { archetype, tint, emblem } = getMonsterVisual(id);
  const src = visuel({ op: "anim", src: sprites.getMonsterSheetFile(archetype), cell: sprites.getMonsterCell(archetype), row: sprites.MONSTER_ROWS.idle[0], frames: sprites.MONSTER_ROWS.idle[1], fps: sprites.MONSTER_FPS.idle, ramp: TINTS[tint], out: `monsters/${archetype}-${tint}.png` });
  return { src, emblem, archetype, tint };
};
const portrait = (id, classe = "gi-mon") => {
  const m = MONSTERS[id];
  if (!m) return "";
  const { src, emblem } = spriteMonstre(id);
  const palier = m.isBoss ? "is-boss" : m.isRare ? "is-rare" : "";
  return `<span class="mon ${palier}">${img(src, classe, m.name)}${emblem ? img(iconeEmbleme(emblem), "gi-emblem", "") : ""}</span>`;
};

const STATUTS = Object.keys(STATUS_EFFECTS);
const pastilleStatut = (id, avecNom = true) => {
  const s = STATUS_EFFECTS[id];
  if (!s) return html(id);
  return `<span class="statut">${img(iconeStatut(id), "gi-inline", avecNom ? "" : s.name)}${avecNom ? html(s.name) : ""}</span>`;
};
const STATUT_DE_DANGER = { poison: "POISON", gel: "FROSTBITE", folie: "MADNESS", putrefaction: "SCARLET_ROT" };
const pastilleDanger = (h) => (STATUT_DE_DANGER[h] ? `<span class="statut">${img(iconeStatut(STATUT_DE_DANGER[h]), "gi-inline", "")}${html(HAZARD_LABELS[h] || h)}</span>` : html(HAZARD_LABELS[h] || h));

const RARETES = { commun: "Commun", rare: "Rare", legendaire: "Légendaire", relique: "Relique" };
const RANG_RARETE = Object.keys(RARETES);
const puceRarete = (r = "commun") => `<span class="chip rar-${r}">${RARETES[r] || r}</span>`;
const objetEnLigne = (id) => (ITEMS[id] ? `<span class="objet-ligne">${img(iconeObjet(id), "gi-inline", "")}${html(ITEMS[id].name)}</span>` : html(id));

const vignetteButin = (d) => {
  if (d.id && ITEMS[d.id]) return `<span class="cadre rar-${ITEMS[d.id].rarity || "commun"}">${img(iconeObjet(d.id), "gi-item gi-item--petit", `${ITEMS[d.id].name} · ${pct(d.chance)}`)}</span>`;
  if (d.ashId && ASHES_OF_WAR[d.ashId]) return `<span class="cadre rar-rare">${img(iconeCendre(d.ashId), "gi-item gi-item--petit", `Cendre : ${ASHES_OF_WAR[d.ashId].name} · ${pct(d.chance)}`)}</span>`;
  return "";
};
const vignettes = (liste) => [...new Set((liste || []).map(vignetteButin).filter(Boolean))].join("");

/* ------------------------------------------------------------------ */
/* Index croisés                                                       */
/* ------------------------------------------------------------------ */

const nomZone = (id) => BIOMES[id]?.name || id;
const nomMonstre = (id) => MONSTERS[id]?.name || id || "—";
const zonesDe = new Map();
const noter = (monstre, zone) => { if (!monstre) return; if (!zonesDe.has(monstre)) zonesDe.set(monstre, new Set()); zonesDe.get(monstre).add(zone); };
for (const [id, b] of Object.entries(BIOMES)) { noter(b.boss, id); for (const m of [...(b.monsters || []), ...(b.rareMonsters || [])]) noter(m, id); }
// Compagnons et invocations : rattachés aux zones de leur maître.
for (const [id, m] of Object.entries(MONSTERS)) {
  for (const lie of [m.companion].flat().filter((v) => typeof v === "string"))
    for (const zone of zonesDe.get(id) || []) noter(lie, zone);
}
const zonesDuMonstre = (id) => [...(zonesDe.get(id) || [])];

const sources = new Map();
const source = (objet, libelle) => { if (!sources.has(objet)) sources.set(objet, []); if (!sources.get(objet).includes(libelle)) sources.get(objet).push(libelle); };
for (const [zone, table] of Object.entries(LOOT_TABLES)) for (const d of table) source(d.id, `Boss · ${nomZone(zone)} (${pct(d.chance)})`);
for (const m of Object.values(MONSTERS)) for (const d of m.drops || []) if (d.id) source(d.id, `${m.name} (${pct(d.chance)})`);
for (const id of CONTRACT_ITEM_IDS) source(id, "Contrat de zone");
const sourcesCendre = new Map();
for (const m of Object.values(MONSTERS)) for (const d of m.drops || []) if (d.ashId) { if (!sourcesCendre.has(d.ashId)) sourcesCendre.set(d.ashId, new Set()); sourcesCendre.get(d.ashId).add(`${m.name} (${pct(d.chance)})`); }

/* ------------------------------------------------------------------ */
/* Équipement                                                          */
/* ------------------------------------------------------------------ */

const ARCHETYPE_DE_SET = Object.fromEntries(Object.entries(SETS_PAR_ARCHETYPE).map(([k, v]) => [v, k]));
const NOM_STAT = { vigor: "Vigueur", strength: "Force", dexterity: "Dextérité", intelligence: "Intelligence" };
const requis = (i) => Object.entries(i.requiert || {}).map(([s, n]) => `<span class="statut">${img(iconeStat(s), "gi-inline", "")}${n} ${NOM_STAT[s] || s}</span>`).join(" ");

const ligneObjet = ([id, i]) => {
  const set = i.set && ITEM_SETS[i.set] ? `<br><a class="set-lien" href="#${ancre(ITEM_SETS[i.set].name)}">${html(ITEM_SETS[i.set].name)}</a>` : "";
  const condition = i.requiert ? `<br><span class="requis">Requiert ${requis(i)}</span>` : "";
  const origine = (sources.get(id) || []).slice(0, 3).map(html).join("<br>") || "—";
  return `| <span class="cadre rar-${i.rarity || "commun"}">${img(iconeObjet(id), "gi-item", i.name)}</span> | **${html(i.name)}**<br>${puceRarete(i.rarity)}${set}${condition} | ${cellule(texte(i.description))} | ${cellule(origine)} |`;
};
const tableObjets = (type) => {
  const lignes = Object.entries(ITEMS).filter(([, i]) => i.type === type)
    .sort(([, a], [, b]) => RANG_RARETE.indexOf(a.rarity) - RANG_RARETE.indexOf(b.rarity) || a.name.localeCompare(b.name, "fr"));
  return { n: lignes.length, table: `| | Objet | Effet | Obtention |\n| :---: | --- | --- | --- |\n${lignes.map(ligneObjet).join("\n")}` };
};
const armes = tableObjets("Arme"), armures = tableObjets("Armure"), accessoires = tableObjets("Accessoire");

const panoplies = Object.entries(ITEM_SETS).map(([id, set]) => {
  const pieces = Object.entries(ITEMS).filter(([, i]) => i.set === id);
  const vignettes = pieces.map(([pid, p]) => `<span class="cadre rar-${p.rarity || "commun"}">${img(iconeObjet(pid), "gi-item", p.name)}</span>`).join("");
  const voie = ARCHETYPE_DE_SET[id] ? ` <span class="chip rar-legendaire">Panoplie de contrat${NOM_STAT[ARCHETYPE_DE_SET[id]] ? ` · ${NOM_STAT[ARCHETYPE_DE_SET[id]]}` : " · Afflictions"}</span>` : "";
  const bonus = Object.entries(set.bonuses || {}).map(([n, b]) => `- **${n} pièces** — ${texte(b.desc)}`).join("\n");
  return `### ${set.name}\n\n<div class="set-pieces">${vignettes}${voie}</div>\n\n*${pieces.map(([, p]) => p.name).join(" · ") || "Aucune pièce référencée"}*\n\n${bonus}`;
}).join("\n\n");

const armeTemoin = "iron_sword";
const paliers = [];
for (let n = 1, vu = new Set(); n <= 60; n++) { const a = icons.getItemIcon(armeTemoin, n)?.atlas; if (a && !vu.has(a)) { vu.add(a); paliers.push(n); } }
const bandeMetal = paliers.map((n) => `<figure>${img(iconeObjet(armeTemoin, n), "gi-item", `${ITEMS[armeTemoin].name}, niveau ${n}`)}<figcaption>Niv. ${n}+</figcaption></figure>`).join("");

ecrire("items.md", `---\npageClass: page-large\n---\n\n# Équipement et panoplies

${ENTETE}

> **${Object.keys(ITEMS).length} objets** — ${armes.n} armes, ${armures.n} armures, ${accessoires.n} accessoires — et **${Object.keys(ITEM_SETS).length} panoplies**.

Le build tient dans trois emplacements : une arme, une armure et un accessoire. Les doublons améliorent l’objet. La rareté pondère le butin et colore le cadre ; les synergies restent la vraie source de puissance.

${Object.keys(RARETES).map(puceRarete).join(" ")}

Le métal d’une arme suit son niveau : l’amélioration se lit sur l’icône, sans texte.

<div class="bande-icones">${bandeMetal}</div>

::: tip Objets à condition
Certains objets **requièrent** une statistique investie. Sous le seuil, le jeu refuse de les équiper ; un objet déjà porté dont la condition tombe est ignoré en combat, effets à l’impact compris.
:::

## Armes

${armes.table}

## Armures

${armures.table}

## Accessoires

${accessoires.table}

## Panoplies

Porter plusieurs pièces d’une même panoplie active ses bonus. Les cinq panoplies de contrat ne s’obtiennent que par les [contrats de zone](./systems#contrats-de-zone).

${panoplies}`);

/* ------------------------------------------------------------------ */
/* Cendres de guerre                                                   */
/* ------------------------------------------------------------------ */

const ELEMENTS = { water: "Eau", wind: "Vent", earth: "Terre", ice: "Givre", lightning: "Foudre" };
const cendres = Object.entries(ASHES_OF_WAR).map(([id, a]) => {
  let charges = "variable";
  try { charges = a.maxUses ?? "spéciale"; } catch { /* accesseur dépendant de la partie */ }
  const origine = id === DEBUT.CENDRE_DE_DEPART ? "Cendre de départ" : [...(sourcesCendre.get(id) || [])].slice(0, 2).join(" · ") || "Événements et progression";
  return `<div class="carte"><div class="carte-tete"><span class="cadre rar-rare">${img(iconeCendre(id), "gi-item", a.name)}</span><div><h3 id="${ancre(a.name)}">${html(a.name)}</h3><span class="chip">Charges : ${html(charges)}</span>${sprites.ASH_ELEMENTS[id] ? ` <span class="chip">${ELEMENTS[sprites.ASH_ELEMENTS[id]]}</span>` : ""}</div></div><p>${texte(a.description)}</p><p class="discret">${html(origine)}</p></div>`;
}).join("\n");
ecrire("ashes.md", `---\npageClass: page-large\n---\n\n# Cendres de guerre

${ENTETE}

> **${Object.keys(ASHES_OF_WAR).length} cendres** dans la version actuelle.

Une seule cendre peut être équipée. C’est, avec le repli, la seule décision prise *pendant* le combat. Ses charges sont limitées par expédition ; le nœud **Grâce persistante** de la [renaissance](./rebirth) en ajoute.

<div class="grille-cartes">
${cendres}
</div>`);

/* ------------------------------------------------------------------ */
/* Bestiaire                                                           */
/* ------------------------------------------------------------------ */

const butinBoss = {};
for (const [id, b] of Object.entries(BIOMES)) if (b.boss) butinBoss[b.boss] = [...(butinBoss[b.boss] || []), ...(LOOT_TABLES[id] || [])];
const afflige = (m) => [m.onHitEffect, m.effectsPhase2].flat(2).filter((e) => e?.id && STATUS_EFFECTS[e.id]).map((e) => e.id).filter((v, i, t) => t.indexOf(v) === i).map((id) => pastilleStatut(id, false)).join(" ") || "—";
const zonesTexte = (id) => zonesDuMonstre(id).map((z) => html(nomZone(z))).join("<br>") || "—";
const tri = (a, b) => (a[1].hp || 0) - (b[1].hp || 0);
const tous = Object.entries(MONSTERS);
const boss = tous.filter(([, m]) => m.isBoss).sort(tri), rares = tous.filter(([, m]) => m.isRare && !m.isBoss).sort(tri), communs = tous.filter(([, m]) => !m.isBoss && !m.isRare).sort(tri);
const stats = (m) => `${nombre(m.hp)} | ${nombre(m.atk)} | ${m.armor ?? 100} | ${nombre(m.runes)}`;
const phases = (m) => (m.comportementsPhase2 || []).map((c) => `<span class="chip" title="${html(COMPORTEMENTS[c]?.description || "")}">${html(COMPORTEMENTS[c]?.libelle || c)}</span>`).join(" ") || (m.hasSecondPhase ? `<span class="chip">Phase 2 à ${pct(m.thresholdForPhase2)}</span>` : "—");
const cartesBoss = boss.map(([id, m]) => {
  const inflige = [m.onHitEffect, m.effectsPhase2].flat(2).filter((e) => e?.id && STATUS_EFFECTS[e.id]).map((e) => e.id).filter((v, i, t) => t.indexOf(v) === i).map((s) => pastilleStatut(s)).join(" ");
  const loot = vignettes(butinBoss[id]);
  return `<div class="carte carte-boss" id="boss-${id.replace(/_/g, "-").toLowerCase()}"><div class="carte-tete">${portrait(id, "gi-mon gi-boss")}<div><h4>${html(m.name)}</h4><p class="discret">${zonesDuMonstre(id).map((z) => html(nomZone(z))).join(" · ") || "—"}</p></div></div><p class="chiffres-ligne"><span><b>PV</b> ${nombre(m.hp)}</span><span><b>ATK</b> ${nombre(m.atk)}</span><span><b>Armure</b> ${m.armor ?? 100}</span><span><b>Runes</b> ${nombre(m.runes)}</span></p>${inflige ? `<p>${inflige}</p>` : ""}${m.hasSecondPhase || m.comportementsPhase2 ? `<p>${phases(m)}</p>` : ""}${loot ? `<div class="zone-butin">${loot}</div>` : ""}</div>`;
}).join("\n");
const tableRares = rares.map(([id, m]) => `| ${portrait(id)} | **${html(m.name)}**<br><span class="discret">${zonesTexte(id)}</span> | ${stats(m)} | ${afflige(m)} | <div class="zone-butin">${vignettes(m.drops) || "—"}</div> |`).join("\n");
const tableCommuns = communs.map(([id, m]) => `| ${portrait(id)} | **${html(m.name)}** | ${stats(m)} | ${afflige(m)} | ${zonesTexte(id)} |`).join("\n");
const comportements = Object.values(COMPORTEMENTS).map((c) => `| **${html(c.libelle)}** | ${cellule(html(c.description))} |`).join("\n");
const emblemes = EMBLEM_NAMES.map((n) => img(iconeEmbleme(n), "gi-item", n)).join("");

ecrire("bestiary.md", `---\npageClass: page-large\n---\n\n# Bestiaire

${ENTETE}

> **${tous.length} créatures** : ${boss.length} boss, ${rares.length} rares, ${communs.length} communes. Triées par points de vie.

Chaque créature est une silhouette animée — ${sprites.MONSTER_ARCHETYPES.length - sprites.BOSS_ARCHETYPES.length} archétypes partagés et ${sprites.BOSS_ARCHETYPES.length} planches dédiées aux boss — passée par la **teinte de sa région**. Quand deux créatures différentes se ressemblent encore, un emblème de faction les départage :

<div class="bande-icones">${emblemes}</div>

L’armure divise les dégâts physiques : **100** est la valeur neutre, 200 divise par deux. Une élite (créature rare) frappe nettement plus fort qu’un ennemi ordinaire et laisse du butin.

## Boss

Le butin d’un boss est garanti : survolez une vignette pour lire le nom et la chance de l’objet.

<div class="grille-cartes grille-boss">
${cartesBoss}
</div>

### Comportements de seconde phase

Un boss qui franchit son seuil change de règle. Ces comportements se contrent par le build, jamais par une action manuelle.

| Comportement | Effet |
| --- | --- |
${comportements}

## Créatures rares

| | Créature | PV | ATK | Armure | Runes | Inflige | Butin |
| :---: | --- | ---: | ---: | ---: | ---: | --- | --- |
${tableRares}

## Créatures communes

| | Créature | PV | ATK | Armure | Runes | Inflige | Zones |
| :---: | --- | ---: | ---: | ---: | ---: | --- | --- |
${tableCommuns}`);

/* ------------------------------------------------------------------ */
/* Décors                                                              */
/* ------------------------------------------------------------------ */

const decorCombat = (famille) => visuel({ op: "compose", layers: decors.CALQUES.map((c) => decors.fichierDeFond(famille, c)).filter(Boolean), scale: 3, out: `scenes/combat-${famille}.webp` });
const NOM_FAMILLE = { plaine: "Plaines", chateau: "Forteresses", lac: "Lacs et marais", caelid: "Terres putréfiées", souterrain: "Souterrains", volcan: "Volcan", neige: "Cimes enneigées", capitale: "Capitale dorée", tempete: "Ruines dans la tempête" };
const campActe = (cle) => visuel({ op: "photo", src: `assets/sprites/scene/camp/${cle}.png`, width: 1280, out: `scenes/camp-${cle}.webp` });

/* ------------------------------------------------------------------ */
/* Atlas des biomes                                                    */
/* ------------------------------------------------------------------ */

const principal = new Set(MAIN_BOSS_BIOMES);
const recompense = (id) => { const u = PREPARATION_UNLOCKS[id]; return u?.blessingId ? BLESSINGS[u.blessingId]?.name : u?.consumableId ? PREP_CONSUMABLES[u.consumableId]?.name : null; };
const carteZone = (id) => {
  const b = BIOMES[id], g = BIOME_GUIDE[id] || {};
  const dangers = (getBiomeHazards(id) || []).map(pastilleDanger).join(" ");
  const traits = (b.traits || []).map((t) => BIOME_TRAITS[t]).filter(Boolean).map((t) => `<p class="trait"><strong>${html(t.name)}.</strong> ${html(t.detail)}</p>`).join("");
  const raresZone = (b.rareMonsters || []).map((m) => `<span class="objet-ligne">${portrait(m, "gi-mini")}${html(nomMonstre(m))}</span>`).join(" ");
  const loot = vignettes(LOOT_TABLES[id]);
  const suites = (b.unlocks || []).map((u) => `<a href="#${ancre(nomZone(u))}">${html(nomZone(u))}</a>`).join(" · ");
  const prime = recompense(id);
  return `<div class="zone">
<div class="zone-bandeau"><img class="zone-fond" src="${decorCombat(decors.familleDeZone(id))}" alt="" loading="lazy">${portrait(b.boss, "gi-zone-boss")}<span class="zone-niveau">${html(getBiomePowerBand(id))}</span></div>
<div class="zone-corps">
<h3 id="${ancre(b.name)}">${html(b.name)}</h3>
<p class="zone-puces"><span class="chip">${html(g.pathRole || "Zone")}</span> <span class="chip">Danger : ${html(g.danger || "—")}</span>${principal.has(id) ? ` <span class="chip rar-legendaire">Boss principal · +${LEVEL_PER_MAIN_BOSS} niveaux</span>` : ""} ${dangers}</p>
<p>${html(g.focus || "")}</p>
<p><strong>Boss :</strong> ${html(nomMonstre(b.boss))} <span class="discret">· ${b.length} rencontres</span></p>
${raresZone ? `<p><strong>Rares :</strong> ${raresZone}</p>` : ""}
${traits}
${loot ? `<div class="zone-butin">${loot}</div>` : ""}
${prime ? `<p class="discret">Débloque la préparation : <strong>${html(prime)}</strong></p>` : ""}
${suites ? `<p class="discret">Mène à : ${suites}</p>` : ""}
</div>
</div>`;
};
const chapitres = [];
for (const id of BIOME_ORDER) { if (!BIOMES[id]) continue; const c = BIOME_GUIDE[id].chapter; let e = chapitres.find((x) => x.nom === c); if (!e) chapitres.push((e = { nom: c, zones: [] })); e.zones.push(id); }
chapitres.sort((a, b) => Number(a.nom === "Annexe") - Number(b.nom === "Annexe"));
const corpsAtlas = chapitres.map((c) => `## ${c.nom}\n\n<p class="discret">${[...new Set(c.zones.map((z) => BIOME_GUIDE[z].region))].map(html).join(" · ")}</p>\n\n<div class="grille-zones">\n${c.zones.map(carteZone).join("\n")}\n</div>`).join("\n\n");
const traitsTable = Object.values(BIOME_TRAITS).map((t) => `| **${html(t.name)}** | ${cellule(html(t.detail))} |`).join("\n");

ecrire("biomes.md", `---\npageClass: page-large\n---\n\n# Atlas des biomes

${ENTETE}

> **${Object.keys(BIOME_GUIDE).length} zones** en ${chapitres.length - 1} chapitres et une annexe, plus ${TRIALS.length} [épreuves](./rebirth#epreuves) hors carte.

La campagne forme un graphe à branches. Le dernier chapitre mène à **${nomMonstre(BIOMES[FINAL_BIOME_ID]?.boss)}**, dont la victoire ouvre la renaissance. Les **${MAIN_BOSS_BIOMES.length} boss principaux** relèvent chacun le plafond de niveau de ${LEVEL_PER_MAIN_BOSS} ; les autres zones sont des détours rentables, jamais obligatoires.

Le niveau affiché sur chaque bandeau est une **mesure** : niveau de survie puis de confort face au boss, relevés par le banc d’essai du jeu. En jeu, le libellé de danger (Promenade, Mesuré, Dangereux, Mortel, Suicidaire) compare cette mesure à votre niveau.

${corpsAtlas}

## Traits de zone

${Object.keys(BIOME_TRAITS).length} zones tardives imposent une règle propre, annoncée sur leur fiche.

| Trait | Règle |
| --- | --- |
${traitsTable}`);

/* ------------------------------------------------------------------ */
/* Préparation                                                         */
/* ------------------------------------------------------------------ */

const origineDe = (cle, id) => { const z = Object.entries(PREPARATION_UNLOCKS).find(([, u]) => u[cle] === id)?.[0]; return z ? `Boss · ${html(nomZone(z))}` : "Événement ou acquis de départ"; };
const benedictions = Object.values(BLESSINGS).map((b) => `| **${html(b.name)}** | ${cellule(texte(b.detailedDescription || b.description))} | ${origineDe("blessingId", b.id)} |`).join("\n");
const atouts = Object.values(PREP_CONSUMABLES).map((c) => `| **${html(c.name)}** | ${cellule(texte(c.detailedDescription || c.description))} | ${origineDe("consumableId", c.id)} |`).join("\n");
const evenements = Object.values(EVENT_DEFS).map((e) => html(e.title)).join(" · ");
ecrire("preparation.md", `# Préparation d’expédition

${ENTETE}

Avant de partir, choisissez une **bénédiction** persistante et un **atout** consommé par l’expédition. Les deux se lisent sous le bouton de départ du camp et se règlent dans l’écran Build. Ils se débloquent par les boss de la campagne et par les événements.

## Bénédictions (${Object.keys(BLESSINGS).length})

| Bénédiction | Effet | Obtention |
| --- | --- | --- |
${benedictions}

## Atouts (${Object.keys(PREP_CONSUMABLES).length})

| Atout | Effet | Obtention |
| --- | --- | --- |
${atouts}

## Événements d’expédition (${Object.keys(EVENT_DEFS).length})

Entre deux combats, une bannière peut interrompre la marche : ${evenements}. Chaque zone a son propre tirage ; le Codex retient ceux que vous avez croisés.`);

/* ------------------------------------------------------------------ */
/* Renaissance                                                         */
/* ------------------------------------------------------------------ */

const noeuds = REBIRTH_NODES.map((n) => `| **${html(n.name)}** | ${cellule(html(n.detail))} | ${n.maxRank} |`).join("\n");
const rangsTotal = REBIRTH_NODES.reduce((s, n) => s + n.maxRank, 0);
const epreuves = TRIALS.map((t) => { const b = BIOMES[t.biomeId]?.boss, m = MONSTERS[b] || {}; return `| ${portrait(b, "gi-mon gi-boss")} | **${html(t.name)}** | ${nombre(m.hp)} | ${nombre(m.atk)} | ${t.suggestedRebirth} | ${cellule(html(t.lore))} |`; }).join("\n");
const plafond = LEVEL_CAP_BASE + LEVEL_PER_MAIN_BOSS * (MAIN_BOSS_BIOMES.length - 1);
ecrire("rebirth.md", `# Renaissance et épreuves

${ENTETE}

Vaincre **${nomMonstre(BIOMES[FINAL_BIOME_ID]?.boss)}** au ${nomZone(FINAL_BIOME_ID)} ouvre la renaissance. Elle rend ce qui a été *accumulé* — niveaux, statistiques, points de critique, runes, inventaire, équipement, zones ouvertes — et garde ce qui a été *découvert* : Codex, cendres de guerre, préparations, arbre permanent et épreuves.

Au Trône, le repli reste bloqué jusqu’à la première victoire. Ensuite, vous pouvez rentrer au camp et choisir votre moment.

Chaque renaissance donne **+${Math.round(REBIRTH_RUNE_BONUS * 100)} % de runes**, **+${REBIRTH_LEVEL_BONUS} niveaux maximum** et **${POINTS_PER_REBIRTH} points d’arbre**. Le camp repart de l’aube ; seul un voile dans le ciel garde la trace des cycles.

## Plafond de niveau

Le plafond se gagne, il ne se farme pas : **${LEVEL_CAP_BASE}** au départ, **+${LEVEL_PER_MAIN_BOSS}** par boss principal vaincu (${MAIN_BOSS_BIOMES.length} sur la route), soit **${plafond}** avant la première renaissance. Les zones annexes donnent du butin, pas de niveaux.

## Arbre permanent

${REBIRTH_NODES.length} nœuds, ${rangsTotal} rangs : un arbre complet demande ${Math.ceil(rangsTotal / POINTS_PER_REBIRTH)} renaissances. Aucun nœud n’ajoute d’emplacement d’équipement — la renaissance amplifie la boucle, elle ne change pas la règle des trois objets.

| Nœud | Effet par rang | Rang max |
| --- | --- | ---: |
${noeuds}

## Épreuves

Quatre boss hors progression, sans butin ni runes : la récompense est l’exploit. Elles sont accessibles avant de renaître, depuis le panneau de fin de partie.

| | Épreuve | PV | ATK | Renaissance suggérée | Récit |
| :---: | --- | ---: | ---: | ---: | --- |
${epreuves}`);

/* ------------------------------------------------------------------ */
/* Galerie                                                             */
/* ------------------------------------------------------------------ */

const heros = [...Object.entries(sprites.STAT_TO_HERO), [null, sprites.NEUTRAL_HERO]].map(([stat, cle]) => {
  const feuille = sprites.HERO_SHEETS[cle], a = sprites.ARCHETYPES[cle];
  const src = visuel({ op: "anim", src: feuille.file, cell: sprites.HERO_CELL, row: feuille.rows.idle[0], frames: feuille.rows.idle[1], fps: feuille.fps, scale: 4, out: `heroes/${cle}.png` });
  return `<div class="carte carte-heros">${img(src, "gi-heros", a.title)}<h3 id="${ancre(a.title)}">${html(a.title)}</h3><p>${stat ? `<span class="statut">${img(iconeStat(stat), "gi-inline", "")}${NOM_STAT[stat]}</span>` : `<span class="chip">Neutre</span>`}</p><p class="discret">${html(a.note)}</p></div>`;
}).join("\n");
const actes = ACTES.map((a) => `<figure class="scene"><img src="${campActe(a.cle)}" alt="${html(a.nom)}" loading="lazy"><figcaption><strong>${html(a.nom)}</strong> — ${a.seuil === 0 ? "dès le départ" : `${a.seuil} boss principaux vaincus`}</figcaption></figure>`).join("\n");
const zonesParFamille = {};
for (const id of Object.keys(BIOMES)) (zonesParFamille[decors.familleDeZone(id)] ||= []).push(id);
const fonds = decors.FONDS_ILLUSTRES.map((f) => `<figure class="scene scene-pixel"><img src="${decorCombat(f)}" alt="${html(NOM_FAMILLE[f] || f)}" loading="lazy"><figcaption><strong>${html(NOM_FAMILLE[f] || f)}</strong> — ${(zonesParFamille[f] || []).length} zones</figcaption></figure>`).join("\n");
const planche = (liste) => `<div class="bande-icones">${liste.join("")}</div>`;
const affiches = ["01-camp-depart", "02-ferveur", "03-boss-gauntlet", "04-renaissance"].filter((n) => fs.existsSync(path.join(GAME, `assets/video/trailer-stills/${n}.png`)))
  .map((n) => visuel({ op: "photo", src: `assets/video/trailer-stills/${n}.png`, width: 1280, out: `art/${n}.webp` }));
const LEGENDE_AFFICHE = ["Le camp, point de départ", "La Ferveur", "Le défilé des boss", "La renaissance"];

ecrire("art.md", `---\npageClass: page-large\n---\n\n# Galerie

${ENTETE}

Tout ce que le jeu affiche, extrait de ses propres planches. Rien ne provient d’Elden Ring : les noms et l’atmosphère sont un hommage, les images sont celles du projet.

## Le Sans-Éclat

L’apparence du héros suit sa **statistique effective dominante**, équipement compris. Il faut une avance nette — au moins **${Math.round((sprites.DOMINANCE_THRESHOLD.ratio - 1) * 100)} %** et **${sprites.DOMINANCE_THRESHOLD.gap} points** sur la suivante — sinon il reste neutre.

<div class="grille-cartes grille-heros">
${heros}
</div>

## Le camp, acte par acte

Le paysage du camp change avec les boss principaux vaincus — pas avec le niveau. Le mode **Contempler** efface les panneaux pour ne laisser que le décor, le feu et le héros.

<div class="grille-scenes">
${actes}
</div>

## Décors de combat

${decors.FONDS_ILLUSTRES.length} familles de décors illustrés, six calques chacune, une par type de zone.

<div class="grille-scenes grille-scenes--3">
${fonds}
</div>

## Icônes

### Caractéristiques

${planche(Object.keys(NOM_STAT).map((s) => `<figure>${img(iconeStat(s), "gi-item", NOM_STAT[s])}<figcaption>${NOM_STAT[s]}</figcaption></figure>`))}

### Effets de statut

${planche(STATUTS.map((s) => `<figure>${img(iconeStatut(s), "gi-item", STATUS_EFFECTS[s].name)}<figcaption>${html(STATUS_EFFECTS[s].name)}</figcaption></figure>`))}

### Emblèmes de faction

${planche(EMBLEM_NAMES.map((n) => img(iconeEmbleme(n), "gi-item", n)))}

## Illustrations

<div class="grille-scenes">
${affiches.map((src, i) => `<figure class="scene"><img src="${src}" alt="${LEGENDE_AFFICHE[i]}" loading="lazy"><figcaption>${LEGENDE_AFFICHE[i]}</figcaption></figure>`).join("\n")}
</div>`);

/* ------------------------------------------------------------------ */
/* État des données                                                    */
/* ------------------------------------------------------------------ */

const version = JSON.parse(fs.readFileSync(path.join(GAME, "version.json"), "utf8")).version;
let revision = "inconnue", dateJeu = "";
try { [revision, dateJeu] = execFileSync("git", ["-C", GAME, "log", "-1", "--format=%h %cs"], { encoding: "utf8" }).trim().split(" "); } catch { /* dépôt sans git */ }
const dateFr = dateJeu ? new Date(`${dateJeu}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";
const comptes = {
  Zones: Object.keys(BIOME_GUIDE).length, "Boss principaux": MAIN_BOSS_BIOMES.length, Créatures: tous.length, Boss: boss.length, Objets: Object.keys(ITEMS).length, Panoplies: Object.keys(ITEM_SETS).length,
  "Cendres de guerre": Object.keys(ASHES_OF_WAR).length, Bénédictions: Object.keys(BLESSINGS).length, Atouts: Object.keys(PREP_CONSUMABLES).length, "Traits de zone": Object.keys(BIOME_TRAITS).length,
  Événements: Object.keys(EVENT_DEFS).length, Épreuves: TRIALS.length, "Effets de statut": STATUTS.length,
};

// Icônes fixes, citées par les pages rédigées à la main.
Object.keys(NOM_STAT).forEach(iconeStat);
STATUTS.forEach(iconeStatut);
visuel({ op: "copy", src: "assets/ui/app-icon.svg", out: "logo.svg" });
ACTES.forEach((a) => campActe(a.cle));

const manifeste = path.join(os.tmpdir(), `elden-chill-wiki-${process.pid}.json`);
fs.writeFileSync(manifeste, JSON.stringify({ game: GAME, out: path.join(DOCS, "public", "game"), ops: [...ops.values()] }));
try {
  execFileSync(process.env.PYTHON || "python", [path.join(ROOT, "scripts", "build-assets.py"), manifeste], { stdio: "inherit", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
} finally {
  fs.rmSync(manifeste, { force: true });
}

ecrire("data.md", `# État des données

${ENTETE}

Les catalogues et les visuels de ce wiki sont produits par \`npm run sync\`, qui importe les modules du jeu tels quels.

| Donnée | Valeur |
| --- | ---: |
| Version du jeu | **${version}** |
| Révision | \`${revision}\`${dateFr ? ` · ${dateFr}` : ""} |
${Object.entries(comptes).map(([k, v]) => `| ${k} | **${v}** |`).join("\n")}
| Visuels extraits | **${ops.size}** |

> Une valeur fausse ici est une valeur fausse dans le jeu : corrigez la donnée du jeu puis relancez la synchronisation. Les pages générées portent un commentaire d’en-tête.`);
fs.writeFileSync(path.join(DOCS, ".vitepress", "meta.json"), `${JSON.stringify({ version, revision, date: dateFr, ...Object.fromEntries(Object.entries({ zones: comptes.Zones, creatures: comptes.Créatures, boss: comptes.Boss, objets: comptes.Objets, panoplies: comptes.Panoplies, cendres: comptes["Cendres de guerre"] })) }, null, 2)}\n`);

console.log(`Wiki synchronisé avec Elden Chill ${version} (${revision}) : ${comptes.Zones} zones, ${comptes.Créatures} créatures, ${comptes.Objets} objets, ${ops.size} visuels.`);
