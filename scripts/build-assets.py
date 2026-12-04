"""Genera le varianti responsive (AVIF + WebP) a partire da assets-src/.

Uso:  python3 scripts/build-assets.py
Richiede Pillow >= 11 con supporto AVIF e numpy.
Le provenienze di ogni file sono documentate in docs/ASSET-LICENZE.md.
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src"
OUT = ROOT / "public" / "images"


def save(im: Image.Image, dest: Path, widths: list[int], q_webp=80, q_avif=58):
    dest.parent.mkdir(parents=True, exist_ok=True)
    for w in widths:
        w = min(w, im.width)
        h = round(im.height * w / im.width)
        r = im.resize((w, h), Image.LANCZOS) if w != im.width else im
        r.save(f"{dest}-{w}.webp", "WEBP", quality=q_webp, method=6)
        r.save(f"{dest}-{w}.avif", "AVIF", quality=q_avif)
        print(f"{dest.relative_to(ROOT)}-{w}  {w}x{h}")


def whiten_studio(im: Image.Image) -> Image.Image:
    """Porta lo sfondo da studio (grigio chiaro) a bianco puro, così che con
    mix-blend-mode: multiply il prodotto si fonda con lo sfondo crema."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    lum = a @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    sat = a.max(axis=2) - a.min(axis=2)
    t = np.clip((lum - 198) / (228 - 198), 0, 1) * (sat < 24)
    t = t * t * (3 - 2 * t)
    h, w = lum.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    edge = np.minimum.reduce([xx / w, (w - 1 - xx) / w, yy / h, (h - 1 - yy) / h])
    feather = 1 - np.clip(edge / 0.07, 0, 1)
    feather = feather * feather * (3 - 2 * feather)
    t = np.maximum(t, feather)
    a = a * (1 - t[..., None]) + 255 * t[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def main():
    # Hero: scatto orizzontale (desktop) e verticale (mobile)
    save(Image.open(SRC / "brand_slide4.webp"), OUT / "brand" / "hero", [800, 1280, 1920], q_webp=78)
    save(Image.open(SRC / "brand_smash_burger.webp"), OUT / "brand" / "hero-portrait", [480, 700])

    # Foto marchio
    for name, slug in [
        ("brand_gallery4", "assemblaggio"),
        ("brand_franchising2", "bancone-lets-smash"),
    ]:
        save(Image.open(SRC / f"{name}.webp"), OUT / "brand" / slug, [480, 700])

    # Macro della crosta: ritaglio dallo scatto hero
    hero = Image.open(SRC / "brand_slide4.webp")
    crust = hero.crop((560, 520, 1560, 1020 if hero.height > 1020 else hero.height))
    save(crust, OUT / "brand" / "crosta", [600, 1000])

    # Prodotti (foto pubblicate dal locale su Just Eat)
    for f in sorted(SRC.glob("je_*.webp")):
        slug = f.stem.removeprefix("je_")
        im = Image.open(f)
        if slug == "fries":
            save(im, OUT / "menu" / slug, [400, 800])
        else:
            save(whiten_studio(im), OUT / "menu" / slug, [400, 800, 1024])


if __name__ == "__main__":
    main()
