# Kriterien für Wortfotos (Entscheid 7.12.2026)

Pietro gefielen die Fotos der Version 1.1.2 nicht: Stil zu zufällig, einzelne Fotos passen nicht zum Wort, Zuschnitt und Qualität stimmen oft nicht. Ab jetzt gilt für jedes Foto dasselbe Mass.

## Muss-Kriterien (ein Foto fällt durch, wenn eines nicht stimmt)

1. **Passt zum Wort.** Das Wort ist das Hauptmotiv und auf den ersten Blick erkennbar. Kein Foto, auf dem das Wort nur nebenbei vorkommt.
2. **Ein klares Motiv.** Ein Gegenstand, ein Ort oder eine Szene im Vordergrund, kein Durcheinander.
3. **Ruhiger Hintergrund.** Unscharf, einfarbig oder aufgeräumt; keine Menschenmengen, keine Unordnung.
4. **Helles Licht.** Gut belichtet, keine dunklen oder überstrahlten Stellen, kein Nachtfoto (ausser das Wort heisst «Nacht»).
5. **Keine Schrift.** Keine lesbaren Schilder, Logos, Markennamen, Texte, Wasserzeichen.
6. **Keine erkennbaren Personen.** Keine Gesichter in Grossaufnahme; Hände, Rücken oder kleine Figuren in der Ferne sind erlaubt.
7. **Scharf.** Original mindestens 960 px breit, keine Bewegungsunschärfe, keine starke Kompression.
8. **Freie Lizenz.** Gemeinfrei, CC0, CC BY oder CC BY-SA, Urheber und Lizenz im Bildnachweis.

## Einheitliches Format (nachträglich auf alle Fotos angewendet)

- Seitenverhältnis 4:3 (800 × 600 px), Ausschnitt so, dass das Motiv mittig oder auf einem Drittelspunkt liegt.
- Einheitliche Helligkeit (Mittelwert der Helligkeit angeglichen) und leicht warme, natürliche Farbstimmung; keine harten Filter.
- WebP, unter 80 KB.

## Bevorzugte Quellen

Wikimedia Commons, bevorzugt aus den Qualitätskategorien «Featured pictures», «Quality images» und «Valued images». Wo keines passt, bleibt die eigene Zeichnung (`js/pics.js`) oder das Emoji.

## Ablauf der Prüfung

1. Alle Fotos auf Vorschaubögen mit Wort daneben prüfen, je Kriterium bewerten (`docs/photo-review.md`).
2. Durchgefallene ersetzen (`tools/photo_picks.json`, `tools/fetch_photos.py`).
3. Vorschaubogen der Ersatzfotos Pietro zeigen, erst nach seinem Ja einbauen.
4. Alle Fotos auf 4:3 und gleiche Helligkeit bringen, Bildnachweis aktualisieren, `python3 tests/run_all.py`, nur bei Erfolg auf main.
