# Auftrag: Inhalte für Gesprächstrainer, Hörverständnis oder Einstufungstest («Lingua Viva»)

Lingua Viva ist eine persönliche Sprachlern-App (PWA) für Pietro (Schweizer, 40, wohnt in Zürich, Erklärsprache Deutsch, Schweizer Rechtschreibung mit ss, nie ß; Pietro wird geduzt). Projekt: /home/user/lingua-viva.

Lies zuerst:
- `CLAUDE.md` (verbindliche Regeln: unter jedem fremdsprachigen Satz die deutsche Übersetzung; Spanisch lateinamerikanisch, ustedes, kein vosotros; Englisch amerikanisch; eigene Inhalte, nichts von Babbel/Rosetta Stone; nichts Politisches/Religiöses).
- Das Format für deine Datei: `/tmp/claude-0/s/446421846403/scratchpad/b5/format.md` (genau einhalten).
- `docs/course-plan.md` und ALLE 10 Lektionen deiner Sprache: `content/<sprache>/a1-01.json` … `a1-10.json` (Wortschatz, Grammatik, Figuren und Fakten; nur lesen). Du baust auf diesem Stoff auf.

Figuren:
- Spanisch: Ana (Ciudad de México), Carlos (Bogotá, arbeitet samstags), Lucía (Lima, Sprachschule), Señora López (ältere Nachbarin); Pietro reist durch Lateinamerika.
- Englisch: Emma (Chicago, Kollegin und Freundin), Jake (Emmas Bruder, Seattle), Mrs. Miller (ältere Nachbarin in Chicago, 81, Mann Frank 80), Dr. Patel (Ärztin); Pietro arbeitet einige Wochen in einem Büro in Chicago.
Lies in den Lektionen nach, was über sie gesagt wird, und widersprich dem nicht.

Qualität: Du bist ein strenger Muttersprachler der Lernsprache und ein deutschsprachiger Lektor. Jeder Satz muss grammatisch richtig, natürlich und stufengerecht sein; jede Übersetzung genau und natürlich. Akzente und ¿ ¡ im Spanischen vollständig. Prüfe am Ende alles noch einmal Zeile für Zeile.

Speichere deine Datei NUR unter dem unten genannten Pfad im Notizordner (nicht im Projekt). Prüfe sie mit
`cd /home/user/lingua-viva && python3 tests/extra_test.py <deine-datei>`: 0 Fehler nötig, Hinweise möglichst 0. Ändere keine Dateien im Projekt, kein git.

Rückmeldung kurz auf Deutsch: was die Datei enthält (Liste der Titel), Prüfergebnis, und wo du unsicher bist.
