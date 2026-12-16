#!/usr/bin/env node
// Builds the MensaPlan board on GitHub: labels, milestones with due dates, one issue per card,
// "blocked by" links between the issues and a project with the five columns.
//
//   node kanban-nach-github.mjs OWNER/REPO            create everything
//   node kanban-nach-github.mjs OWNER/REPO --probe    only show what would be created
//   node kanban-nach-github.mjs OWNER/REPO --ohne-board   issues and milestones only
//
// Needs Node 18 or newer and the GitHub CLI (gh), logged in with access to the repository.
// The project needs the token scope "project": gh auth refresh -s project
// Running it again is safe: whatever already exists is left as it is.

import { execFileSync } from 'node:child_process';

const DATA = {
 "title": "MensaPlan Kanban",
 "labels": [
  {
   "name": "Entscheidung",
   "color": "FBE79A",
   "text": "Das Team legt etwas fest, gebaut wird hier nichts"
  },
  {
   "name": "Soll",
   "color": "C5DED2",
   "text": "Fällt bei Zeitnot zuerst weg"
  },
  {
   "name": "von Hand",
   "color": "DDE4DE",
   "text": "Macht ein Mensch, kein Auftrag für die KI"
  }
 ],
 "columns": [
  {
   "name": "Später",
   "color": "GRAY",
   "text": "Noch nicht dran."
  },
  {
   "name": "Bereit",
   "was": "Todo",
   "color": "BLUE",
   "text": "Die Vorgänger sind fertig."
  },
  {
   "name": "In Arbeit",
   "was": "In Progress",
   "color": "YELLOW",
   "text": "Auf der Karte steht, wer sie macht."
  },
  {
   "name": "Prüfung",
   "color": "ORANGE",
   "text": "Jemand anderes probiert es aus und liest den Code."
  },
  {
   "name": "Fertig",
   "was": "Done",
   "color": "GREEN",
   "text": "Alle Punkte sind abgehakt."
  }
 ],
 "milestones": [
  {
   "id": "M0",
   "title": "Festlegen und aufsetzen",
   "budget": 6,
   "result": "Die offenen Fragen aus dem Projektansatz sind entschieden. Das leere Projekt läuft.",
   "check": "Nach dem Klonen laufen Build, Lint und Test durch.",
   "due": "2026-12-16"
  },
  {
   "id": "M1",
   "title": "Durchstich",
   "budget": 7,
   "result": "Eine Zutat mit Allergen geht einmal den ganzen Weg bis auf den Speiseplan.",
   "check": "Wir legen eine Zutat mit Milch an. Danach steht Milch im Speiseplan beim Gericht.",
   "due": "2026-12-18"
  },
  {
   "id": "M2",
   "title": "Rezepte, Allergene, Login",
   "budget": 12,
   "result": "Das Personal meldet sich an und pflegt Zutaten und Rezepte. Die Allergene eines Rezepts rechnet das System aus.",
   "check": "Bei allen sechs Gerichten stimmen die berechneten Allergene mit unserer Liste aus den Beispieldaten überein.",
   "due": "2027-01-05"
  },
  {
   "id": "M3",
   "title": "Speiseplan und Voranmeldung",
   "budget": 10,
   "result": "Das Personal gibt einen Wochenplan frei. Gäste melden sich ohne Konto an.",
   "check": "Zwei Handys melden sich für dasselbe Gericht an, die Übersicht zeigt zwei. Ein zweiter Tipp im selben Browser zählt nicht doppelt.",
   "due": "2027-01-08"
  },
  {
   "id": "M4",
   "title": "Mengen und Bedarfsliste",
   "budget": 8,
   "result": "Aus den geplanten Portionen werden Zutatenmengen und eine Bedarfsliste für die Woche.",
   "check": "Wir rechnen die Bedarfsliste einer Woche mit dem Taschenrechner nach. Sie stimmt.",
   "due": "2027-01-12"
  },
  {
   "id": "M5",
   "title": "REST-Schnittstelle",
   "budget": 6,
   "result": "Andere Projekte können den freigegebenen Speiseplan als JSON abrufen.",
   "check": "Ein Aufruf mit curl liefert den Plan der aktuellen Woche.",
   "due": "2027-01-14"
  },
  {
   "id": "M6",
   "title": "PDF-Export",
   "budget": 6,
   "result": "Speiseplan und Produktionsbericht gibt es als PDF.",
   "check": "Beide PDF sind einmal auf A4 gedruckt und gut lesbar.",
   "due": "2027-01-18"
  },
  {
   "id": "M7",
   "title": "Vorführung",
   "budget": 8,
   "result": "Der Prototyp lässt sich in zehn Minuten vorführen, ohne dass etwas hängt.",
   "check": "Der Probelauf im Team läuft von Anfang bis Ende durch.",
   "due": "2027-01-27"
  }
 ],
 "cards": [
  {
   "id": "K01",
   "title": "Zugriff für das Mensapersonal festlegen",
   "milestone": "M0",
   "text": "Im Projektansatz steht, dass es keine Benutzerverwaltung gibt. Der Verwaltungsbereich soll trotzdem geschützt sein.\n\nUnser Vorschlag ist ein gemeinsames Passwort für das Personal. Zum Vorzeigen reicht das. Man sieht dann aber nicht, wer etwas geändert hat.\n\nIm Antrag vom 18.11. standen persönliche Konten und Rollen. Die bauen wir nicht, sie sollen aber später dazukommen können. Deshalb fragt der Code nur an einer Stelle ab, wer angemeldet ist und was er darf.",
   "points": [
    "Die Entscheidung steht mit Grund in der Notiz",
    "Wir können erklären, was dabei fehlt",
    "In der Notiz steht, wie später Konten und Rollen dazukommen"
   ],
   "needs": [],
   "hours": 0.5,
   "links": [
    {
     "t": "Next.js: Anleitung zum Login",
     "u": "https://nextjs.org/docs/app/guides/authentication"
    }
   ],
   "labels": [
    "Entscheidung"
   ],
   "column": "Bereit"
  },
  {
   "id": "K02",
   "title": "Schutz vor Mehrfachanmeldungen festlegen",
   "milestone": "M0",
   "text": "Der Browser bekommt bei der ersten Anmeldung einen Cookie mit einer zufälligen Kennung. Unser Vorschlag: Mit einer Kennung kann man sich pro Tag für ein Gericht anmelden.\n\nWer den Cookie löscht oder ein zweites Gerät nimmt, kann sich noch einmal anmelden. Das sagen wir bei der Vorführung offen. Die Zahlen sind eine Schätzung für die Küche und keine Reservierung.\n\nKommen später Konten dazu, bekommt die Voranmeldung eine Spalte für die Nutzer-ID. Die Kennung bleibt für Gäste ohne Konto.",
   "points": [
    "Die Entscheidung steht mit Grund in der Notiz",
    "Die Lücken sind aufgeschrieben"
   ],
   "needs": [],
   "hours": 0.5,
   "links": [],
   "labels": [
    "Entscheidung"
   ],
   "column": "Bereit"
  },
  {
   "id": "K03",
   "title": "Beispieldaten ausdenken",
   "milestone": "M0",
   "text": "Echte Daten aus der Mensa haben wir nicht. Wir denken uns sechs Gerichte mit Zutaten und Mengen aus und dazu einen Speiseplan für eine Woche.\n\nDie Daten sollen auch die schwierigen Fälle zeigen: ein Gericht mit mehreren Allergenen, eines ohne und eine Zutat in Stück statt in Gramm.",
   "points": [
    "Sechs Gerichte mit Zutaten, Mengen und Portionen stehen in einer Datei",
    "Die drei schwierigen Fälle kommen vor",
    "Zu jedem Gericht stehen die Allergene dabei, die herauskommen müssen"
   ],
   "needs": [],
   "hours": 1,
   "links": [],
   "labels": [],
   "column": "Bereit"
  },
  {
   "id": "K04",
   "title": "Projekt aufsetzen",
   "milestone": "M0",
   "text": "Wir nehmen Next.js mit TypeScript. PostgreSQL läuft in Docker. Lint und Tests laufen bei jedem Push. In CLAUDE.md steht für die KI, wie das Projekt aufgebaut ist und was sie nicht darf.\n\nWir nehmen Next.js mindestens in Version 16.5.2. Für den 15.12.2026 war ein Sicherheitsupdate angekündigt und 16.5.2 ist die Version von diesem Tag. Falls wir Prisma nehmen: prisma und @prisma/client beide auf 7.10.1 festlegen. Sonst holt npm bei prisma die Vorabversion 8.\n\nWir sind bis zu sechs Leute. Jede Karte bekommt einen eigenen Branch. In main kommt nur, was jemand anderes geprüft hat.",
   "points": [
    "Nach dem Klonen laufen Build, Lint und Test",
    "CLAUDE.md verbietet Passwörter im Code und gelöschte Tests",
    "Die .env steht in .gitignore",
    "In main kommt nichts ohne Pull Request"
   ],
   "needs": [],
   "hours": 2.5,
   "links": [
    {
     "t": "Next.js: Sicherheitsupdate vom 15.12.2026",
     "u": "https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026"
    }
   ],
   "labels": [],
   "column": "Bereit"
  },
  {
   "id": "K05",
   "title": "Datenmodell zeichnen",
   "milestone": "M0",
   "text": "Wir brauchen Tabellen für Zutat, Allergen, Rezept, Zutat im Rezept mit Menge, Speiseplan, Eintrag im Speiseplan und Voranmeldung. Ein Gericht ist bei uns ein Rezept.\n\nAm Speiseplan steht, ob er ein Entwurf oder freigegeben ist. Am Eintrag stehen der Tag und die geplanten Portionen.\n\nJede Zutat hat genau eine Einheit: Gramm, Milliliter oder Stück. Zwischen den Einheiten rechnen wir nicht um.\n\nBenutzer, Rollen und Feedback aus dem Antrag vom 18.11. bauen wir nicht. Das Modell soll sie später aufnehmen können: als neue Tabellen und höchstens mit einer neuen Spalte an der Voranmeldung.",
   "points": [
    "Das ER-Diagramm liegt im Repository",
    "Ein Gericht aus den Beispieldaten passt vollständig hinein",
    "Pro Kennung und Tag gibt es höchstens eine Voranmeldung",
    "Benutzer, Rolle und Feedback sind im Diagramm gestrichelt eingezeichnet"
   ],
   "needs": [
    "K02",
    "K03"
   ],
   "hours": 1.5,
   "links": [],
   "labels": [
    "Entscheidung"
   ],
   "column": "Später"
  },
  {
   "id": "K06",
   "title": "Tabellen und Beispieldaten anlegen",
   "milestone": "M1",
   "text": "Die Tabellen entstehen über Migrationen. Ein Befehl füllt die Datenbank mit den Beispieldaten und mit den 14 Allergenen, die eine Mensa angeben muss.",
   "points": [
    "Die Migration läuft auf einer leeren Datenbank",
    "Nach dem Befehl sind sechs Gerichte da und ein freigegebener Plan für die aktuelle Woche",
    "Alle 14 Allergene sind angelegt"
   ],
   "needs": [
    "K04",
    "K05"
   ],
   "hours": null,
   "links": [
    {
     "t": "Verbraucherzentrale: die 14 Allergene",
     "u": "https://www.verbraucherzentrale.de/node/120399"
    }
   ],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K07",
   "title": "Speiseplan für Gäste anzeigen",
   "milestone": "M1",
   "text": "Das ist die Seite, die Gäste sehen: eine Woche, pro Tag die Gerichte mit ihren Allergenen. Anmelden kann man sich hier noch nicht.",
   "points": [
    "Die Daten kommen aus der Datenbank",
    "Die Allergene eines Gerichts kommen aus seinen Zutaten",
    "Ein Tag ohne Gericht zeigt einen Hinweis",
    "Auf dem Handy muss man nicht seitlich schieben"
   ],
   "needs": [
    "K06"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K08",
   "title": "Zutat mit Allergen anlegen",
   "milestone": "M1",
   "text": "Dafür reicht ein einfaches Formular. Die neue Zutat kann man einem Gericht zuordnen.",
   "points": [
    "Name, Einheit und Allergene werden gespeichert",
    "Die Zutat lässt sich einem Gericht zuordnen",
    "Leere Pflichtfelder lehnt der Server ab"
   ],
   "needs": [
    "K06"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K09",
   "title": "Den ganzen Weg testen",
   "milestone": "M1",
   "text": "Ein Test klickt sich wie ein Mensch durch: Zutat mit Milch anlegen, einem Gericht zuordnen, Speiseplan öffnen. Wenn die KI später etwas kaputt macht, fällt es hier auf.",
   "points": [
    "Der Test läuft bei jedem Push",
    "Er schlägt fehl, wenn das Allergen fehlt"
   ],
   "needs": [
    "K07",
    "K08"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K10",
   "title": "Login für das Personal",
   "milestone": "M2",
   "text": "Der Verwaltungsbereich ist nur nach dem Login erreichbar. Eine Weiterleitung auf die Login-Seite reicht dafür nicht. Jede Funktion auf dem Server prüft selbst, ob jemand angemeldet ist. So empfiehlt es auch Next.js.\n\nDie Prüfung steckt in einer einzigen Funktion, die eine Rolle verlangt. Heute gibt es nur die Rolle Personal. Mit Konten kommen später Admin und Nutzer dazu.",
   "points": [
    "Ohne Login kommt man auf keine Seite der Verwaltung",
    "Ein Test geht ohne Login alle Seiten der Verwaltung durch und wird überall abgewiesen. Neue Seiten findet er von selbst",
    "Der Cookie ist HttpOnly. Über HTTPS ist er auch Secure",
    "Es gibt genau eine Prüffunktion. In CLAUDE.md steht, dass jede Seite und jede Serverfunktion der Verwaltung sie aufruft"
   ],
   "needs": [
    "K01",
    "K04"
   ],
   "hours": null,
   "links": [
    {
     "t": "Next.js: Anleitung zum Login",
     "u": "https://nextjs.org/docs/app/guides/authentication"
    }
   ],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K11",
   "title": "Zutaten verwalten",
   "milestone": "M2",
   "text": "Hier kann man Zutaten suchen, ändern und löschen.",
   "points": [
    "Die Suche findet auch Teile vom Namen",
    "Eine Zutat, die in einem Rezept steckt, lässt sich nicht löschen"
   ],
   "needs": [
    "K08"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K12",
   "title": "Rezepte mit Zutaten und Mengen",
   "milestone": "M2",
   "text": "Ein Rezept gilt für eine feste Zahl an Portionen. Damit rechnen wir später die Mengen hoch.",
   "points": [
    "Ein Rezept mit drei Zutaten lässt sich anlegen und danach ändern",
    "Null Portionen oder eine negative Menge wird abgelehnt",
    "Dieselbe Zutat geht nicht zweimal ins selbe Rezept"
   ],
   "needs": [
    "K08"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K13",
   "title": "Allergene aus den Zutaten berechnen",
   "milestone": "M2",
   "text": "Das ist die wichtigste Rechnung im Projekt. Ein fehlendes Allergen wäre im echten Betrieb gefährlich. Deshalb ist es eine eigene Funktion mit eigenen Tests. Den Code liest hier jemand von uns Zeile für Zeile.",
   "points": [
    "Jedes Allergen aus den Zutaten steht genau einmal beim Rezept",
    "Ändert sich eine Zutat, ändern sich alle Rezepte mit",
    "Es gibt Tests für kein, ein und mehrere Allergene"
   ],
   "needs": [
    "K06"
   ],
   "hours": null,
   "links": [
    {
     "t": "Verbraucherzentrale: die 14 Allergene",
     "u": "https://www.verbraucherzentrale.de/node/120399"
    }
   ],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K14",
   "title": "Wochenplan zusammenstellen",
   "milestone": "M3",
   "text": "Das Personal wählt für jeden Tag Gerichte aus den Rezepten.",
   "points": [
    "Pro Tag gehen mehrere Gerichte",
    "Die Allergene stehen beim Planen schon dabei"
   ],
   "needs": [
    "K13"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K15",
   "title": "Plan freigeben",
   "milestone": "M3",
   "text": "Gäste sehen nur freigegebene Pläne.",
   "points": [
    "Ein Entwurf ist für Gäste nicht aufrufbar",
    "Nach der Freigabe steht der Plan auf der Gästeseite"
   ],
   "needs": [
    "K14"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K16",
   "title": "Voranmelden ohne Konto",
   "milestone": "M3",
   "text": "Der Gast tippt bei einem Gericht auf „Ich esse mit“. Name oder E-Mail fragen wir nicht ab. Auf der Seite steht, dass das keine Reservierung ist. Unser Vorschlag für den Meldeschluss ist der Vortag um 12 Uhr.\n\nZum Ausprobieren muss ein Handy die Seite auf dem Laptop erreichen. Im selben WLAN geht das über die IP-Adresse des Laptops. Sperrt das WLAN das, hilft ein Hotspot.",
   "points": [
    "Ein Tipp speichert die Anmeldung, die Seite zeigt es an",
    "Nach dem Meldeschluss nimmt der Server nichts mehr an",
    "Ein Handy öffnet die Seite vom Laptop und kann sich anmelden"
   ],
   "needs": [
    "K07"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K17",
   "title": "Doppelte Anmeldungen sperren",
   "milestone": "M3",
   "text": "Hier bauen wir, was in K02 entschieden wurde. Den Cookie setzt der Server erst bei der ersten Anmeldung.\n\nWer der Gast ist, liest der Code nur an einer Stelle aus. Heute kommt dort die Kennung aus dem Cookie heraus. Später kommt bei Gästen mit Konto die Nutzer-ID heraus.",
   "points": [
    "Abmelden und auf ein anderes Gericht ummelden geht im selben Browser",
    "Die Datenbank lässt pro Kennung und Tag nur eine Anmeldung zu",
    "Ein Doppeltipp erzeugt nur eine Anmeldung",
    "Der Cookie ist HttpOnly, hält bis zum Ende der Woche und wird nur in einer Funktion gelesen"
   ],
   "needs": [
    "K02",
    "K16"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K18",
   "title": "Anmeldungen für die Küche zählen",
   "milestone": "M3",
   "text": "Eine Übersicht mit der Zahl der Anmeldungen pro Gericht und Tag.",
   "points": [
    "Die Zahlen stimmen mit unseren Testanmeldungen überein",
    "Die Kennungen aus den Cookies sieht man nirgends"
   ],
   "needs": [
    "K16"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K19",
   "title": "Portionen planen",
   "milestone": "M4",
   "text": "Das System schlägt eine Zahl vor: die Anmeldungen plus ein Aufschlag, den man einstellen kann. Das Personal kann die Zahl überschreiben.",
   "points": [
    "Der Vorschlag ist auf ganze Portionen aufgerundet",
    "Eine eigene Zahl bleibt stehen, auch wenn neue Anmeldungen kommen"
   ],
   "needs": [
    "K18"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K20",
   "title": "Zutatenmengen berechnen",
   "milestone": "M4",
   "text": "Menge im Rezept geteilt durch die Portionen im Rezept mal geplante Portionen. Beispiel: 500 g für 10 Portionen sind bei 120 Portionen 6000 g.",
   "points": [
    "Das Beispiel steht als Test im Code",
    "Gerundet wird erst bei der Anzeige"
   ],
   "needs": [
    "K06"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K21",
   "title": "Bedarfsliste für die Woche",
   "milestone": "M4",
   "text": "Dieselbe Zutat aus mehreren Gerichten wird zu einer Zeile zusammengezählt.",
   "points": [
    "Jede Zutat steht nur einmal in der Liste, mit Summe und Einheit",
    "Man sieht, aus welchen Gerichten eine Zeile kommt",
    "Eine Woche ist von Hand nachgerechnet"
   ],
   "needs": [
    "K19",
    "K20"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K22",
   "title": "Speiseplan als JSON ausliefern",
   "milestone": "M5",
   "text": "Eine Adresse liefert den Plan einer Kalenderwoche. Man kann nur lesen und nichts ändern.",
   "points": [
    "Es kommen nur freigegebene Pläne",
    "In der Adresse steht eine Version, zum Beispiel /api/v1/",
    "Eine Woche ohne Plan gibt 404 zurück"
   ],
   "needs": [
    "K06"
   ],
   "hours": null,
   "links": [],
   "labels": [
    "Soll"
   ],
   "column": "Später"
  },
  {
   "id": "K23",
   "title": "Schnittstelle beschreiben",
   "milestone": "M5",
   "text": "Eine kurze Beschreibung, damit ein anderes Projekt die Schnittstelle benutzen kann, ohne uns zu fragen.",
   "points": [
    "Adresse, Parameter und ein Beispiel für die Antwort stehen im README",
    "Das Beispiel passt zur echten Antwort"
   ],
   "needs": [
    "K22"
   ],
   "hours": null,
   "links": [],
   "labels": [
    "Soll"
   ],
   "column": "Später"
  },
  {
   "id": "K24",
   "title": "Speiseplan als PDF",
   "milestone": "M6",
   "text": "Am schnellsten geht eine Druckansicht, die der Browser als PDF speichert. Eine Bibliothek wie @react-pdf/renderer nehmen wir nur, wenn das nicht reicht. Für die Vorführung zählt die Druckansicht als Export.",
   "points": [
    "Eine Woche passt auf eine A4-Seite",
    "Die Kürzel der Allergene sind auf der Seite erklärt"
   ],
   "needs": [
    "K07"
   ],
   "hours": null,
   "links": [],
   "labels": [
    "Soll"
   ],
   "column": "Später"
  },
  {
   "id": "K25",
   "title": "Produktionsbericht als PDF",
   "milestone": "M6",
   "text": "Der Bericht zeigt der Küche für einen Tag, was sie in welcher Menge kochen soll.",
   "points": [
    "Pro Gericht stehen die Portionen und die Zutatenmengen da",
    "Datum und Uhrzeit stehen auf dem Ausdruck"
   ],
   "needs": [
    "K20",
    "K24"
   ],
   "hours": null,
   "links": [],
   "labels": [
    "Soll"
   ],
   "column": "Später"
  },
  {
   "id": "K26",
   "title": "Demo-Daten zurücksetzen",
   "milestone": "M7",
   "text": "Vor jeder Vorführung soll die Datenbank gleich aussehen. Ein Befehl löscht alles und spielt die Beispieldaten neu ein.",
   "points": [
    "Ein Befehl stellt den Ausgangsstand her",
    "Danach liegt der Plan wieder in der aktuellen Woche und alle Anmeldungen sind weg"
   ],
   "needs": [
    "K06"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K27",
   "title": "Ablauf der Vorführung festlegen",
   "milestone": "M7",
   "text": "Wer zeigt was in welcher Reihenfolge? Unser Vorschlag: Zutat anlegen, Allergene im Rezept zeigen, Plan freigeben, am Handy anmelden, Bedarfsliste öffnen.",
   "points": [
    "Der Ablauf steht auf einer Seite",
    "Ein Probelauf dauert höchstens zehn Minuten",
    "Jeder kann seinen Teil ohne Zettel erklären"
   ],
   "needs": [
    "K21"
   ],
   "hours": null,
   "links": [],
   "labels": [
    "von Hand"
   ],
   "column": "Später"
  },
  {
   "id": "K28",
   "title": "README schreiben",
   "milestone": "M7",
   "text": "Wer das Projekt nicht kennt, soll es mit dem README starten können.",
   "points": [
    "Das Starten klappt nach Anleitung auf einem zweiten Rechner",
    "Die Grenzen stehen drin: ausgedachte Daten, ein Passwort für alle, der Cookie lässt sich umgehen"
   ],
   "needs": [
    "K04"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  },
  {
   "id": "K29",
   "title": "Auf dem Handy durchklicken",
   "milestone": "M7",
   "text": "Gäste melden sich am Handy an. Deshalb probieren wir die Gästeseite auf einem echten Handy aus.",
   "points": [
    "Speiseplan und Anmeldung gehen ohne seitliches Schieben",
    "Die Schrift ist ohne Zoomen lesbar"
   ],
   "needs": [
    "K17"
   ],
   "hours": null,
   "links": [],
   "labels": [
    "von Hand"
   ],
   "column": "Später"
  },
  {
   "id": "K30",
   "title": "Erweiterungen aufschreiben",
   "milestone": "M7",
   "text": "Bei der Vorführung kommt bestimmt die Frage nach den Konten, den Rollen und dem Feedback aus dem Antrag vom 18.11. Gebaut haben wir sie nicht. Wir zeigen aber, wo sie hinkommen.",
   "points": [
    "Im README steht zu Konten, Rollen und Feedback, welche Tabellen und Dateien dazukommen",
    "Das ER-Diagramm mit den gestrichelten Tabellen ist verlinkt",
    "Wir können eine der drei Erweiterungen am Code zeigen"
   ],
   "needs": [
    "K05",
    "K10",
    "K17"
   ],
   "hours": null,
   "links": [],
   "labels": [],
   "column": "Später"
  }
 ]
};

const args = process.argv.slice(2);
const repo = args.find(a => /^[\w.-]+\/[\w.-]+$/.test(a));
const dryRun = args.includes('--probe');
const withBoard = !args.includes('--ohne-board');
if (!repo) {
  console.error('Aufruf: node kanban-nach-github.mjs OWNER/REPO [--probe] [--ohne-board]');
  process.exit(2);
}
const [owner, repoName] = repo.split('/');

// Runs gh. Writing calls are skipped in a dry run and return null.
function gh(cmd, { input, write = false } = {}) {
  if (write && dryRun) return null;
  try {
    return execFileSync('gh', cmd, { input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
  } catch (e) {
    if (e.code === 'ENOENT') throw new Error('Die GitHub CLI fehlt. Installation: https://cli.github.com');
    throw new Error(String(e.stderr || e.message).trim());
  }
}
const json = (cmd, opt) => { const out = gh(cmd, opt); return out ? JSON.parse(out) : null; };
const post = (path, body) => json(['api', path, '--input', '-'], { input: JSON.stringify(body), write: true });
// One object per line; with --paginate and --jq this works across gh versions.
const lines = cmd => gh(cmd).split('\n').filter(Boolean).map(l => JSON.parse(l));
// GitHub slows down clients that create content too quickly.
const pause = ms => { if (!dryRun) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); };
const say = text => console.log(text);
const hours = n => String(n).replace('.', ',');

function issueBody(card, numbers) {
  const parts = [card.text, '## Fertig, wenn', card.points.map(p => `- [ ] ${p}`).join('\n')];
  if (card.needs.length) parts.push('## Vorgänger', card.needs.map(id => `- #${numbers[id] ?? '?'} ${id}`).join('\n'));
  if (card.hours != null) parts.push(`Geschätzt: ${hours(card.hours)} h`);
  if (card.links.length) parts.push('## Nachlesen', card.links.map(l => `- [${l.t}](${l.u})`).join('\n'));
  return parts.join('\n\n') + '\n';
}

function setUpLabels() {
  say('Labels');
  for (const l of DATA.labels) {
    gh(['label', 'create', l.name, '--repo', repo, '--color', l.color, '--description', l.text, '--force'], { write: true });
    say(`  ${l.name}`);
  }
}

function setUpMilestones() {
  say('Meilensteine');
  const known = Object.fromEntries(lines(['api', `repos/${repo}/milestones?state=all&per_page=100`, '--paginate', '--jq', '.[] | {number, title}']).map(m => [m.title, m.number]));
  const numbers = {};
  for (const m of DATA.milestones) {
    const title = `${m.id} ${m.title}`;
    if (known[title]) { numbers[m.id] = known[title]; say(`  vorhanden: ${title}`); continue; }
    const made = post(`repos/${repo}/milestones`, { title, description: `${m.result}\n\nAbnahme: ${m.check}\n\nBudget: ${hours(m.budget)} h`, due_on: `${m.due}T12:00:00Z` });
    numbers[m.id] = made?.number;
    say(`  angelegt: ${title}, fällig ${m.due}`);
  }
  return numbers;
}

function setUpIssues(milestones) {
  say('Issues');
  // A card is recognised by its number at the start of the title, so a second run adds nothing twice.
  const known = {};
  for (const i of lines(['api', `repos/${repo}/issues?state=all&per_page=100`, '--paginate', '--jq', '.[] | {number, id, title, html_url, state}'])) {
    const id = /^K\d+(?= )/.exec(i.title)?.[0];
    if (id) known[id] ??= i;
  }
  const issues = {};
  // Cards are listed after their predecessors, so every "#number" is known when a body is written.
  for (const card of DATA.cards) {
    const title = `${card.id} ${card.title}`;
    if (known[card.id]) { issues[card.id] = known[card.id]; say(`  vorhanden: #${known[card.id].number} ${title}`); continue; }
    const numbers = Object.fromEntries(Object.entries(issues).map(([id, i]) => [id, i.number]));
    const made = post(`repos/${repo}/issues`, { title, body: issueBody(card, numbers), labels: card.labels, milestone: milestones[card.milestone] });
    issues[card.id] = made ?? { number: '?', id: null, html_url: null };
    say(`  angelegt: #${issues[card.id].number} ${title}`);
    pause(1000);
  }
  return issues;
}

function linkPredecessors(issues) {
  say('Vorgänger verknüpfen');
  let done = 0, skipped = 0, firstError = '';
  for (const card of DATA.cards) for (const need of card.needs) {
    if (dryRun) { done++; continue; }
    try {
      // The API wants the id of the blocking issue, not its number.
      post(`repos/${repo}/issues/${issues[card.id].number}/dependencies/blocked_by`, { issue_id: issues[need].id });
      done++;
    } catch (e) { skipped++; firstError ||= e.message.split('\n')[0]; }
    pause(300);
  }
  say(`  ${done} verknüpft, ${skipped} übersprungen` + (skipped ? ` (schon vorhanden oder nicht möglich: ${firstError})` : ''));
  if (skipped) say('  Die Vorgänger stehen in jedem Fall auch im Text der Issues.');
}

function setUpBoard(issues) {
  say('Board');
  let project = json(['project', 'list', '--owner', owner, '--format', 'json', '--limit', '200']).projects.find(p => p.title === DATA.title);
  if (project) say(`  vorhanden: ${project.url}`);
  else {
    project = json(['project', 'create', '--owner', owner, '--title', DATA.title, '--format', 'json'], { write: true });
    say(`  angelegt: ${project?.url ?? DATA.title}`);
  }
  if (!project) { say(`  würde ${DATA.cards.length} Issues aufnehmen und auf die fünf Spalten verteilen`); return; }
  try { gh(['project', 'link', String(project.number), '--owner', owner, '--repo', repoName], { write: true }); }
  catch { say('  Hinweis: Das Board ließ sich nicht mit dem Repository verknüpfen. Das geht auch von Hand im Tab „Projects“.'); }

  const fields = () => json(['project', 'field-list', String(project.number), '--owner', owner, '--format', 'json', '--limit', '100']).fields;
  let status = fields().find(f => f.name === 'Status');
  // Existing options keep their id, so the built-in automations (closed issue moves to the last column) keep working.
  const options = DATA.columns.map(c => {
    const old = status?.options?.find(o => o.name === c.name || o.name === c.was);
    return { ...(old ? { id: old.id } : {}), name: c.name, color: c.color, description: c.text };
  });
  try {
    gh(['api', 'graphql', '--input', '-'], { write: true, input: JSON.stringify({
      query: 'mutation($field: ID!, $options: [ProjectV2SingleSelectFieldOptionInput!]) { updateProjectV2Field(input: {fieldId: $field, singleSelectOptions: $options}) { projectV2Field { ... on ProjectV2SingleSelectField { id } } } }',
      variables: { field: status.id, options },
    }) });
    status = fields().find(f => f.name === 'Status');
    say(`  Spalten: ${DATA.columns.map(c => c.name).join(', ')}`);
  } catch (e) {
    say(`  Hinweis: Die Spalten ließen sich nicht setzen (${e.message.split('\n')[0]}).`);
    say(`  Legt im Board von Hand an: ${DATA.columns.map(c => c.name).join(', ')}.`);
  }
  let hoursField = fields().find(f => f.name === 'Stunden');
  if (!hoursField) {
    gh(['project', 'field-create', String(project.number), '--owner', owner, '--name', 'Stunden', '--data-type', 'NUMBER'], { write: true });
    hoursField = fields().find(f => f.name === 'Stunden');
  }

  const inProject = new Set(json(['project', 'item-list', String(project.number), '--owner', owner, '--format', 'json', '--limit', '1000']).items
    .filter(i => !i.content?.repository || i.content.repository.endsWith(repo)).map(i => i.content?.number));
  const edit = (item, field, value) => gh(['project', 'item-edit', '--id', item, '--project-id', project.id, '--field-id', field, ...value], { write: true });
  let added = 0;
  for (const card of DATA.cards) {
    const issue = issues[card.id];
    if (inProject.has(issue.number)) continue;
    const item = json(['project', 'item-add', String(project.number), '--owner', owner, '--url', issue.html_url, '--format', 'json'], { write: true });
    // Cards already on the board were skipped above, so a second run never moves a card someone has moved.
    // The issues may come from an earlier run without the board; a closed one goes to the last column.
    const column = issue.state === 'closed' ? DATA.columns.at(-1).name : card.column;
    const option = status?.options?.find(o => o.name === column);
    if (item && option) edit(item.id, status.id, ['--single-select-option-id', option.id]);
    if (item && hoursField && card.hours != null) edit(item.id, hoursField.id, ['--number', String(card.hours)]);
    added++;
    pause(300);
  }
  say(`  ${added} Issues aufgenommen`);
  say(`  Öffnen: ${project.url}`);
  say('  Einmal von Hand: Ansicht auf „Board“ stellen. Für den Zeitplan eine Ansicht „Roadmap“ mit den Meilensteinen als Markierung anlegen.');
}

try {
  const login = gh(['api', 'user', '--jq', '.login']).trim();
  const info = json(['api', `repos/${repo}`]);
  if (!info.has_issues) throw new Error(`In ${repo} sind Issues abgeschaltet. Einschalten unter Settings, General, Features.`);
  say(`${dryRun ? 'Probelauf' : 'Import'} nach ${info.full_name} als ${login}`);
  setUpLabels();
  const issues = setUpIssues(setUpMilestones());
  linkPredecessors(issues);
  if (withBoard) setUpBoard(issues);
  say(dryRun ? 'Probelauf beendet, nichts wurde geändert.' : 'Fertig.');
} catch (e) {
  console.error(`Abgebrochen: ${e.message}`);
  if (/scope|project/i.test(e.message)) console.error('Für das Board braucht gh die Berechtigung „project“: gh auth refresh -s project');
  console.error('Der Lauf lässt sich wiederholen. Was schon angelegt ist, bleibt und wird übersprungen.');
  process.exit(1);
}
