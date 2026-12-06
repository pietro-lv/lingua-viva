#!/usr/bin/env python3
"""Tonaufnahmen für Lingua Viva erzeugen (einmalig beim Entwickeln, nicht zur Laufzeit).

Aufruf im Projektordner:  python3 tools/make_audio.py [es|en ...] [--limit N]

- Holt die Liste aller vorlesbaren Texte aus der App selbst (LV_TEST.speakables(), im Browser per Playwright).
- Erzeugt fehlende Aufnahmen mit Kokoro-82M (Apache 2.0), männliche Stimme, siehe docs/audio-sources.md.
- Speichert MP3 mono, 24 kHz, 32 kbit/s nach assets/audio/<sprache>/<kennung>.mp3 und die Zuordnung Text → Datei
  in assets/audio/<sprache>/index.json. Vorhandene Dateien werden nicht neu erzeugt.
- Die Modelldateien (rund 350 MB, einmalig) liegen in ~/.cache/lingua-viva/kokoro und werden bei Bedarf von
  github.com/thewh1teagle/kokoro-onnx (Release model-files-v1.0) geladen. Benötigt: pip install kokoro-onnx playwright.
"""
import re, asyncio, functools, hashlib, http.server, json, os, subprocess, sys, threading, urllib.request
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.expanduser("~/.cache/lingua-viva/kokoro")
MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
# Sprache: Stimme, Lautumschrift (espeak-ng), Sprechtempo (1 = normal; etwas langsamer für Lernende)
VOICES = {
    "es": dict(voice="em_alex", lang="es-419", speed=0.9),
    "en": dict(voice="am_michael", lang="en-us", speed=0.92),
}
CHROME = "/opt/pw-browsers/chromium"


def model():
    os.makedirs(CACHE, exist_ok=True)
    for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        p = os.path.join(CACHE, f)
        if not os.path.exists(p):
            print("lade", f, flush=True)
            urllib.request.urlretrieve(MODEL_URL + f, p + ".part"); os.rename(p + ".part", p)
    from kokoro_onnx import Kokoro
    return Kokoro(os.path.join(CACHE, "kokoro-v1.0.onnx"), os.path.join(CACHE, "voices-v1.0.bin"))


def speakables():
    """Startet einen lokalen Webserver für den Projektordner und fragt die App nach allen vorlesbaren Texten."""
    from playwright.async_api import async_playwright
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Quiet, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    async def run():
        async with async_playwright() as p:
            kw = {"executable_path": CHROME} if os.path.exists(CHROME) else {}
            b = await p.chromium.launch(**kw)
            ctx = await b.new_context(service_workers="block")
            pg = await ctx.new_page()
            await pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html")
            await pg.wait_for_function("window.LV_TEST && LV_TEST.ready !== false", timeout=30000)
            d = await pg.evaluate("LV_TEST.speakables()")
            await b.close(); return d
    try:
        return asyncio.run(run())
    finally:
        srv.shutdown()


def spoken(lang, text):
    """Vorleseform: Preise ausschreiben, damit die Stimme sie natürlich spricht ($45 → 45 dollars, $89.99 → 89 99)."""
    if lang == "en":
        text = re.sub(r"\$(\d+)\.(\d\d)\b", r"\1 \2", text)
        text = re.sub(r"\$(\d+)\b", lambda m: m.group(1) + (" dollar" if m.group(1) == "1" else " dollars"), text)
    return text


def key(cfg, text):
    return hashlib.sha1(f"{cfg['voice']}|{cfg['lang']}|{cfg['speed']}|{text}".encode()).hexdigest()[:12]


def clean(a, sr):
    """Stille am Anfang und Ende entfernen, Lautstärke angleichen, kurze Pausen anfügen."""
    a = np.asarray(a, dtype=np.float32)
    thr = 0.02 * (np.abs(a).max() or 1)
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx):
        a = a[max(0, idx[0] - int(.03 * sr)): idx[-1] + int(.08 * sr)]
    rms = np.sqrt(np.mean(a ** 2)) or 1
    a = a * min(0.1 / rms, 0.89 / (np.abs(a).max() or 1))
    pad = np.zeros(int(.06 * sr), dtype=np.float32)
    return np.concatenate([pad, a, pad])


def encode(a, sr, out):
    pcm = (np.clip(a, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                    "-ac", "1", "-ar", "24000", "-b:a", "32k", out], input=pcm, check=True)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    limit = int(sys.argv[sys.argv.index("--limit") + 1]) if "--limit" in sys.argv else None
    langs = [a for a in args if a in VOICES] or list(VOICES)
    texts = speakables()
    k = None
    for lang in langs:
        cfg = VOICES[lang]; items = texts.get(lang) or []
        d = os.path.join(ROOT, "assets", "audio", lang); os.makedirs(d, exist_ok=True)
        ip = os.path.join(d, "index.json")
        idx = json.load(open(ip)) if os.path.exists(ip) else {"voice": cfg, "files": {}}
        files = {}
        todo = []
        for t in items:
            f = key(cfg, spoken(lang, t)) + ".mp3"
            files[t] = f
            if not os.path.exists(os.path.join(d, f)):
                todo.append((t, f))
        if limit: todo = todo[:limit]
        print(f"{lang}: {len(items)} Texte, {len(todo)} neu", flush=True)
        for n, (t, f) in enumerate(todo, 1):
            if k is None: k = model()
            a, sr = k.create(spoken(lang, t), voice=cfg["voice"], speed=cfg["speed"], lang=cfg["lang"])
            encode(clean(a, sr), sr, os.path.join(d, f))
            if n % 100 == 0: print(f"  {n}/{len(todo)}", flush=True)
        keep = {t: f for t, f in files.items() if os.path.exists(os.path.join(d, f))}
        json.dump({"voice": cfg, "files": dict(sorted(keep.items()))}, open(ip, "w"), ensure_ascii=False, indent=0)
        used = set(keep.values())
        stale = [x for x in os.listdir(d) if x.endswith(".mp3") and x not in used]
        for x in stale: os.remove(os.path.join(d, x))
        print(f"{lang}: {len(keep)} Aufnahmen im Index, {len(stale)} alte entfernt", flush=True)


if __name__ == "__main__":
    main()
