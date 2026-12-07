#!/usr/bin/env python3
"""Fotos vereinheitlichen: gleiches Seitenverhältnis (Wörter 4:3, 800 x 600), gleiche Helligkeit und Farbstimmung.

Kriterien in docs/photo-criteria.md. Aufruf:  python3 tools/unify_photos.py
Bearbeitet nur Fotos in assets/photos/credits.json ohne Eintrag "unified" (so wird nichts doppelt bearbeitet).
Nachtfotos (NIGHT) werden nur leicht angepasst, sie sollen dunkel bleiben.
"""
import json, os, sys
from io import BytesIO
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, "assets", "photos")
NIGHT = {"es-buenas-noches", "night", "en-good-night"}
BANNER = {"intro", "intro-en"}          # Kopfbilder bleiben 2:1
TARGET_MEAN = 128                        # gewünschte mittlere Helligkeit (0-255)
TARGET_SAT = 0.36                        # gewünschte mittlere Farbsättigung


def unify(im, night=False):
    a = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    lum = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2])
    # 1. Helligkeit: Gamma so wählen, dass der Mittelwert nahe am Ziel liegt (Nacht: nur zur Hälfte, begrenzt)
    m = float(np.clip(lum.mean(), 0.05, 0.95))
    g = np.log(TARGET_MEAN / 255.0) / np.log(m)
    lo, hi = (0.85, 1.15) if night else (0.6, 1.6)
    g = float(np.clip(g, lo, hi))
    a = np.power(np.clip(a, 0, 1), g)
    # 2. Kontrast: 1.- und 99.-Perzentil sanft auseinanderziehen (halbe Stärke)
    if not night:
        lum = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2])
        p1, p99 = np.percentile(lum, [1, 99])
        if p99 - p1 > 0.2:
            a = np.clip((a - 0.5 * p1) / (1 - 0.5 * p1 - 0.5 * (1 - p99)), 0, 1)
    # 3. Sättigung zum Ziel (zwischen 0.8 und 1.25) und leicht warme Farbstimmung
    mx, mn = a.max(axis=2), a.min(axis=2)
    sat = float(np.mean((mx - mn) / np.maximum(mx, 1e-3)))
    k = float(np.clip(TARGET_SAT / max(sat, 0.05), 0.8, 1.25))
    grey = a.mean(axis=2, keepdims=True)
    a = np.clip(grey + (a - grey) * k, 0, 1)
    a[..., 0] *= 1.015; a[..., 2] *= 0.985
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


def save(im, path):
    for q in (80, 74, 68, 62, 56, 48, 40, 32, 26, 20):
        buf = BytesIO(); im.save(buf, "WEBP", quality=q, method=6)
        if buf.tell() < 80_000:
            break
    open(path, "wb").write(buf.getvalue())


def main():
    cpath = os.path.join(DIR, "credits.json")
    credits = json.load(open(cpath))
    n = 0
    for c in credits:
        if c.get("unified"):
            continue
        p = os.path.join(DIR, c["id"] + ".webp")
        im = Image.open(p).convert("RGB")
        if c["id"] not in BANNER and abs(im.width / im.height - 4 / 3) > 0.01:
            h = round(im.width * 3 / 4)
            top = max(0, (im.height - h) // 2)
            im = im.crop((0, top, im.width, top + h)).resize((800, 600), Image.LANCZOS)
        save(unify(im, c["id"] in NIGHT), p)
        c["unified"] = True; n += 1
    json.dump(credits, open(cpath, "w"), ensure_ascii=False, indent=1)
    print(n, "Fotos vereinheitlicht")


if __name__ == "__main__":
    main()
