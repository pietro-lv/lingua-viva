#!/usr/bin/env python3
"""Fotos für Lingua Viva von Wikimedia Commons holen (einmalig, beim Entwickeln, nicht zur Laufzeit).

Aufruf im Projektordner:  python3 tools/fetch_photos.py

- Lädt jedes Foto aus PICKS, das in assets/photos/ noch fehlt (öffentliche API, ohne Konto und ohne Schlüssel).
- Nur freie Lizenzen: gemeinfrei, CC0, CC BY, CC BY-SA. Andere werden abgelehnt.
- Holt die Vorschau in der Standardgrösse 1280 px (andere Grössen bremst Wikimedia stark).
- Schneidet auf das Seitenverhältnis der App zu (Wörter 4:3, Einstieg 2:1), 800 px breit, WebP unter 80 KB.
- Schreibt assets/photos/credits.json, docs/photo-sources.md und trägt die Liste in index.html und sw.js ein.
- Neues Foto: Zeile in PICKS ergänzen. Anderes Foto: Zeile ändern und die alte .webp-Datei löschen.
"""
import html, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from io import BytesIO
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, "assets", "photos")
UA = {"User-Agent": "LinguaVivaPhotoPicker/0.1 (personal learning app, non-commercial)"}
API = "https://commons.wikimedia.org/w/api.php"
FREE = re.compile(r"^(public domain|pd|cc0|cc by(-sa)? ?[0-9.]*( [a-z]+)?)$", re.I)

# id (Wort-ID der App oder «intro»), Datei auf Commons, Seitenverhältnis, Fokus senkrecht (0 oben, 1 unten), Motiv auf Deutsch
PICKS = [
    ("intro", "Calle peatonal Francisco I. Madero de la Ciudad de México al amanecer 06.jpg", 2.0, .55, "Calle Madero in Ciudad de México am frühen Morgen"),
    ("es-hola", "Een zwaaiende man (non-verbale groet).jpg", 4 / 3, .35, "Ein Mann winkt zur Begrüssung"),
    ("es-buenos-dias", "Amanecer. Ciudad de México - 14044017723.jpg", 4 / 3, .5, "Sonnenaufgang über Ciudad de México"),
    ("es-buenas-tardes", "View Of Guanajuato From The Street (16536560374).jpg", 4 / 3, .5, "Sonniger Nachmittag in Guanajuato, Mexiko"),
    ("es-buenas-noches", "Reforma noche.jpg", 4 / 3, .5, "Paseo de la Reforma in Ciudad de México bei Nacht"),
    ("es-bien-gracias", "Hitchhiker's thumb.jpg", 4 / 3, .5, "Daumen hoch"),
    ("es-mucho-gusto", "Hermandad - friendship.jpg", 4 / 3, .5, "Händedruck"),
    ("es-hasta-luego", "Goodbye Waves from Ground Crew of Starlux Airlines at TPE 20251008.jpg", 4 / 3, .6, "Bodenpersonal winkt einem abfliegenden Flugzeug nach"),
    ("es-adios", "Waving farewell sail-out parade Tall Ships Aarhus.jpg", 4 / 3, .5, "Abschied von einem auslaufenden Segelschiff"),
]


def get(url):
    for _ in range(12):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            wait = int(e.headers.get("retry-after") or 30) + 2
            print(f"Wikimedia bremst, warte {wait} s", flush=True)
            time.sleep(wait)
    raise RuntimeError("zu viele Anfragen: " + url)


def plain(h):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", h or ""))).strip()


def crop(im, ar, fy):
    w, h = im.size
    if w / h > ar:
        nw = int(h * ar); x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = int(w / ar); y = int((h - nh) * fy)
    return im.crop((0, y, w, y + nh))


def main():
    os.makedirs(DIR, exist_ok=True)
    cpath = os.path.join(DIR, "credits.json")
    old = {c["id"]: c for c in json.load(open(cpath))} if os.path.exists(cpath) else {}
    todo = [p for p in PICKS if not (os.path.exists(os.path.join(DIR, p[0] + ".webp")) and old.get(p[0], {}).get("file") == "File:" + p[1])]
    pages, norm = {}, {}
    if todo:
        q = dict(action="query", format="json", titles="|".join("File:" + p[1] for p in todo), prop="imageinfo", iiprop="url|extmetadata|size", iiurlwidth=1280)
        d = json.loads(get(API + "?" + urllib.parse.urlencode(q)))["query"]
        norm = {n["from"]: n["to"] for n in d.get("normalized", [])}
        pages = {pg["title"]: pg for pg in d["pages"].values()}
    credits = []
    for pid, title, ar, fy, motiv in PICKS:
        if (pid, title, ar, fy, motiv) not in todo:
            credits.append({**old[pid], "motiv": motiv}); continue
        t = "File:" + title; pg = pages.get(norm.get(t, t))
        if not pg or "imageinfo" not in pg:
            print("nicht gefunden:", title); continue
        ii = pg["imageinfo"][0]; m = ii["extmetadata"]
        lic = plain(m.get("LicenseShortName", {}).get("value"))
        if not FREE.match(lic):
            print("keine freie Lizenz, übersprungen:", title, lic); continue
        out = os.path.join(DIR, pid + ".webp")
        if os.path.exists(out) and pid not in old:
            size = os.path.getsize(out)  # Bild schon da (z. B. nach abgebrochenem Lauf), nur Angaben holen
        else:
            im = crop(Image.open(BytesIO(get(ii["thumburl"]))).convert("RGB"), ar, fy).resize((800, round(800 / ar)), Image.LANCZOS)
            for quality in (72, 64, 56, 48, 40, 32):
                buf = BytesIO(); im.save(buf, "WEBP", quality=quality, method=6)
                if buf.tell() < 80_000:
                    break
            open(out, "wb").write(buf.getvalue()); size = buf.tell()
            time.sleep(3)
        credits.append(dict(id=pid, motiv=motiv, file=pg["title"], page=ii["descriptionurl"],
                            artist=plain(m.get("Artist", {}).get("value")) or "unbekannt", license=lic,
                            licenseUrl=plain(m.get("LicenseUrl", {}).get("value"))))
        print(f"{pid}: {size // 1024} KB, {credits[-1]['artist']}, {lic}", flush=True)
    json.dump(credits, open(cpath, "w"), ensure_ascii=False, indent=1)
    write_docs(credits); patch(credits)


def write_docs(credits):
    rows = "\n".join(f"| `{c['id']}` | {c['motiv']} | [{c['file'][5:]}]({c['page']}) | {c['artist']} | {c['license']} |" for c in credits)
    open(os.path.join(ROOT, "docs", "photo-sources.md"), "w").write(f"""# Bildnachweis

Fotos von Wikimedia Commons, geholt mit `tools/fetch_photos.py` über die öffentliche API (ohne Konto, ohne Schlüssel). Nur freie Lizenzen (gemeinfrei, CC0, CC BY, CC BY-SA). Alle Fotos wurden zugeschnitten, auf 800 px Breite verkleinert und als WebP gespeichert (`assets/photos/<id>.webp`). Die App lädt zur Laufzeit nichts von Wikimedia. Dieselben Angaben zeigt die App unter Mehr › Bilder › Bildnachweis.

| ID | Motiv | Datei auf Commons | Urheber | Lizenz |
|---|---|---|---|---|
{rows}

Wörter ohne Foto (Zeichnung aus `src/pics.js`): ¿Cómo estás?, ¿Cómo está usted?, ¿Y tú? (tú/usted lässt sich mit einem Foto nicht eindeutig zeigen).

Bearbeitete Fassungen von CC-BY-SA-Fotos stehen unter derselben Lizenz (CC BY-SA).
""")


def patch(credits):
    js = json.dumps([{k: c[k] for k in ("id", "motiv", "artist", "license", "licenseUrl", "page")} for c in credits], ensure_ascii=False)
    p = os.path.join(ROOT, "index.html"); s = open(p).read()
    s, n = re.subn(r"/\*PHOTOS-BEGIN\*/.*?/\*PHOTOS-END\*/", lambda _: "/*PHOTOS-BEGIN*/" + js + "/*PHOTOS-END*/", s, flags=re.S)
    assert n == 1, "Markierung in index.html fehlt"; open(p, "w").write(s)
    files = json.dumps(["./assets/photos/" + c["id"] + ".webp" for c in credits])
    p = os.path.join(ROOT, "sw.js"); s = open(p).read()
    s, n = re.subn(r"/\*PHOTOS-BEGIN\*/.*?/\*PHOTOS-END\*/", lambda _: "/*PHOTOS-BEGIN*/" + files + "/*PHOTOS-END*/", s, flags=re.S)
    assert n == 1, "Markierung in sw.js fehlt"; open(p, "w").write(s)


if __name__ == "__main__":
    sys.exit(main())
