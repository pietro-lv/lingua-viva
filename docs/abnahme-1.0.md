# Abnahmeprotokoll Version 1.0.0 (Stand 6.12.2026)

Grundlage: `docs/master-prompt.md`, Abschnitte 22 (Abnahmekriterien) und 23 (Qualitätssicherung).
Automatische Prüfung: `python3 tests/abnahme.py` (26 Kriterien) und `python3 tests/run_all.py` (alle Tests). Alle Tests laufen in einem Browser-Simulator (Chromium mit iPhone-Ansicht), **nicht auf einem echten iPhone oder iPad**.

## Kriterien aus Abschnitt 22

| Kriterium | Stand | Beleg |
|---|---|---|
| Zwei eigenständige Sprachkurse | bestanden (Simulator) | Spanisch (Lateinamerika), Englisch (amerikanisch), getrennter Lernstand |
| Je zehn ausgearbeitete Einstiegslektionen | bestanden | `abnahme.py`: 10 + 10; `walkthrough.py` löst alle mit 100 % |
| Je mindestens 100 Wörter und Redewendungen | bestanden | Spanisch 137, Englisch 140 |
| Mindestens fünf Übungsformen | bestanden | neun: Bild, Auswahl, Zuordnen, Lücke, Ordnen, Übersetzen, Hören, Antwort wählen, Fehler finden |
| Vokabeltrainer | bestanden (Simulator) | Wörterbuch, Wiederholung, Lernkarten |
| Grammatikbereich | bestanden (Simulator) | Grammatikseite mit allen Lektionen, Konjugationstrainer in beiden Sprachen |
| Erster Dialogtrainer | bestanden (Simulator) | 7 verzweigte Gespräche je Sprache |
| Wiederholungsalgorithmus | bestanden | SM-2; Intervalle 1, 3, 8, 20, 50 Tage; Fehler: 10 Minuten |
| Individuelle Fehlerauswertung | bestanden (Simulator) | Fehlerkategorien, Statistik, Sprachcoach «Gezielt üben» |
| Speichern und Wiederherstellen | bestanden (Simulator) | Neustart, Sicherungsdatei, Vorab-Sicherung, Fehlermeldungen |
| Professionelles Dashboard | bestanden (Simulator) | Startseite; Beurteilung der Gestaltung durch Pietro offen |
| Responsives Design iPhone/iPad | Simulator bestanden, **echtes Gerät offen** | kein seitliches Überlaufen bei 390×844, 844×390, 820×1180, 1180×820 |
| Offline-Funktion | Simulator bestanden, **echtes Gerät offen** | `tests/offline.py`: Service Worker, Start ohne Netz, Medien |
| Keine zusätzlichen Betriebskosten | bestanden | keine Dienste, keine Anfragen an fremde Server (geprüft) |

## Abschnitt 23 (Qualitätssicherung)

- Grammatik, Übersetzungen, Akzente, Natürlichkeit: Texte von Claude geschrieben und in mehreren Durchgängen gegengelesen (Konsistenz, Sie-/Du-Form, Akzente), maschinell geprüft (`content_test.py`, Antwortprüfung mit den richtigen Lösungen). **Keine Prüfung durch eine Muttersprachlerin oder einen Muttersprachler**: offen, Prüfung durch Pietro.
- Konjugation: Spanisch 120/120, Englisch 7638/7638 Formen gegen die Regeln geprüft.
- Datenverlust: Update-Test (`tests/update.py`) bestätigt, dass der Lernstand beim Versionswechsel erhalten bleibt.
- Tonaufnahmen: Preise in den englischen Aufnahmen mit Spracherkennung kontrolliert; übrige Aufnahmen nicht einzeln abgehört: **offen, Prüfung durch Pietro** (Klang, Aussprache).

## Offen, Prüfung durch Pietro (echtes iPhone 13 und iPad)

1. Installation und Update auf dem Home-Bildschirm (0.x → 1.0.0), Lernstand bleibt erhalten.
2. Start im Flugmodus: Kurse, Aufnahmen, Fotos, Konjugation, Gespräche.
3. Klang und Verständlichkeit der Stimmen (Spanisch em_alex, Englisch am_michael), Wiedergabe mit Tonschalter und Lautlos-Modus.
4. Bedienung mit Touch: Übungen, Tastatur (Akzente), Wischen in der Kursübersicht, Hoch- und Querformat.
5. Sicherungsdatei speichern (Dateien-App) und wieder einlesen.
6. Inhalte: auffällige Fehler, unnatürliche Sätze, Wünsche.

## Nicht durchführbar in dieser Umgebung

- Prüfung auf echten Geräten (iOS-Safari-Verhalten, Speicher-Verdrängung durch iOS, Lautlos-Schalter).
- Fotos: für Spanisch Lektion 1 vorhanden; weitere Fotos hängen an der Drosselung von Wikimedia und folgen in einer späteren Version, bis dahin Zeichnungen.
