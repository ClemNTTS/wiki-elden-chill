"""Découpe les visuels du jeu pour le wiki.

Lit le manifeste écrit par sync-data.js (chemin en argument) et produit, dans
docs/public/game/, une image par icône, par créature et par décor. Aucune
coordonnée n'est décidée ici : tout vient des tables du jeu.

Dépendance : Pillow.
"""

import json
import sys
from pathlib import Path

from PIL import Image

NEAREST = Image.Resampling.NEAREST
LANCZOS = Image.Resampling.LANCZOS

_cache = {}


def ouvrir(chemin):
    if chemin not in _cache:
        _cache[chemin] = Image.open(chemin).convert("RGBA")
    return _cache[chemin]


def agrandir(image, facteur):
    if facteur == 1:
        return image
    return image.resize((image.width * facteur, image.height * facteur), NEAREST)


def teinter(image, rampe):
    """Dégradé à trois teintes selon la luminance — même règle que sprites.js."""
    sombre, moyen, clair = rampe["dark"], rampe["mid"], rampe["light"]
    px = image.load()
    for y in range(image.height):
        for x in range(image.width):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255
            if lum < 0.12:  # contour : intact, il porte la silhouette
                continue
            if lum < 0.5:
                de, vers, t = sombre, moyen, lum / 0.5
            else:
                de, vers, t = moyen, clair, (lum - 0.5) / 0.5
            px[x, y] = tuple(int(de[i] + (vers[i] - de[i]) * t) for i in range(3)) + (a,)
    return image


def animer(frames, sortie, duree):
    frames[0].save(
        sortie,
        format="PNG",
        save_all=True,
        append_images=frames[1:],
        duration=duree,
        loop=0,
        disposal=1,
        blend=0,
        default_image=False,
    )


def op_crop(game, op, sortie):
    src = ouvrir(game / op["src"])
    c = op["cell"]
    x, y = op["col"] * c, op["row"] * c
    agrandir(src.crop((x, y, x + c, y + c)), op.get("scale", 1)).save(sortie)


def op_anim(game, op, sortie):
    src = ouvrir(game / op["src"])
    c, ligne = op["cell"], op.get("row", 0)
    frames = []
    for i in range(op["frames"]):
        frame = src.crop((i * c, ligne * c, (i + 1) * c, (ligne + 1) * c)).copy()
        if op.get("ramp"):
            teinter(frame, op["ramp"])
        frames.append(agrandir(frame, op.get("scale", 1)))
    animer(frames, sortie, round(1000 / op.get("fps", 6)))


def op_compose(game, op, sortie):
    fond = None
    for calque in op["layers"]:
        image = ouvrir(game / calque)
        if fond is None:
            fond = image.copy()
            continue
        # Un calque plus large que le cadre est une tuile qui défile : on en
        # garde la partie visible au repos.
        if image.size != fond.size:
            image = image.crop((0, 0, fond.width, fond.height))
        fond = Image.alpha_composite(fond, image)
    agrandir(fond, op.get("scale", 1)).convert("RGB").save(sortie, lossless=True)


def op_photo(game, op, sortie):
    image = Image.open(game / op["src"]).convert("RGB")
    largeur = op["width"]
    if image.width > largeur:
        image = image.resize((largeur, round(image.height * largeur / image.width)), LANCZOS)
    image.save(sortie, quality=op.get("quality", 82), method=6)


def op_copy(game, op, sortie):
    sortie.write_bytes((game / op["src"]).read_bytes())


OPS = {"crop": op_crop, "anim": op_anim, "compose": op_compose, "photo": op_photo, "copy": op_copy}


def main():
    manifeste = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    game, out = Path(manifeste["game"]), Path(manifeste["out"])
    attendus = set()
    for op in manifeste["ops"]:
        sortie = out / op["out"]
        sortie.parent.mkdir(parents=True, exist_ok=True)
        OPS[op["op"]](game, op, sortie)
        attendus.add(sortie.resolve())
    # Un visuel qui n'est plus au manifeste a disparu du jeu : on le retire.
    retires = 0
    for fichier in out.rglob("*"):
        if fichier.is_file() and fichier.resolve() not in attendus:
            fichier.unlink()
            retires += 1
    print(f"Visuels : {len(attendus)} écrits, {retires} retirés.")


if __name__ == "__main__":
    main()
