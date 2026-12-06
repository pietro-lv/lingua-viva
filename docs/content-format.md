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

## Gespräche (`content/<sprache>/talk.json`)

Verzweigte Gespräche für den Gesprächstrainer (Konversation). Pietro spricht mit einer Figur; bei jedem Schritt wählt er aus 2 bis 4 Antworten. Mehrere Antworten können passen und führen dann auf verschiedene Wege. Unpassende Antworten (`bad`) zeigen eine Erklärung, und Pietro wählt neu.

```json
{
 "scenes": [
  {
   "id": "es-talk-01",              // <sprache>-talk-<nr>, nie ändern
   "level": "A1",
   "after": "es-a1-02",             // empfohlen nach dieser Lektion (nur Hinweis, nichts wird gesperrt)
   "title": "En la fiesta",         // Titel in der Lernsprache
   "de": "Auf dem Fest",             // deutscher Titel
   "icon": "chat",                  // Themensymbol aus UNIT_ICON (js/pics.js), eines von: hola, badge, numbers, house, clock, mug, ball, avocado, bag, plate, suitcase, key, plane, brief, heart, plaster, smile, phone, chat, buoy, guitar
   "intro": "Pietro ist auf einem Fest in Bogotá und lernt Carlos kennen.",   // deutsch, 1–2 Sätze
   "goal": "Stell dich vor und frag Carlos, woher er kommt.",               // deutsch, Du-Form
   "start": "n1",
   "nodes": {
    "n1": {
     "who": "Carlos", "text": "¡Hola! ¿Cómo te llamas?", "de": "Hallo! Wie heisst du?",
     "opts": [
      {"text": "Me llamo Pietro. ¿Y tú?", "de": "Ich heisse Pietro. Und du?", "next": "n2"},
      {"text": "Soy Pietro, mucho gusto.", "de": "Ich bin Pietro, freut mich.", "next": "n3", "note": "Auch gut: «mucho gusto» ist höflich."},
      {"text": "Tengo cuarenta años.", "de": "Ich bin vierzig Jahre alt.", "bad": "Carlos fragt nach deinem Namen, nicht nach deinem Alter."}
     ]
    },
    "n2": { "who": "Carlos", "text": "...", "de": "...", "opts": [ ... ] },
    "end": { "who": "Carlos", "text": "¡Hasta luego, Pietro!", "de": "Bis später, Pietro!", "end": true }
   }
  }
 ]
}
```

Regeln:
- Jede Szene hat 5 bis 9 Schritte bis zum Ende auf jedem Weg und mindestens eine echte Verzweigung (zwei passende Antworten mit verschiedenem `next`). Jeder Knoten ist erreichbar, jeder Weg endet in einem Knoten mit `"end": true`. Keine Kreise.
- Jede Antwort hat entweder `next` (passt) oder `bad` (passt nicht, deutsche Erklärung). Pro Knoten mindestens eine passende und höchstens zwei unpassende Antworten; unpassende sind sprachlich richtig, aber inhaltlich oder in der Höflichkeit unpassend (nicht einfach Grammatikfehler).
- `note` (optional, nur bei passenden Antworten): kurzer Tipp auf Deutsch.
- Deutsche Übersetzung in `de` bei jedem Satz und jeder Antwort. Die App zeigt die Übersetzung der Antworten erst nach der Wahl.
- Stufe: nur Wortschatz und Grammatik aus den Lektionen bis `after` (Neues nur selten und dann im Satz klar).

## Hörverständnis (`content/<sprache>/listen.json`)

Kurze Hörtexte mit Fragen. Die App spielt die Zeilen nacheinander ab (Tonaufnahmen, sonst iOS-Stimme). Der Text ist erst nach dem Beantworten sichtbar, mit Übersetzung.

```json
{
 "items": [
  {
   "id": "es-hv-01", "level": "A1", "after": "es-a1-01",
   "title": "Un saludo en la calle", "de": "Ein Gruss auf der Strasse",
   "intro": "Pietro trifft am Morgen Señora López.",          // deutsch: Situation, verrät die Antworten nicht
   "lines": [ {"who": "Señora López", "text": "¡Buenos días, Pietro!", "de": "Guten Morgen, Pietro!"} ],   // 3–8 Zeilen
   "qs": [
    {"q": "Welche Tageszeit ist es?", "opts": ["Morgen", "Nachmittag", "Abend"], "a": 0, "why": "«Buenos días» sagt man am Morgen."}
   ]
  }
 ]
}
```

Regeln: Fragen und Antworten auf Deutsch (es geht ums Verstehen, nicht ums Schreiben), 2 bis 3 Fragen pro Hörtext, je 3 Antworten, genau eine richtig, `why` erklärt kurz mit dem Zitat aus dem Text. Die Fragen sind nur mit dem Hörtext lösbar, nicht durch Raten oder Weltwissen. Zahlen, Uhrzeiten und Preise im Text in Worten schreiben (die Sprachausgabe liest Ziffern nicht immer gut).

## Einstufungstest (`content/<sprache>/placement.json`)

Kurzer Test (etwa 10 Minuten) im Stil der Stufentests, ohne Zertifikat. Die Aufgaben sind nach Stufe geordnet. Die App wertet je Stufe aus: Wer in einer Stufe mindestens 70 % schafft, hat sie erreicht; der Test hört nach der ersten Stufe unter 50 % auf.

```json
{
 "items": [
  {"id": "p01", "level": "A1", "skill": "wortschatz", "lesson": "es-a1-03",
   "q": "¿Cuántos años ___?", "de": "Wie alt bist du?",                 // Satz in der Lernsprache, Lücke ___ (optional); de = Übersetzung des richtigen Satzes, erst nach der Antwort sichtbar
   "opts": ["tienes", "eres", "estás"], "optsDe": ["hast", "bist", "bist (Zustand)"], "a": 0,
   "say": "",                                                          // optional: Hörtext (skill hoeren), dann wird q als Frage gezeigt
   "why": "Alter mit «tener»: tengo, tienes, tiene."}
 ]
}
```

Regeln: 32 Aufgaben, je 8 für A1, A2, B1 und B2 (Grammatik, Wortschatz, Lesen, Hören gemischt; mindestens 2 Höraufgaben pro Stufe). A1-Aufgaben haben `lesson` (die Lektion, die das Thema behandelt), damit die App eine Startlektion empfehlen kann. Genau eine Antwort richtig, Ablenker eindeutig falsch. Stufe nach GER, Spanisch nach Plan Curricular des Instituto Cervantes, Englisch nach English Profile.
