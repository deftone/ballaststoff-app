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
- `src/daten/serie.ts`: Wochenstand und Wochenserie, nur berechnet. Anzeige in `src/komponenten/Wochenstand.tsx`
- `src/daten/abzeichen.ts`: Liste der Abzeichen mit Bedingung und Bild, dazu der Vergleich vor und nach dem Eintragen. Ein neues Abzeichen braucht nur einen Eintrag dort und einen Fall im Test. Gezeichnet in `src/komponenten/AbzeichenBild.tsx`
- `src/daten/sicherung.ts`: Sicherung als JSON erstellen, prüfen, wiederherstellen (ersetzt alles). Neue Tabellen dort ergänzen, ein Test achtet darauf
- `src/daten/datei.ts`: Datei herausgeben, auf iOS über das Teilen-Menü, sonst als Download
- `src/daten/kalender.ts`: Tage als Text „2026-12-30“, gerechnet in UTC
- `src/seiten/TagSeite.tsx`: Hauptansicht, auch für frühere Tage
- Ein Eintrag speichert seinen Ballaststoffwert mit. Neue Werte ändern alte Tage nicht.

## Entscheidungen

- Serie und Abzeichen: motivieren ohne Druck. Die App lobt, was da ist, und kommentiert nie, was fehlt. Keine Tagesserie, keine Belohnung für mehr als 30 g, keine Meldung am Ende einer Serie.
- Kein „dir fehlen noch …“ und keine Prozentwerte bei offenen Abzeichen. Ein Hinweis kommt nur direkt nach einem Eintrag, nie beim Öffnen und nie, wenn ein Abzeichen verschwindet.
- Serien und Abzeichen werden immer aus den Einträgen berechnet und nie gespeichert, damit Nachträge sofort wirken.
- Reihenfolge im Verlauf: Woche, heute und gestern, Abzeichen, frühere Tage. Die Abzeichen sind nur ein Extra und dürfen das Eintragen nicht verdrängen.
- Wiederherstellen ersetzt, statt zusammenzuführen: Die IDs sind nur fortlaufende Nummern, Einträge würden doppelt zählen.
- Keine Erinnerung ans Sichern, das ist hier nicht wichtig genug.
- Sicherung und Wiederherstellen sind auf Android und auf einem iPad erprobt, auf einem iPhone noch nicht (Stand 31.12.2026).

## Prüfen

Vor jedem Commit: `npm test` und `npm run build`. Ein Push auf `main` veröffentlicht sofort.

## Stand (31.12.2026)

Fertig und veröffentlicht: Sicherung und Wiederherstellen, Wochenserie, Abzeichen, „Gestern nachtragen“, Nachfrage nach neuer Version bei der Rückkehr in die App.

Offen:
- Am 1. und 2. Januar 2027 wird die App im Alltag getestet, danach eventuell die Abzeichen anpassen.
- Auf einem echten Android prüfen, ob „Neue Version verfügbar“ bei der Rückkehr aus dem Hintergrund erscheint. Bisher nur im Browser nachgestellt.
- Sicherung auf einem iPhone testen.

Stolperfalle: Wird die App ganz geschlossen, nachdem sie ein Update geladen hat, startet sie ohne Frage in der neuen Version. Ob ein Update da ist, zeigt nur die Neuerung selbst.
