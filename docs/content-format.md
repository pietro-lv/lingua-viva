# Lektionsformat (Kursinhalte als JSON)

Jede Lektion ist eine Datei `content/<sprache>/<stufe>-<nr>.json`, zum Beispiel `content/es/a1-02.json` oder `content/en/a1-02.json`. Die Kursübersicht steht in `content/<sprache>/course.json`. Die App lädt diese Dateien beim Start (offline aus dem Speicher des Service Workers).

Verbindliche Regeln für alle Inhalte (siehe auch CLAUDE.md):

- Erklärsprache Deutsch in Schweizer Rechtschreibung (ss statt ß), einfach, ohne unnötige Fachbegriffe. Pietro wird geduzt.
- Spanisch: lateinamerikanisch (ustedes, kein vosotros; Wortschatz aus Mexiko/allgemein Lateinamerika, z. B. «el carro», «el celular», «el jugo»; Formen aus Spanien höchstens als Hinweis). Englisch: amerikanisch (Schreibung «color», «center»; Wörter «check», «apartment», «cell phone»; britische Formen gelten als richtig und dürfen in `answers` stehen).
- **Unter jedem fremdsprachigen Satz oder Wort steht die deutsche Übersetzung**: Dialog (`de`), Wörter (`de`), Beispielsätze (`exde`), Grammatik-Beispiele (in Klammern oder Tabellenspalte), Übungen (`de`, `optsDe`). Ausnahme: Wo die Übersetzung die Lösung verraten würde, zeigt die App sie erst nach dem Antworten (das regelt die App selbst; die Übersetzung muss trotzdem in den Daten stehen).
- Inhalte selbst schreiben, nichts von Babbel, Rosetta Stone oder anderen Anbietern übernehmen.
- Grammatik und Wortschatz passend zur Stufe (GER, Companion Volume 2020; Spanisch nach Plan Curricular des Instituto Cervantes, Englisch nach English Profile). Nur bereits eingeführte oder in dieser Lektion neue Strukturen verwenden.
- Personen: Pietro (Lernender, aus der Schweiz) und wiederkehrende Figuren. Spanisch: Ana (Ciudad de México), Carlos (Bogotá), Lucía (Lima), Señora López (ältere Nachbarin). Englisch: Emma (Chicago), Jake (Seattle), Mrs. Miller (ältere Nachbarin), Dr. Patel. Orte in Lateinamerika bzw. den USA.
- Nichts Politisches, Religiöses oder Anstössiges.

## Felder einer Lektion

```json
{
 "id": "es-a1-02",            // <sprache>-<stufe>-<nr zweistellig>, nie ändern (Lernstand hängt daran)
 "lang": "es",                // "es" oder "en"
 "level": "A1",
 "nr": 2,
 "title": "Presentarse",      // Titel in der Lernsprache
 "de": "Sich vorstellen",     // deutscher Titel
 "minutes": 14,               // 10 bis 15
 "can": ["Kann sich mit Namen, Herkunft und Wohnort vorstellen.", "..."],   // 3–4 Kann-Beschreibungen nach GER, deutsch
 "goal": "Du kannst ...",     // ein Satz, Du-Form
 "intro": "Pietro ist in Bogotá und ...",   // 1–2 Sätze Situation, deutsch
 "photo": "intro",            // optional: Foto-Kennung für das Titelbild der Lektion, sonst Themensymbol
 "dialog": [ {"who": "Carlos", "text": "¡Hola! Me llamo Carlos.", "de": "Hallo! Ich heisse Carlos."} ],   // 6–10 Zeilen
 "words": [ ... ],            // 12–14 Einträge, siehe unten
 "grammar": "<h2>...</h2><p>...</p><table>...</table>",   // HTML, 2–3 Abschnitte
 "tags": {"ser": ["ser", "soy, eres, es: Herkunft, Name, Beruf."]},       // neue Fehlerkategorien dieser Lektion: [Titel, Tipp]
 "tasks": [ ... ]             // 14–16 Übungen, mindestens 7 verschiedene Typen
}
```

### Wörter (`words`)

```json
{"id": "es-la-madre", "text": "la madre", "de": "die Mutter", "type": "Substantiv", "gender": "f", "plural": "las madres",
 "note": "In Lateinamerika sagt man liebevoll oft «mamá».", "ex": "Mi madre vive en Lima.", "exde": "Meine Mutter lebt in Lima.",
 "emoji": "👩", "photoHint": "mother and adult daughter walking in park"}
```

- `id`: `<sprache>-<wort-ohne-akzente-mit-bindestrichen>`, eindeutig im ganzen Kurs. Nie ändern.
- `text`: spanische Substantive immer mit Artikel (el/la/los/las); englische Substantive ohne Artikel, Verben mit «to» nur in `de`-Erklärungen, nicht in `text`.
- `type`: Substantiv, Verb, Adjektiv, Adverb, Pronomen, Präposition, Zahl, Wendung, Frage, Gruss.
- `gender` (nur Spanisch, nur Substantive): "m" oder "f". `plural`: optional.
- `note`: Aussprache- oder Gebrauchshinweis, deutsch, kurz.
- `ex` / `exde`: Beispielsatz in der Lernsprache und deutsche Übersetzung. Natürlich und alltagsnah.
- `emoji`: ein passendes Emoji als Bild-Ersatz (Pflicht).
- `photoHint`: kurze englische Suchbeschreibung für ein Foto auf Wikimedia Commons, nur bei gut fotografierbaren Dingen, Orten, Szenen (keine erkennbaren Personen in privaten Situationen); bei abstrakten Wörtern weglassen.
- `photo`: Kennung des gewählten Fotos in `assets/photos/` (wird beim Auswählen der Fotos gesetzt, nicht beim Schreiben). Gleiche Gegenstände in Spanisch und Englisch teilen sich ein Foto.
- `pic`: optional, Kennung einer eigenen Zeichnung aus `js/pics.js` (nur Lektion 1). Bildreihenfolge in der App: Foto (`photo`), Zeichnung (`pic`), Emoji (`emoji`).

### Übungen (`tasks`)

Gemeinsame Felder: `id` (in der Lektion eindeutig, z. B. "t1"), `type`, `tag` (Fehlerkategorie), `words` (geübte Wort-IDs, für die Wiederholung), `q` (deutsche Anweisung), `explain` (deutsche Erklärung, die nach dem Antworten erscheint; bei falscher Antwort erklärt sie, warum).

| Typ | Felder | Zweck |
|---|---|---|
| `mc` | `opts` (Liste), `a` (Index der richtigen), `optsDe` (Pflicht, wenn `opts` in der Lernsprache) | Auswahl |
| `match` | `pairs`: 4–5 Paare `[Lernsprache, Deutsch]` | Zuordnen |
| `gap` | `before`, `after` (Lernsprache), `de` (ganzer Satz deutsch), `answers` (Liste gültiger Lösungen), `wrongs` | Lückentext |
| `order` | `tokens` (Satzteile, gern 1 überzähliges Ablenkwort), `answers` (gültige Sätze), `de` (deutscher Satz) | Satzbau |
| `translate` | `de` = Ausgangssatz; ohne `toDe`: Ausgangssatz deutsch, `answers` in der Lernsprache. Mit `"toDe": true`: Ausgangssatz in der Lernsprache, `answers` deutsch | Übersetzen, Wörter selbst eingeben |
| `listen` | `say` (Text der Aufnahme), `opts` (Lernsprache), `optsDe`, `a` | Hörverständnis |
| `pic` | `say`, `opts` (Wort-IDs mit Bild), `a`, optional `"audio": true` (Text versteckt) | Bild wählen |
| `reply` | `context`: 1–3 Zeilen `{who, text, de}`, `opts` (mögliche Antworten, Lernsprache), `optsDe`, `a` | Dialog vervollständigen |
| `error` | `tokens` (Satz als Wörter, genau eines falsch), `a` (Index des falschen Worts), `fix` (richtiges Wort), `de` (deutsche Übersetzung des richtigen Satzes) | Fehler erkennen |

- `answers`: alle sprachlich richtigen Varianten aufzählen (mit/ohne Pronomen, Kurzform/Langform, «¿Qué tal?» neben «¿Cómo estás?»). Gross-/Kleinschreibung, Satzzeichen, ¿ und ¡ sind egal. Fehlende Akzente erkennt die App als Akzentfehler, einen Buchstabendreher als Tippfehler. Englische Kurzformen (I'm = I am, don't = do not) erkennt die App automatisch.
- `wrongs`: typische falsche Antworten (klein, ohne Satzzeichen, ohne Akzente) → Erklärung, warum falsch. Mindestens bei Grammatik-Lücken angeben.
- Verteilung pro Lektion (Richtwert): 2× `mc`, 1× `match`, 2–3× `gap`, 2× `order`, 3× `translate` (davon 1× `toDe`), 1–2× `listen`, 1–2× `pic`, 1× `reply`, 1× `error`.
- Jede neue Vokabel kommt in mindestens einer Übung vor.

## Kursübersicht (`course.json`)

`lang`, `name`, `variant`, `ttsLangs` (bevorzugte iOS-Stimmen), `tags` (Fehlerkategorien des ganzen Kurses), `units`: Liste der Themenkarten mit `level`, `nr`, `title`, `de`, `icon`, `color`, `lesson` (Lektions-ID). Eine Einheit ohne Lektionsdatei erscheint als «folgt».
