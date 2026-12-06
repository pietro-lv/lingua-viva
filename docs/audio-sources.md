# Tonquellen

Alle Tonaufnahmen der App werden einmalig mit kostenloser, quelloffener Sprachsynthese erzeugt und lokal in der App gespeichert. Zur Laufzeit lädt die App nichts von fremden Servern.

## Hörproben (6.12.2026)

Satz: «Hola, ¿cómo estás? Mucho gusto.» Dateien in `docs/hoerproben/`, MP3 mono, 22 kHz, 32 kbit/s (so klein wie später in der App).

| Datei | Programm | Stimme | Herkunft | Tonhöhe | Kontrolle Spracherkennung |
|---|---|---|---|---|---|
| `stimme-1-piper-ald.mp3` | Piper | es_MX-ald-medium | Mexiko | 151 Hz | «Hola, ¿cómo estás? ¡Muchas gustas!» (Wortenden undeutlich) |
| `stimme-2-kokoro-alex.mp3` | Kokoro v1.0 | em_alex, Lautung es-419 | spanisch, lateinamerikanisch ausgesprochen | 134 Hz | «Hola, ¿cómo estás? ¡Mucho gusto!» |
| `stimme-3-kokoro-santa.mp3` | Kokoro v1.0 | em_santa, Lautung es-419 | spanisch, lateinamerikanisch ausgesprochen | 133 Hz | «Hola, ¿cómo estás? ¡Mucho gusto!» |

Die Kontrolle ist eine automatische Rückschrift mit der freien Spracherkennung Whisper (Modell «small»), kein Hörtest. Den Klang beurteilt nur Pietro.

Nicht verwendet: Piper es_MX-claude-high (Tonhöhe 204 Hz, klingt nicht männlich), Stimmen aus Spanien (es_ES), Modelle mit Lizenz «nur nicht-kommerziell».

## Entscheid (6.12.2026)

**Spanisch: Kokoro «em_alex», Lautung es-419 (Lateinamerika), Tempo 0.9.** Pietro hat die Wahl an Claude übergeben. Gründe:

- Verständlichkeit: Die automatische Rückschrift (Whisper) erkannte den Probesatz bei alex fehlerfrei, bei Piper «ald» nicht («Muchas gustas»). Stichprobe von 14 Sätzen aus Lektion 1: alle Wörter richtig erkannt.
- Klang: tiefere, ruhigere Stimme (Grundton um 134 Hz, ald 151 Hz); Kokoro ist ein neueres Modell mit natürlicherer Satzmelodie als Piper medium.
- Lateinamerikanische Aussprache über die Lautumschrift es-419 (Seseo: «gracias» mit s, «cerveza» mit s).
- Lizenz Apache 2.0, kostenlos, lokal erzeugt.
- «santa» klingt ähnlich, ist aber als heitere Figurenstimme gedacht; alex wirkt neutraler und wärmer für einen Lehrer.

Ob die Stimme wirklich warm und natürlich klingt, kann nur Pietro beim Anhören beurteilen. Ein Wechsel ist einfach: in `tools/make_audio.py` die Stimme ändern und das Skript erneut laufen lassen.

**Englisch: Kokoro «am_michael», Lautung en-us, Tempo 0.92.** Vorläufig: männlich, amerikanisch, in der Bewertung des Modells (VOICES.md) mit C+ gleichauf mit fenrir und puck an der Spitze der männlichen Stimmen. Endgültige Wahl beim Englischkurs nach Vergleich dieser drei.

## Technik

- Erzeugung: `python3 tools/make_audio.py` holt alle vorlesbaren Texte aus der App (`LV_TEST.speakables()`), erzeugt fehlende Aufnahmen und schreibt `assets/audio/<sprache>/index.json` (Text → Datei).
- Format: MP3 mono, 24 kHz, 32 kbit/s, Stille am Rand entfernt, Lautstärke angeglichen. Dateiname = Kennung aus Stimme und Text, darum werden geänderte Texte automatisch neu erzeugt.
- Wiedergabe: Die App spielt die Aufnahme, wenn vorhanden (Tempo Langsam/Normal/Schnell = 0.8/1.0/1.15), sonst liest die iOS-Stimme vor. Umschalten unter Mehr › Sprachausgabe.
- Offline: Die App lädt alle Aufnahmen nach dem ersten Start in einen eigenen Speicher («lv-media»), der bei Updates erhalten bleibt.

## Lizenzen

- Piper-Stimme es_MX-ald-medium: Datensatz «Ald Mexican Spanish speech dataset» (rmcpantoja), Lizenz Unlicense (gemeinfrei); Grundmodell rdh, CC0. Quelle: https://huggingface.co/rhasspy/piper-voices
- Kokoro-82M v1.0 (hexgrad): Modell und Stimmen unter Apache 2.0. Quelle: https://huggingface.co/hexgrad/Kokoro-82M
- kokoro-onnx (thewh1teagle): MIT. Quelle: https://github.com/thewh1teagle/kokoro-onnx
- Lautumschrift: espeak-ng, Variante «es-419» (Lateinamerika, Seseo). Nur Werkzeug, wird nicht mit der App ausgeliefert.

Die erzeugten Tondateien dürfen nach diesen Lizenzen frei in der App verwendet werden.
