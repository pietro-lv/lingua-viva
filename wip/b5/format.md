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
