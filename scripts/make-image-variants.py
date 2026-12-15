"""Déclinaisons légères des images de couverture des articles et de la photo d'auteur.

Usage (depuis la racine du site) : python scripts/make-image-variants.py
À relancer après l'ajout d'un article, comme add-img-dimensions.py.

Pour chaque clé `image:` du front matter, écrit à côté de l'original
`nom-480.webp`, `nom-800.webp` et `nom-1200.webp` (jamais plus large que
l'original), puis liste les largeurs disponibles dans _data/image-variants.json,
lu par _includes/components/cover-img.html. Les originaux ne sont pas modifiés.
Nécessite ImageMagick (`magick`).
"""
import json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WIDTHS = (480, 800, 1200)


def magick(*args):
    return subprocess.run(["magick", *map(str, args)], capture_output=True, text=True, check=True).stdout


def make(src, width, quality=78):
    dst = src.with_name(f"{src.stem}-{width}.webp")
    if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
        # [0] : première image si le webp est animé
        magick(f"{src}[0]", "-resize", f"{width}x", "-strip", "-quality", quality,
               "-define", "webp:method=6", dst)
    return dst


def main():
    variants, before, after = {}, 0, 0
    for post in sorted((ROOT / "_posts").glob("*.md")):
        m = re.search(r'^image:\s*["\']?([^"\'\n]+)', post.read_text(encoding="utf-8"), re.M)
        if not m:
            continue
        url = "/" + m.group(1).strip().lstrip("/")
        src = ROOT / url.lstrip("/")
        full = int(magick("identify", "-format", "%w\n", src).split()[0])
        widths = [w for w in WIDTHS if w < full]
        for w in list(widths):
            dst = make(src, w)
            if dst.stat().st_size >= src.stat().st_size:  # déclinaison sans intérêt
                dst.unlink()
                widths.remove(w)
        variants[url] = widths
        before += src.stat().st_size
        after += src.with_name(f"{src.stem}-480.webp").stat().st_size
    out = ROOT / "_data" / "image-variants.json"
    out.write_text(json.dumps(dict(sorted(variants.items())), indent=2) + "\n", encoding="utf-8")

    photo = ROOT / "assets/img/Photo_profil-960.webp"
    dst = photo.with_name("Photo_profil-96.webp")
    magick(photo, "-resize", "96x96^", "-gravity", "north", "-extent", "96x96", "-strip", "-quality", 82, dst)
    print(f"{len(variants)} couvertures : {before // 1024} Ko en pleine taille, {after // 1024} Ko en 480 px")


if __name__ == "__main__":
    main()
