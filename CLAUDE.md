# 30 Gramm Ballaststoffe

PWA zum Zählen von Ballaststoffen, Ziel 30 g pro Tag. React, TypeScript, Vite, Dexie (IndexedDB), vite-plugin-pwa, GitHub Pages.

## Regeln

- Namen im Code, Kommentare und Texte sind deutsch. In der App wird geduzt.
- Freundlicher Ton, kein Druck bei weniger als 30 g.
- Große Schrift und Tippflächen von mindestens 3 rem Höhe.
- Kein Konto, kein Tracking, keine Anfragen an andere Server. Die App muss offline laufen, auch Schriften liegen im Projekt.
- Die Auswahl bleibt kurz: etwa 20 Kacheln, alles Weitere über „Genau eintragen“.

## Aufbau

- `src/daten/lebensmittel.ts`: Werte pro 100 g mit Quellen, Kacheln mit Portionsgrößen
- `src/daten/tagebuch.ts`: Rechnen, Eintragen, Zurücknehmen, Verlauf. Dazu gehört `tagebuch.test.ts`
- `src/daten/db.ts`: Datenbank. Änderungen an Tabellen immer als neue `version()`, sonst gehen Daten auf den Handys verloren
- `src/daten/sicherung.ts`: Sicherung als JSON erstellen, prüfen, wiederherstellen (ersetzt alles). Neue Tabellen dort ergänzen, ein Test achtet darauf
- `src/daten/datei.ts`: Datei herausgeben, auf iOS über das Teilen-Menü, sonst als Download
- `src/daten/kalender.ts`: Tage als Text „2026-12-30“, gerechnet in UTC
- `src/seiten/TagSeite.tsx`: Hauptansicht, auch für frühere Tage
- Ein Eintrag speichert seinen Ballaststoffwert mit. Neue Werte ändern alte Tage nicht.

## Entscheidungen

- Wiederherstellen ersetzt, statt zusammenzuführen: Die IDs sind nur fortlaufende Nummern, Einträge würden doppelt zählen.
- Keine Erinnerung ans Sichern, das ist hier nicht wichtig genug.
- Das Teilen-Menü auf iOS ist noch nicht auf einem echten iPhone erprobt (Stand 31.12.2026).

## Prüfen

Vor jedem Commit: `npm test` und `npm run build`. Ein Push auf `main` veröffentlicht sofort.
