#!/usr/bin/env python3
"""Fotos für Lingua Viva von Wikimedia Commons holen (einmalig, beim Entwickeln, nie zur Laufzeit der App).

Aufruf im Projektordner:  python3 tools/fetch_photos.py

- Auswahl: tools/photo_picks.json, je Eintrag id (Foto-Kennung), file (Datei auf Commons), ar (Seitenverhältnis,
  Wörter 4:3 = 1.3333, Einstieg 2:1), fx/fy (Ausschnitt waagrecht/senkrecht, 0 = links/oben, 1 = rechts/unten), motiv (Deutsch).
- Lädt jedes Foto, das fehlt oder dessen Datei/Ausschnitt sich geändert hat (öffentliche API, ohne Konto und Schlüssel).
- Nur freie Lizenzen: gemeinfrei, CC0, CC BY, CC BY-SA. Andere werden abgelehnt.
- Vorschau in der Standardgrösse 960 px (andere Grössen bremst Wikimedia stark), zugeschnitten, 800 px breit, WebP unter 80 KB.
- Schreibt assets/photos/credits.json (liest die App) und docs/photo-sources.md. Nicht mehr gewählte Fotos werden entfernt.
"""
import json, os, sys
from io import BytesIO
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import commons

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, "assets", "photos")


def crop(im, ar, fx, fy, zoom=1.0):
    w, h = im.size
    if zoom != 1.0:  # Ausschnitt näher heranholen
        zw, zh = int(w / zoom), int(h / zoom)
        x, y = int((w - zw) * fx), int((h - zh) * fy)
        im = im.crop((x, y, x + zw, y + zh)); w, h = im.size
    if w / h > ar:
        nw = int(h * ar); x = int((w - nw) * fx)
        return im.crop((x, 0, x + nw, h))
    nh = int(w / ar); y = int((h - nh) * fy)
    return im.crop((0, y, w, y + nh))


def spec(p):
    return [p["file"], p["ar"], p["fx"], p["fy"]] + ([p["zoom"]] if "zoom" in p else [])


def main():
    os.makedirs(DIR, exist_ok=True)
    picks = json.load(open(os.path.join(ROOT, "tools", "photo_picks.json")))
    cpath = os.path.join(DIR, "credits.json")
    old = {c["id"]: c for c in json.load(open(cpath))} if os.path.exists(cpath) else {}
    todo = [p for p in picks if not (os.path.exists(os.path.join(DIR, p["id"] + ".webp")) and old.get(p["id"], {}).get("spec") == spec(p))]
    meta = commons.info([p["file"] for p in todo]) if todo else {}
    credits = []
    for p in picks:
        if p not in todo:
            credits.append({**old[p["id"]], "motiv": p["motiv"]}); continue
        e = meta.get("File:" + p["file"])
        if not e:
            print("nicht gefunden:", p["file"]); continue
        if not commons.FREE.match(e["license"]):
            print("keine freie Lizenz, übersprungen:", p["file"], e["license"]); continue
        im = Image.open(BytesIO(commons.get(e["thumb"], pause=2))).convert("RGB")
        im = crop(im, p["ar"], p["fx"], p["fy"], p.get("zoom", 1.0)).resize((800, round(800 / p["ar"])), Image.LANCZOS)
        for quality in (72, 64, 56, 48, 40, 32):
            buf = BytesIO(); im.save(buf, "WEBP", quality=quality, method=6)
            if buf.tell() < 80_000:
                break
        open(os.path.join(DIR, p["id"] + ".webp"), "wb").write(buf.getvalue())
        credits.append(dict(id=p["id"], motiv=p["motiv"], file=e["title"], page=e["page"], artist=e["artist"],
                            license=e["license"], licenseUrl=e["licenseUrl"], spec=spec(p)))
        print(f"{p['id']}: {buf.tell() // 1024} KB, {e['artist']}, {e['license']}", flush=True)
    keep = {c["id"] for c in credits}
    for f in os.listdir(DIR):
        if f.endswith(".webp") and f[:-5] not in keep:
            os.remove(os.path.join(DIR, f)); print("entfernt:", f)
    json.dump(credits, open(cpath, "w"), ensure_ascii=False, indent=1)
    write_docs(credits)


def write_docs(credits):
    rows = "\n".join(f"| `{c['id']}` | {c['motiv']} | [{c['file'][5:]}]({c['page']}) | {c['artist']} | {c['license']} |" for c in credits)
    open(os.path.join(ROOT, "docs", "photo-sources.md"), "w").write(f"""# Bildnachweis

Fotos von Wikimedia Commons, geholt mit `tools/fetch_photos.py` über die öffentliche API (ohne Konto, ohne Schlüssel). Nur freie Lizenzen (gemeinfrei, CC0, CC BY, CC BY-SA). Alle Fotos wurden zugeschnitten, auf 800 px Breite verkleinert und als WebP gespeichert (`assets/photos/<id>.webp`). Die App lädt zur Laufzeit nichts von Wikimedia. Dieselben Angaben zeigt die App unter Mehr › Bilder › Bildnachweis. Bearbeitete Fassungen von CC-BY-SA-Fotos stehen unter derselben Lizenz (CC BY-SA).

Wörter ohne gutes Foto (zum Beispiel tú/usted, Fragewörter) behalten die eigene Zeichnung.

| ID | Motiv | Datei auf Commons | Urheber | Lizenz |
|---|---|---|---|---|
{rows}
""")


if __name__ == "__main__":
    main()
