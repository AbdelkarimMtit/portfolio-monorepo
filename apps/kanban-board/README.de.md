# Kanban

Aufgaben-Boards für Desktop und Handy. Alles geht auch mit der Tastatur. Alles wird im Browser gespeichert, ohne Konto und ohne Server.

In English: [README.md](README.md)

**Ausprobieren:** https://abdelkarimmtit.github.io/portfolio-monorepo/kanban-board/

![Ein Board mit vier Spalten eines Beispielprojekts](docs/board.png)

## Was es kann

- Mehrere Boards mit eigenen Spalten, Labels und Kartennummern wie `WEB-12`
- Drei Ansichten derselben Karten: Board, sortierbare Liste und Kalender
- Personen auf Karten und Zeilen nach Person oder Priorität: eine Karte in eine andere Zeile ziehen und sie ist übergeben
- Abhängigkeiten: eine Karte nennt, was sie blockiert, und meldet sich, wenn sie zu früh fertig wird
- Vorlagen für Karten und für ganze Boards
- Metriken aus dem Weg jeder Karte: Zeit pro Karte, fertige Karten pro Woche und die Spalte, in der die Arbeit stockt
- Karten mit Beschreibung, Priorität, Datum, Labels, Checkliste, Kommentaren und Verlauf
- Kartenlimits für Spalten, mit Hinweis bei zu vielen Karten
- Ein Archiv sowie Rückgängig und Wiederholen für die letzten 100 Änderungen, auch für gelöschte Boards
- Filter wie `label:bug priority:high due:week`, getippt oder aus einem Menü
- Ziehen mit Maus und Finger, einzelne Tasten und eine Befehlsliste (`Strg+K`)
- Export und Import als JSON, zwei offene Tabs bleiben auf demselben Stand
- Deutsch und Englisch, dunkel und hell

`?` zeigt in der App alle Tasten und Befehle.

## Starten

Im Hauptordner des Repositorys:

```sh
pnpm install
pnpm --filter kanban-board dev
```

## Aufbau

- **Alle Regeln sind reine Funktionen.** [`src/features/board/model`](src/features/board/model) enthält Reducer, Filter, Navigation und Kalender und kennt React nicht.
- **Rückgängig speichert ganze Zustände.** Die Gründe stehen in der [Entscheidung](docs/decisions/0001-undo-with-snapshots.md) (Englisch).
- **Gespeicherte Daten werden geprüft.** Zod kontrolliert, was aus IndexedDB oder einer Datei kommt. Unlesbare Daten lassen sich herunterladen und werden nie ungefragt ersetzt.
- **Die Ansicht steht in der Adresse:** Board, Ansicht, Filter, Sortierung und Monat bleiben beim Neuladen erhalten.

Gebaut mit React, TypeScript, Tailwind CSS, Radix, Lucide, dnd-kit, Dexie und Zod. Getestet mit Vitest, Testing Library, Playwright und axe.

## Grenzen

- Eine Person, ein Browser. Personen sind Namen auf einem Board, keine Konten. Konten, Chat und Benachrichtigungen brauchen einen Server.
- Keine Dateianhänge.
- Ändern zwei Tabs im selben Moment etwas, gilt die letzte Speicherung. Übernimmt ein Tab eine Änderung, beginnt sein Verlauf für Rückgängig neu.
