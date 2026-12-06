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

## Lizenzen

- Piper-Stimme es_MX-ald-medium: Datensatz «Ald Mexican Spanish speech dataset» (rmcpantoja), Lizenz Unlicense (gemeinfrei); Grundmodell rdh, CC0. Quelle: https://huggingface.co/rhasspy/piper-voices
- Kokoro-82M v1.0 (hexgrad): Modell und Stimmen unter Apache 2.0. Quelle: https://huggingface.co/hexgrad/Kokoro-82M
- kokoro-onnx (thewh1teagle): MIT. Quelle: https://github.com/thewh1teagle/kokoro-onnx
- Lautumschrift: espeak-ng, Variante «es-419» (Lateinamerika, Seseo). Nur Werkzeug, wird nicht mit der App ausgeliefert.

Die erzeugten Tondateien dürfen nach diesen Lizenzen frei in der App verwendet werden.
