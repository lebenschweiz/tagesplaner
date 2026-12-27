# Mein Tagesplaner

Tages- und Wochenplaner nach dem Vorbild eines Papier-Planers – als Web-App fürs Handy und den Computer.

## Was die App kann

**Tag**
- Die Tagesseite ist nach Tageszeit in drei Bereiche geteilt, jeder mit eigener Farbe und über die Sprungleiste oben erreichbar: **Ausrichten** (Fokus, Fortschritt, Ziele, Dankbarkeit), **Durch den Tag** (Zeitplan, Aufgaben, Termine, Gewohnheiten) und **Festhalten** (Reflexion, Körper, Gedanken).
- Fortschritt auf einen Blick: Plan umgesetzt, Aufgaben, getrackte Zeit und Gewohnheiten als Balken
- Ich bin dankbar für · Ich freue mich auf · Meine Affirmationen
- Tages-Fokus („Das Kuchenstück“) zum Abhaken, mit Hinweis auf die Wochenziele
- To-do-Liste: Sahnehaube (2), Kirschen obendrauf (4), weitere To-dos (beliebig viele), To-relax-Liste
- Gewohnheiten des Tages direkt abhaken (kommen aus der Wochenplanung)
- Termine & Notizen, Gedanken, Ideen & Erfolge
- **Zeitplan im 15-Minuten-Takt: Spalte „Geplant“ und „Gemacht“**
  - **Eigene Bereiche**: Mit „+“ im Kopf des Zeitplans weitere Spalten neben Geplant und Gemacht anlegen (z. B. Energie, Ort, Notiz). Ein Tipp auf den Namen klappt die Spalte auf und zu (zugeklappt zeigt ein Balken, wo etwas eingetragen ist), ✎ benennt um oder löscht (mit „Rückgängig“). Die Bereiche und ob sie auf- oder zugeklappt sind, werden im Konto gespeichert und gelten auf allen Geräten.
  - Zeitraum frei wählbar (Standard 05:15 – 20:30): „von/bis“ oder „1 Stunde früher/später“. Gilt für den Tag und als Vorgabe für neue Tage; Einträge außerhalb bleiben erhalten.
  - **Pausen**: Zeilen markieren → „Pause“. Pausen werden schraffiert, getrennt gezählt und nicht als verpasst markiert.
  - Gleiche Einträge hintereinander erscheinen als ein Block mit Dauer; Gemacht ist grün (wie geplant) oder orange (anders gemacht)
  - ✓ übernimmt den Plan als gemacht; vergangene, nicht eingetragene Blöcke sind gestrichelt umrandet
  - eine rote Linie zeigt die aktuelle Uhrzeit, „Jetzt“ springt hin; die Bedienhilfe liegt hinter dem „?“
  - **Auslastung**: Zeit und Anteil pro Eintrag, getrennt für Geplant und Gemacht. Bei „Thema: Detail“ zählt nur der Teil vor dem ersten Doppelpunkt („Cocktail: Video“ und „Cocktail: Mail“ → „Cocktail“).
- Tages-Reflexion: Stimmung, Fitness & Gesundheit (Gewicht, Training), Mahlzeiten, Wasser (8 Gläser), Selbsteinschätzung 1–10

- **Ziele & Etappen** des Tages: Tagesziele anlegen (optional zu einem Wochen-, Monats- oder Jahresziel) und abhaken, mit Restzeit
- Alle Karten lassen sich auf- und zuklappen (in der Wochenansicht auch „Alle Bereiche auf / Alle zu“); der Zustand bleibt in diesem Browser gespeichert.

**1 %-Kurs** – auf der Tagesseite unter „Ausrichten“
- **Tageswert 0–100** aus Gewohnheiten (30), Aufgaben inkl. Fokus (30), Selbsteinschätzung (20) und Erfolgsjournal (20). Fehlt ein Teil an einem Tag, zählen die anderen entsprechend mehr; Tage ohne Eintrag zählen nicht.
- **Kurs**: Schnitt der letzten 7 Tage im Vergleich zu den 30 Tagen davor. Grün ab +1 % („Auf Kurs“), gelb bis −5 % („Gehalten“), darunter orange („Schwächer“). Dazu das 1 %-Ziel für den 7-Tage-Schnitt.
- **Serie**: Tage in Folge mit Eintrag. Fehlen gestern und vorgestern, erinnert die App an „nie zweimal auslassen“.
- Verlauf der letzten 37 Tage als Balken, die letzten 7 hervorgehoben, gestrichelt der Schnitt davor.

**Erfolgsjournal** – unter „Festhalten“: jeden Abend 5 Erfolge, auch kleine.

**Rückblick** – eigener Reiter neben „Ziele“
- Woche, Monat oder Jahr wählen und mit ‹ › blättern; alles im Vergleich zur Vorwoche, zum Vormonat bzw. Vorjahr.
- Kacheln: Ø Tageswert, erfasste Tage, notierte Erfolge, erreichte Ziele (davon A).
- Tageswert-Verlauf: ein Balken pro Tag (im Jahr: Schnitt pro Woche); ein Tipp auf einen Balken öffnet den Tag.
- Lebensbereiche: Zeit aus „Gemacht“, To-dos und Lebensrad-Schnitt pro Bereich mit Trendpfeilen, dazu ein Fokus-Vorschlag für den schwächsten Bereich.
- Gewohnheiten (Quote pro Gewohnheit), Ziele (erreicht, offene A-Ziele, überfällig) und alle Erfolge des Zeitraums.
- **Finanzen aus dem Finanz Cockpit** (nur lesen): Einnahmen, Ausgaben, Sparquote, Gespart (Kategorie «Sparen») und Vermögen ohne Hypotheken, jeweils im Vergleich zum Zeitraum davor. „Finanz Cockpit verbinden“ meldet einmal mit Google im Firebase-Projekt des Finanz Cockpits an (eigene Anmeldung, bleibt gespeichert). Die Finanzdaten werden nur im Browser gelesen und nicht im Tagesplaner gespeichert. Transfers zwischen eigenen Konten zählen wie im Finanz Cockpit nicht; zusätzliche Stichwörter (z. B. Namen der Kontoinhaber) trägst du unter „Einstellungen und Hinweise“ ein, sie liegen privat unter `meta/finance`.
- „Mein Rückblick“: drei Fragen zum Ausfüllen, automatisch gespeichert unter `meta/review-<woche|monat|jahr>-<zeitraum>`.

**Ziele**
- Priorität **A, B oder C**: A-Ziele sind die wenigen, die am meisten bewirken, und stehen oben. Etappen übernehmen die Priorität ihres Ziels; auf der Tages- und Wochenseite steht sie als Abzeichen vor dem Ziel.
- Jahres-, Monats-, Wochen- und Tagesziele mit Frist („erreichen bis“). Die Frist schlägt das Ende des Zeitraums vor und ist frei änderbar.
- „+ Etappe“ teilt ein Ziel auf: Jahr → Monate → Wochen → Tage. Etappen können nicht später fällig sein als ihr Ziel.
- Restzeit pro Ziel („noch 3 Wochen, 2 Tage“, „heute fällig“, „seit 2 Tagen überfällig“), Fortschritt der Etappen und verstrichene Zeit.
- Filter Offen / Alle / Erreicht.

**Wie in Excel**
- **Autovervollständigung**: Beim Tippen wird ein früherer Eintrag vorgeschlagen und markiert ergänzt – Enter/Tab übernimmt, weitertippen überschreibt. Auf dem Handy erscheinen die Vorschläge als Liste.
- **Ausfüllkästchen**: Das kleine Quadrat am aktiven Feld nach unten ziehen füllt die Zeilen darunter aus.
- **Mehrere Zeilen markieren**: Auf die Uhrzeit klicken und ziehen (oder Shift-Klick; auf dem Handy zwei Uhrzeiten antippen). Dann: Plan ausfüllen, Plan → Gemacht, Kopieren, Einfügen, Leeren. `Strg+C`, `Strg+D` funktionieren auch.
- **Einfügen aus Excel/Notizen**: Mehrere Zeilen einfügen verteilt sie untereinander (Tab trennt Geplant/Gemacht).
- **Tag vorbereiten** (Menü oben rechts): Zeitplan von gestern, Zeitplan vom letzten gleichen Wochentag, offene To-dos von gestern, gestern Gemachtes als Plan.
- **Timer** (⏱ oben rechts): 15, 25 oder 30 Minuten, eine eigene Dauer oder direkt ein geplanter Block aus dem Zeitplan („Als Nächstes · 09:00–09:45 · Deep Work“ startet 45 Minuten, „Jetzt“ läuft bis zum Ende des aktuellen Blocks). Pause, +5 Min und Stopp. Bei Ablauf kommt eine Browser-Benachrichtigung und ein Ton; der Timer läuft auch nach dem Neuladen weiter. Auf dem Handy klingelt er nur, solange die Seite geöffnet ist.
- **Vorlagen**: Einen Zeitplan als Vorlage speichern (z. B. „Arbeitstag“) und an anderen Tagen einfügen.
- Jede dieser Aktionen lässt sich mit „Rückgängig“ zurücknehmen.

**Gmail** (nach Google-Anmeldung)
- Mails direkt im Tagesplaner: Ungelesen, Markiert, Heute, Wichtig
- „+ To-do“ übernimmt den Betreff in die To-dos, „+ Zeitplan“ setzt ihn in den nächsten freien Zeitblock (ab jetzt oder ab der markierten Zeile)
- Nur Lesezugriff. Mails werden nicht gespeichert – nur was du selbst übernimmst. Die Verbindung gilt jeweils ca. 1 Stunde, danach „Neu verbinden“.

**Google Kalender** (nach Google-Anmeldung)
- „Kalender verbinden“ holt die Termine des Tages aus allen Kalendern, die in Google Kalender sichtbar sind.
- Termine werden automatisch als Blöcke in „Geplant“ eingetragen (📅 vor dem Titel), auf 15 Minuten gerundet. Ganztägige Termine landen unter „Termine & Notizen“. Abgelehnte Termine werden übersprungen.
- Es wird nie überschrieben: belegte Zeilen und Pausen bleiben, „Gemacht“ wird nicht angefasst. Einen eingetragenen Block kannst du löschen, er kommt nicht wieder.
- Wird ein Termin verschoben oder abgesagt, wandert bzw. verschwindet sein Block beim nächsten Abgleich – solange du ihn nicht geändert hast.
- Automatisch nur für heute und kommende Tage (abschaltbar); für vergangene Tage „Alle eintragen“ oder „+ Zeitplan“ pro Termin.
- Nur Lesezugriff, im Kalender wird nichts geändert. Eine Verbindung gilt für Gmail und Kalender zusammen, jeweils ca. 1 Stunde; danach „Neu verbinden“.

**Lebensbereiche**
- Jeder Zeitblock und jedes To-do gehört zu einem von fünf Bereichen: Körper & Gesundheit, Arbeit & Leistung, Soziales Netzwerk, Materielle Sicherheit, Werte & Sinn.
- Die App erkennt den Bereich anhand von Stichwörtern („Sport“ → Körper, „Rechnungen“ → Materielles, „Mama anrufen“ → Soziales). Gestrichelt = automatisch erkannt.
- Ein Tipp auf den Bereich ändert die Zuordnung; sie gilt für diesen Eintrag an allen Tagen („Cocktail: Video“ zählt wie „Cocktail“).
- Tag: Zeit (gemacht/geplant) und To-dos pro Bereich, farbiger Streifen im Zeitplan, Hinweis auf Bereiche ohne Zeit.
- Woche: Stunden pro Bereich und Tag mit Anteil, dazu das Lebensrad: Zufriedenheit 1–10 pro Bereich im Vergleich zum Anteil der Zeit.

**To do's (Asana)** – eigener Reiter oben neben „Ziele“
- Zeigt „Meine Aufgaben“ aus Asana wie in Asana: **Board** mit einer Spalte pro Asana-Bereich (auch leere, in Asana-Reihenfolge, mit Anzahl) oder **Liste** mit aufklappbaren Bereichen und den Spalten Fälligkeitsdatum und Projekte
- Karten mit Projekt-Etiketten in den Asana-Farben und Fälligkeit (überfällig rot, heute/morgen grün)
- Abhaken hakt die Aufgabe in Asana ab (nochmal tippen macht sie wieder offen); „+ Aufgabe hinzufügen“ legt sie direkt im jeweiligen Asana-Bereich an
- Verschieben wie in Asana: Karte (bzw. Zeile in der Liste) in einen anderen Bereich oder an eine andere Stelle ziehen – wird in Asana gespeichert. Auf dem Handy kurz gedrückt halten, dann ziehen.
- „+ Tag“ übernimmt eine Aufgabe in die Aufgaben des gewählten Tages, „+ Zeitplan“ in den nächsten freien Zeitblock
- Lädt beim Start und wenn du nach mehr als 5 Minuten zurückkehrst neu; Liste oder Board merkt sich die App

**Gedanken** – eigener Reiter oben, Journal mit KI-Auswertung
- Über den Tag Gedanken 💭, Ideen 💡, Rückmeldungen 💬 und Erkenntnisse ✨ festhalten; Datum und Uhrzeit kommen automatisch dazu. `#Stichworte` werden hervorgehoben und lassen sich suchen.
- Durchsehen nach Zeitraum (Heute, 7 Tage, 30 Tage, 3 Monate, 12 Monate oder frei von/bis), nach Art filtern, durchsuchen, bearbeiten, löschen (mit „Rückgängig“).
- Auf Wunsch kommen die Notizen „Gedanken, Ideen & Erfolge“ der Tagesseite dazu, so zählen auch frühere Tage für den Jahresrückblick.
- **KI-Auswertung** des gewählten Zeitraums mit Claude: Hauptthemen, Ideen-Speicher mit den vielversprechendsten Ideen, Rückmeldungen, Muster & Entwicklung (bei langen Zeiträumen nach Monaten/Quartalen), Erkenntnisse, offene Schleifen, Empfehlungen und Reflexionsfragen, immer mit Datum und Zitat belegt. Optional ein eigener Fokus („Welche Geschäftsideen kamen öfter?“).
- Auswertungen werden gespeichert und sind unter „Frühere Auswertungen“ wieder abrufbar.
- Ohne Schlüssel: „Prompt kopieren“ legt Auswertungs-Prompt und Einträge in die Zwischenablage, zum Einfügen in claude.ai. Den Prompt selbst zeigt „Prompt ansehen“ (steht in [`js/insights.js`](js/insights.js)).

**Woche**
- Gewohnheits-Tracker: beliebig viele Gewohnheiten × 7 Tage („+ Gewohnheit hinzufügen“, mit × entfernen), Namen werden in die nächste Woche übernommen
- Ziele & Etappen der Woche: Wochenziele zu Monats-/Jahreszielen anlegen, Tagesziele der Woche, übergeordnete Ziele mit Restzeit
- Wochen-Fokus: Ziel 1 und Ziel 2 mit je 3 Schritten
- Wochenübersicht: Fokus, To-dos, Plan umgesetzt, getrackte Stunden, Gewohnheiten, Stimmung, Selbsteinschätzung, Wasser, Fitness – pro Tag
- Zeitraster der Woche (geplant/gemacht als Mini-Kalender)
- Selbst-Reflexion: Sinn & Motivation (1–10), Erfolge & Fortschritte

**Speichern**
- Mit **Google-Anmeldung**: alles automatisch in der Cloud (Firebase), auf allen Geräten, funktioniert auch offline und synchronisiert später.
- Ohne Konto: nur im Browser dieses Geräts.
- Export/Import aller Daten als JSON (Menü oben rechts).

## Online stellen (GitHub Pages)

1. Repository → **Settings → Pages** → Source: *Deploy from a branch*, Branch `main`, Ordner `/ (root)` → Save.
2. Nach ca. 1 Minute läuft die App unter `https://lebenschweiz.github.io/tagesplaner/`.

## Google-Anmeldung einrichten (einmalig, ca. 10 Minuten, kostenlos)

1. <https://console.firebase.google.com> → **Projekt hinzufügen** (z. B. `tagejournal`). Google Analytics kannst du ausschalten.
2. **Build → Authentication → Jetzt starten → Anbieter „Google“** aktivieren, Support-E-Mail wählen, speichern.
3. **Authentication → Einstellungen → Autorisierte Domains → Domain hinzufügen:** `lebenschweiz.github.io`
4. **Build → Firestore Database → Datenbank erstellen** → Standort `eur3 (europe-west)` → *Produktionsmodus*.
5. Im Tab **Regeln** den Inhalt von [`firestore.rules`](firestore.rules) einfügen → **Veröffentlichen**. Damit sieht jede Person nur ihre eigenen Daten.
6. **Projekteinstellungen (Zahnrad) → Allgemein → Meine Apps → Web-App `</>` hinzufügen** (Hosting nicht nötig). Das angezeigte `firebaseConfig`-Objekt kopieren.
7. In [`js/firebase-config.js`](js/firebase-config.js) `export const firebaseConfig = null;` durch das kopierte Objekt ersetzen und committen.

Die Firebase-Werte sind nicht geheim; geschützt werden die Daten durch die Regeln aus Schritt 5. Der kostenlose Spark-Tarif reicht für den persönlichen Gebrauch bei Weitem.

## Gmail einrichten (einmalig, nach der Google-Anmeldung)

Firebase legt im Hintergrund ein Google-Cloud-Projekt mit demselben Namen an. Dort:

1. <https://console.cloud.google.com/apis/library/gmail.googleapis.com> öffnen, oben dein Firebase-Projekt wählen → **Aktivieren**.
2. **APIs & Dienste → OAuth-Zustimmungsbildschirm** (heißt teils „Google Auth Platform“):
   - Zielgruppe: **Extern**, Status **Test** lassen.
   - **Testnutzer:** deine Gmail-Adresse hinzufügen.
   - **Datenzugriff → Bereiche hinzufügen:** `https://www.googleapis.com/auth/gmail.readonly`.
3. In der App im Gmail-Feld **„Gmail verbinden“** tippen. Google zeigt „Diese App wurde nicht von Google überprüft“ → **Weiter** (es ist deine eigene App) → Lesezugriff erlauben.

Solange die App im Status „Test“ ist, können nur die eingetragenen Testnutzer Gmail verbinden – genau richtig für den persönlichen Gebrauch.

## Google Kalender einrichten (einmalig, nach der Google-Anmeldung)

Im selben Google-Cloud-Projekt wie bei Gmail:

1. <https://console.cloud.google.com/apis/library/calendar-json.googleapis.com> öffnen, oben dein Firebase-Projekt (`tagejournal`) wählen → **Aktivieren**.
2. **APIs & Dienste → OAuth-Zustimmungsbildschirm** („Google Auth Platform“) → **Datenzugriff → Bereiche hinzufügen:** `https://www.googleapis.com/auth/calendar.readonly` → Aktualisieren → Speichern. Deine Adresse muss unter **Zielgruppe → Testnutzer** stehen (wie bei Gmail).
3. In der App unter „Termine & Notizen“ → **Google Kalender** → **„Kalender verbinden“**. Im Google-Fenster bei „nicht überprüft“ → **Weiter**, dann **beide Häkchen** (Gmail und Kalender) setzen → Weiter.

Kommt „Google erlaubt den Zugriff noch nicht“, fehlt meist Schritt 1 (die API braucht nach dem Aktivieren ein paar Minuten) oder beim Verbinden wurde das Kalender-Häkchen nicht gesetzt – dann „Erneut verbinden“.

## Asana verbinden (einmalig, 1 Minute)

1. <https://app.asana.com/0/my-apps> öffnen → **Neuer Zugriffstoken** (Personal access token) → Name z. B. „Tagesplaner“ → Schlüssel kopieren.
2. In der App im Reiter **To do's** einfügen → **Asana verbinden**.

Wo der Schlüssel liegt:
- Immer in diesem Browser (localStorage), damit die Liste sofort lädt.
- Mit Google-Anmeldung und Häkchen „Auf allen meinen Geräten verwenden“ zusätzlich in deinem Konto unter `users/<deine-id>/secrets/asana`. Die Firestore-Regeln erlauben nur dir selbst den Zugriff; der Bereich `secrets` wird beim Daten-Export nicht mitgenommen.
- Der Schlüssel geht nur direkt an `app.asana.com`, an keinen anderen Server.

„Trennen“ löscht ihn auf dem Gerät und im Konto. Ganz ungültig machst du ihn in Asana unter „Meine Apps“ → Token widerrufen. Ein Asana-Zugriffstoken hat dieselben Rechte wie du in Asana; die App nutzt davon nur Lesen, Abhaken, Verschieben und Anlegen eigener Aufgaben.

## KI-Auswertung einrichten (optional, 2 Minuten)

Ohne Einrichtung funktioniert „Prompt kopieren“. Für „Auswerten“ direkt in der App:

1. <https://console.anthropic.com> → anmelden → **Billing**: etwas Guthaben laden (z. B. 5 US-Dollar).
2. **Settings → API Keys → Create Key**, Name z. B. „Tagesplaner“ → Schlüssel kopieren (beginnt mit `sk-ant-`).
3. In der App im Reiter **Gedanken** → **KI-Zugang (Claude)** einfügen → **Speichern**.

Wo der Schlüssel liegt und wohin die Daten gehen:
- Im Browser (localStorage) und mit Häkchen „Auf allen meinen Geräten verwenden“ zusätzlich unter `users/<deine-id>/secrets/anthropic` (nur für dich lesbar, nicht im Export).
- Die Einträge des gewählten Zeitraums gehen nur beim Tippen auf „Auswerten“ direkt an `api.anthropic.com` (Modell Claude Opus 5.5), an keinen anderen Server.
- Kosten: ca. 4 US-Dollar pro Million Tokens Eingabe. Ein Jahr mit fünf kurzen Einträgen pro Tag sind rund 100 000 Tokens, also etwa 0.50 bis 1 US-Dollar pro Auswertung. Die App zeigt vorher eine Schätzung.
- „Schlüssel entfernen“ löscht ihn auf dem Gerät und im Konto; ganz ungültig machst du ihn in der Anthropic Console.

## Lokal ausprobieren

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

Für die Google-Anmeldung lokal zusätzlich `localhost` als autorisierte Domain eintragen (ist meist schon vorhanden).

## Aufbau

- `index.html` – Seitenstruktur
- `css/style.css` – Gestaltung (hell/dunkel automatisch)
- `js/app.js` – Tag, Woche, Kopieren/Ausfüllen, Übersicht
- `js/quotes.js` – Satz des Tages: rund 690 Sprüche, jeden Tag ein anderer (Wiederholung erst nach knapp 2 Jahren)
- `js/autocomplete.js` – Excel-artige Vorschläge
- `js/goals.js` – Ziele mit Etappen, Fristen und Priorität A/B/C
- `js/finance.js` – Finanz Cockpit lesen (zweites Firebase-Projekt) und Kennzahlen pro Zeitraum
- `js/review.js` – Reiter Rückblick: Kennzahlen pro Zeitraum, Vergleich, eigener Rückblick
- `js/score.js` – 1 %-Tageswert, Kurs (7 Tage gegen 30 Tage davor), Serie und Verlaufsgrafik
- `js/timer.js` – Timer mit Vorgaben und geplanten Blöcken, Benachrichtigung und Ton bei Ablauf
- `js/gmail.js` – Gmail lesen (Liste, Betreff, Absender)
- `js/asana.js` – Asana: Meine Aufgaben mit Bereichen lesen, abhaken, neue Aufgaben anlegen
- `js/gcal.js` – Google Kalender lesen (Termine eines Tages)
- `js/journal.js` – Gedanken-Journal: Erfassen, Zeitraum, Suche, gespeicherte Auswertungen
- `js/insights.js` – KI-Auswertung: der Auswertungs-Prompt und der Aufruf von Claude
- `js/store.js` – Speicher (Firestore oder localStorage)
- `js/firebase-config.js` – deine Firebase-Konfiguration
- `firestore.rules` – Zugriffsregeln für die Datenbank
