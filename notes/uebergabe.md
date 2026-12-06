# Übergabe (Stand 6.12.2026)

## Fertig (alles auf main, alle Tests im Simulator bestanden)

- 1.0.0: Spanisch und Englisch A1 (je 10 Lektionen), Konjugationstrainer beide Sprachen, Gespräche, Hörverständnis, Einstufungstest, Sprachcoach (regelbasiert, keine KI), Tonaufnahmen, Sicherung/Wiederherstellung, Offline. Abnahme: `tests/abnahme.py`, Protokoll `docs/abnahme-1.0.md`.
- 1.1.0 / 1.1.1: A2 Spanisch und Englisch (je 10 Lektionen), Stufentest A2 (`js/ui-leveltest.js`, ab 70 % bestanden, ohne Zertifikat), Aufnahmen (es 3300, en 2288), Herkunft Pietros angeglichen (Dorf bei Zürich).
- Alle Tests: `python3 tests/run_all.py` (11 Prüfungen).

## In Arbeit (nicht auf main)

- Fotos Spanisch L2–10 und Englisch: Fotoagent holt von Wikimedia Commons (stark gedrosselt). Zwischenstand liegt im Entwicklungszweig: `tools/photo_map.json`, `tools/photo_map_en.json`, `tools/photo_picks.json`, `assets/photos/`. Einbauen: `photo`-Felder in den Lektionswörtern aus den Map-Dateien setzen, `python3 tools/fetch_photos.py` (credits.json, `docs/photo-sources.md`), `build_files.py`, Version erhöhen.
- B1 Spanisch und Englisch: zwei Agenten schreiben `content/<sprache>/b1-01…10.json` (Plan in `docs/course-plan.md`). Nach Abgabe: B1-Einheiten in `content/<sprache>/course.json` eintragen (wie bei A2: Platzhalter ersetzen, `nr` 1–10 je Stufe), `python3 tools/make_audio.py es` und `en`, `walkthrough.py` mit den B1-IDs, `run_all.py`, Version 1.2.0.

## Nächste Schritte

1. Fotos einbauen (siehe oben), danach B1 freigeben (1.2.0).
2. B2: Plan in `docs/course-plan.md` schreiben, Lektionen durch Agenten (zuerst Spanisch, dann Englisch), Stufentest B2 erscheint automatisch, sobald alle 10 Lektionen da sind. Version 1.3.0.
3. C1/C2 nicht beginnen.
4. Nach jeder Stufe: `run_all.py`, nur bei Erfolg auf main pushen, Version in `js/progress.js` (APP) und `sw.js` (VERSION) erhöhen, `CLAUDE.md` und die Memory-Notiz nachführen.

## Hinweise

- Agenten arbeiten parallel: eigene Hilfsordner im Scratchpad, sonst überschreiben sie sich gegenseitig (ist bei A2 passiert, ohne Schaden).
- Neue Lektionen erst nach `course.json`-Eintrag sichtbar; `files.json` immer mit `python3 tools/build_files.py` neu erzeugen.
- Wörter-IDs und Lektions-IDs nie ändern (Lernstand hängt daran).

## Offen, Prüfung durch Pietro (echtes iPhone/iPad)

Installation und Update, Start im Flugmodus, Klang der Stimmen (es em_alex, en am_michael), Bedienung per Touch, Sicherungsdatei speichern und einlesen, Inhalte (keine Prüfung durch Muttersprachler erfolgt).
