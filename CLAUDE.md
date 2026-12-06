# Lingua Viva: Projektanweisung für Claude

Persönliche Sprachlern-App (PWA) für Pietro: Spanisch (Lateinamerika) und Englisch (amerikanisch), Erklärsprache Deutsch. Läuft auf iPhone 13 und iPad, nach der Einrichtung offline.

Grundlage ist `docs/master-prompt.md`. Das Gesamtkonzept liegt als Dokument auf claude.ai: https://claude.ai/artifact/Me6USor6CizzEe5rMpop6B

## Verbindliche Regeln

- Kommunikation auf Deutsch in Schweizer Rechtschreibung (ss statt ß), einfach erklärt, Pietro programmiert nicht.
- CHF 0: keine kostenpflichtigen Dienste, APIs, Server oder Abos. Kostenpflichtiges nur mit ausdrücklicher Zustimmung.
- Keine Werbung, kein Tracking, keine Registrierung, keine Datenübertragung. Zur Laufzeit keine Anfragen an fremde Server, keine externen Schriften oder Skripte.
- Regelbasierte Lernfunktionen nie als KI bezeichnen.
- Keine erfundenen Testergebnisse. Prüfungen auf echtem iPhone oder iPad macht nur Pietro; Simulationen als solche bezeichnen.
- Keine bestehenden Funktionen ohne Zustimmung entfernen. Lernfortschritt darf bei Updates nie verloren gehen.
- Inhalte selbst schreiben, nichts von Babbel, Rosetta Stone oder anderen Anbietern übernehmen.
- Unter jeder fremdsprachigen Form und jedem fremdsprachigen Satz steht die deutsche Übersetzung (Wunsch von Pietro, 6.12.2026): Wörter, Beispielsätze, Dialoge, Konjugationstabellen, Lösungen. Ausnahme nur, wo die Übersetzung die Lösung einer Übung verraten würde; dort erscheint sie direkt nach dem Antworten. Gilt auch für alle späteren Lektionen und Stufen und für Englisch.

## Entscheidungen (Stand 6.12.2026)

- Englisch amerikanisch (britische Formen gelten als richtig), Spanisch lateinamerikanisch (ustedes, kein vosotros; Formen aus Spanien als Variante).
- Nutzer: nur Pietro, ein Profil pro Gerät. App-Name: «Lingua Viva».
- Kursübersicht als farbige Themenkarten zum Wischen (A1 bis B2), angelehnt an die Wirkung von Rosetta Stone, aber eigenständig gestaltet.
- Wortbilder und Bildübungen: Pietro wünscht echte Fotos, solange gratis. Weg (Entscheid 6.12.2026): Wikimedia Commons über die öffentliche API, ohne Konto und ohne Schlüssel (Pexels gibt keine neuen Schlüssel aus, Pixabay-Schlüssel war Pietro zu mühsam). Nur Bilder mit freier Lizenz (gemeinfrei, CC0, CC BY, CC BY-SA); Urheber und Lizenz automatisch in `docs/photo-sources.md` und auf einer Seite «Bildnachweis» in der App (Mehr) festhalten. Keine Fotos erkennbarer Personen in privaten Situationen; lieber Gegenstände, Orte, Szenen. Wo kein gutes Foto existiert, bleibt die eigene SVG-Zeichnung (`src/pics.js`) oder ein Emoji.
- Stufen nach GER (Companion Volume 2020), jede Lektion mit Kann-Beschreibungen als Lernziel. Grammatik und Wortschatz je Stufe: Spanisch nach dem Plan Curricular des Instituto Cervantes, Englisch nach dem English Profile (Cambridge). Stufentests im Stil von DELE/SIELE bzw. Cambridge, ausdrücklich ohne Zertifikat. A1 bis B2 vollständig offline; C1 später mit dem Sprachcoach (optionale KI nur mit Zustimmung); C2 vorerst nicht.
- Stimme: Pietro wünscht eine männliche, warme, menschlich klingende Stimme (6.12.2026). Stimmenauswahl in den Einstellungen ist eingebaut (0.2.2–0.2.4), aber Test auf dem iPad zeigt: iOS gibt heruntergeladene Stimmen (Carlos, Diego, auch «erweitert») nicht an Web-Apps weiter, sichtbar sind nur Paulina und Mónica (einfach). Entscheid 6.12.2026: vorgefertigte Tonaufnahmen mit einer männlichen lateinamerikanischen Stimme aus einem kostenlosen, quelloffenen Sprachsynthese-Programm (z. B. Piper), lokal in der App gespeichert. Vorgehen: zuerst Hörproben mehrerer männlicher Stimmen erzeugen und Pietro wählen lassen, Lizenz jeder Stimme prüfen und in `docs/audio-sources.md` festhalten; dann alle Wörter, Beispielsätze, Dialogzeilen und Konjugationsformen als kleine Tondateien (z. B. MP3 mono, etwa 32 kbit/s) nach `assets/audio/es/` erzeugen, mit Index-Datei; die App spielt die Aufnahme, wenn vorhanden, sonst die iOS-Stimme als Ersatz; Dateien in `sw.js` cachen. Die Stimmenauswahl bleibt als Ersatz bestehen.
- Konjugationstrainer für alle Zeitformen ist Pflicht (Spanisch vorhanden, Englisch folgt mit dem Englischkurs).

## Aufbau (Version 0.3.0)

- `index.html`: die ganze App in einer Datei (Oberfläche, Inhalte Lektion 1, Speicher, Wiederholungsalgorithmus nach SM-2-Prinzip, Antwortprüfung, Sprachausgabe). Enthält eine Kopie von `src/pics.js` und `src/verbs.js` (inklusive deutscher Übersetzung aller Verbformen, `DEV` und `DE_CONJ`) (zum Testen getrennt abgelegt). Bei Änderungen an `src/` die Kopie in `index.html` nachführen oder, besser, beim nächsten Umbau die Module als eigene Dateien laden.
- Fotos (ab 0.2.5): `assets/photos/<id>.webp` (800 px, unter 80 KB), Angaben in `assets/photos/credits.json` (lädt die App) und `docs/photo-sources.md`. Auswahl in `tools/photo_picks.json` (id, Commons-Datei, Seitenverhältnis, Ausschnitt fx/fy, Motiv); `tools/fetch_photos.py` holt fehlende Fotos (Hilfen in `tools/commons.py`, nur Standard-Breiten 960/330 anfragen, sonst lange Sperren), prüft die Lizenz und schreibt credits.json und photo-sources.md. `PICTURE(id)` zeigt das Foto, sonst die Zeichnung `PIC(id)`. Einstellung Mehr › Bilder: Fotos oder Zeichnungen (`settings.photos`), dort auch die Seite Bildnachweis. Wikimedia bremst Abfragen aus der Cloud stark (HTTP 429 mit Wartezeit bis 10 Minuten); das Skript wartet selbst.
- Tonaufnahmen (ab 0.3.0): Stimme Kokoro em_alex, Lautung es-419 (Entscheid und Gründe in `docs/audio-sources.md`). `python3 tools/make_audio.py es` holt alle vorlesbaren Texte aus der App (`LV_TEST.speakables()`), erzeugt fehlende MP3 nach `assets/audio/es/` und schreibt `index.json` (Text → Datei). Braucht kokoro-onnx, Modell unter ~/.cache bzw. erneut von huggingface laden, ffmpeg, espeak-ng. Die App (`Rec`) spielt die Aufnahme, sonst die iOS-Stimme. Englisch vorläufig am_michael.
- Medienspeicher: Fotos und Aufnahmen liegen im Cache `lv-media`, der bei Updates erhalten bleibt; `Media.sync()` lädt Fehlendes im Hintergrund nach.
- `sw.js`: Service Worker, Cache-first. Bei jeder neuen Version `VERSION` erhöhen und neue Dateien in `FILES` eintragen. Beim Installieren immer mit `cache: 'reload'` laden (GitHub Pages schickt `max-age=600`; ohne das übernahm 0.2.2 die alten Dateien, behoben in 0.2.3).
- `manifest.webmanifest`, `icons/`: Installation auf dem Home-Bildschirm.
- Daten: IndexedDB `linguaviva`, Schlüssel `state`, Schema-Version 1 mit `migrate()`. Sicherungsdatei-Format `linguaviva-backup`.

## Tests

- `node tests/conj_test.js`: 120 Verbformen gegen die Konjugation (muss 120/120 bestehen).
- `python3 tests/walkthrough.py`: Durchlauf von Lektion 1 und einer Konjugationsübung im Browser (Playwright), Screenshots nach /tmp.
- `python3 -m http.server 8765` im Projektordner, dann `python3 tests/offline.py`: Service Worker und Offline-Start.
- `tests/update.py`: Update von origin/main auf den Arbeitsstand mit Cache-Headern wie bei GitHub Pages; prüft, dass der Lernstand erhalten bleibt.
- `python3 tests/content_test.py`: prüft alle Lektionsdateien in `content/` (Format `docs/content-format.md`).
- `python3 tests/run_all.py`: alle Tests nacheinander (vor jedem Push auf main). Playwright braucht `executable_path=/opt/pw-browsers/chromium` (in `tests/lib.py`).

## Nächste Schritte

1. Erledigt 6.12.2026: GitHub Pages aktiv unter https://pietro-lv.github.io/lingua-viva/ ; Installation und Offline-Start auf iPhone 13 und iPad von Pietro bestätigt. Version 0.2.2: Töne bei richtig/falsch (Web Audio, offline, abschaltbar unter Mehr › Töne) und Stimmenauswahl (Mehr › Sprachausgabe). Auf echten Geräten noch zu bestätigen.
2. Erledigt 6.12.2026 (0.3.0): männliche Tonaufnahmen (Kokoro em_alex) für Lektion 1 und alle Konjugationsformen, Fotos für Lektion 1. Auf echten Geräten offen, Prüfung durch Pietro: Klang der Stimme, Wiedergabe offline, Fotos.
3. In Arbeit (Block 2, Version 0.4.0, Arbeitskopie `git worktree` auf Branch `claude/block2`): Module in eigene Dateien aufteilen (`css/app.css`, `js/*.js`), Inhalte aus `content/<sprache>/*.json` laden, `files.json` als Dateiliste für sw.js. Danach (Block 3): Spanisch A1 Lektionen 2–10 (Entwürfe in `content/es/`, noch nicht geprüft), dann Englisch A1. Ausserdem (ui, content, exercises, srs, progress, storage, backup, speech, coach), Kursinhalte als JSON pro Lektion.
4. Block 0.3 bis 0.6 gemäss Fahrplan im Konzept: alle A1-Lektionen beider Sprachen, Dialogtrainer, Englisch-Konjugation, Einstufungstest.
