"""Hilfsfunktionen für Wikimedia Commons (nur beim Entwickeln, nie zur Laufzeit der App).

- get(): Abfrage mit Wartezeit nach HTTP 429 (Retry-After). Wikimedia bremst die geteilte Cloud-Adresse stark.
- search(): Suche nach Fotos mit freier Lizenz.
- info(): Angaben (Urheber, Lizenz, Vorschau) für bis zu 50 Dateien in einer Abfrage.
- sheet(): Vorschaubogen (JPEG) zum Auswählen.
Vorschauen immer in Standardgrössen holen (330, 960 px); andere Grössen werden stark gebremst.
"""
import html, json, re, time, urllib.error, urllib.parse, urllib.request
from io import BytesIO

UA = {"User-Agent": "LinguaVivaPhotoPicker/0.1 (personal learning app, non-commercial)"}
API = "https://commons.wikimedia.org/w/api.php"
FREE = re.compile(r"^(public domain|pd|cc0|cc by(-sa)? ?[0-9.]*( [a-z]+)?)$", re.I)
_last = [0.0]


def get(url, pause=1.0):
    for _ in range(30):
        wait = _last[0] + pause - time.time()
        if wait > 0:
            time.sleep(wait)
        _last[0] = time.time()
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            w = int(e.headers.get("retry-after") or 30) + 2
            print(f"Wikimedia bremst, warte {w} s", flush=True)
            time.sleep(w)
        except (urllib.error.URLError, TimeoutError):
            time.sleep(10)
    raise RuntimeError("zu viele Anfragen: " + url)


def api(**p):
    p.setdefault("format", "json")
    return json.loads(get(API + "?" + urllib.parse.urlencode(p)))


def plain(h):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", h or ""))).strip()


def _entry(pg):
    ii = pg["imageinfo"][0]; m = ii.get("extmetadata", {})
    return dict(title=pg["title"], page=ii.get("descriptionurl"), thumb=ii.get("thumburl"), width=ii.get("width"), height=ii.get("height"),
                mime=ii.get("mime"), license=plain(m.get("LicenseShortName", {}).get("value")),
                licenseUrl=plain(m.get("LicenseUrl", {}).get("value")), artist=plain(m.get("Artist", {}).get("value")) or "unbekannt")


def info(titles, width=960):
    """Angaben zu Dateien (Titel mit oder ohne «File:»). Rückgabe: dict Titel → Angaben."""
    out = {}
    titles = ["File:" + t if not t.startswith("File:") else t for t in titles]
    for i in range(0, len(titles), 50):
        d = api(action="query", titles="|".join(titles[i:i + 50]), prop="imageinfo", iiprop="url|extmetadata|size|mime", iiurlwidth=width)["query"]
        norm = {n["from"]: n["to"] for n in d.get("normalized", [])}
        pages = {pg["title"]: pg for pg in d["pages"].values()}
        for t in titles[i:i + 50]:
            pg = pages.get(norm.get(t, t))
            if pg and "imageinfo" in pg:
                out[t] = _entry(pg)
    return out


def search(q, n=24, minw=800):
    d = api(action="query", generator="search", gsrsearch=q + " filetype:bitmap", gsrnamespace=6, gsrlimit=n,
            prop="imageinfo", iiprop="url|extmetadata|size|mime", iiurlwidth=330)
    res = []
    for pg in sorted(d.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
        if "imageinfo" not in pg:
            continue
        e = _entry(pg)
        if FREE.match(e["license"]) and e["mime"] in ("image/jpeg", "image/png", "image/webp") and (e["width"] or 0) >= minw:
            res.append(e)
    return res


def sheet(entries, path, cols=4, w=330, h=250):
    from PIL import Image, ImageDraw
    rows = max(1, (len(entries) + cols - 1) // cols)
    img = Image.new("RGB", (cols * w, rows * (h + 18)), "white"); dr = ImageDraw.Draw(img)
    for i, e in enumerate(entries):
        try:
            im = Image.open(BytesIO(get(e["thumb"], pause=0.3))).convert("RGB")
        except Exception:
            continue
        im.thumbnail((w, h)); x, y = (i % cols) * w, (i // cols) * (h + 18)
        img.paste(im, (x, y)); dr.text((x + 3, y + h + 3), f"{i} {e['license']}", fill="black")
    img.save(path, quality=80)
