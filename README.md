# 30 Gramm Ballaststoffe

Ballaststoffe zählen, 30 Gramm am Tag. Portionen antippen oder Lebensmittel und Gramm genau eintragen. Installierbar, offline nutzbar, alle Daten bleiben auf dem Gerät.

## Starten

Node.js 26 oder neuer.

```
npm install
npm run dev
```

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | App lokal starten |
| `npm test` | Tests ausführen |
| `npm run build` | Fertige App nach `dist` bauen |
| `npm run preview` | Fertige App lokal ansehen, auch offline |

## Veröffentlichen

Jeder Push auf `main` testet, baut und veröffentlicht die App über GitHub Pages.
Einmalig nötig: im Repository unter Settings, Pages als Source „GitHub Actions“ wählen.

## Anpassen

Kacheln, Portionsgrößen und Werte pro 100 g stehen in `src/daten/lebensmittel.ts`.
