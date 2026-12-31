import { db, type AppDatenbank, type Eintrag } from './db'
import { istTag } from './kalender'
import { GRUPPEN } from './lebensmittel'

const APP = 'ballaststoff-app'
/** Nur erhöhen, wenn ältere Fassungen der App die Datei nicht mehr richtig lesen würden. */
const FORMAT_VERSION = 1

export interface Sicherung {
  erstelltAm: string
  eintraege: Eintrag[]
}

/** Die Datei passt nicht. Die Meldung ist für die Anzeige gedacht. */
export class SicherungsFehler extends Error {}

/** Schreibt alle Daten in einen JSON-Text. */
export async function erstelleSicherung(d: AppDatenbank = db, jetzt = new Date()): Promise<string> {
  const eintraege = await d.eintraege.toArray()
  return JSON.stringify({ app: APP, art: 'sicherung', formatVersion: FORMAT_VERSION, erstelltAm: jetzt.toISOString(), eintraege })
}

/** Prüft eine Sicherung vollständig, ohne etwas zu ändern. */
export function leseSicherung(text: string): Sicherung {
  const wurzel = leseJson(text)
  if (!istObjekt(wurzel) || wurzel.app !== APP || wurzel.art !== 'sicherung') {
    throw new SicherungsFehler('Das ist keine Sicherung dieser App.')
  }
  const { formatVersion, erstelltAm, eintraege } = wurzel
  if (typeof formatVersion === 'number' && formatVersion > FORMAT_VERSION) {
    throw new SicherungsFehler('Die Sicherung stammt aus einer neueren Fassung der App. Bitte aktualisiere die App zuerst.')
  }
  if (formatVersion !== FORMAT_VERSION || !istZeitpunkt(erstelltAm) || !Array.isArray(eintraege)) {
    throw new SicherungsFehler('Die Sicherung ist beschädigt.')
  }
  const ids = new Set(eintraege.map((e: unknown) => (istObjekt(e) ? e.id : undefined)))
  const kaputt = eintraege.filter((e) => !istEintrag(e)).length
  if (kaputt > 0 || ids.size !== eintraege.length) {
    throw new SicherungsFehler(kaputt > 0
      ? `Die Sicherung ist beschädigt, ${kaputt} von ${eintraege.length} Einträgen sind nicht lesbar.`
      : 'Die Sicherung ist beschädigt, sie enthält Einträge doppelt.')
  }
  return { erstelltAm, eintraege }
}

/** Ersetzt alle Daten durch die Sicherung. Schlägt etwas fehl, bleibt der alte Stand erhalten. */
export async function stelleWiederHer(s: Sicherung, d: AppDatenbank = db): Promise<void> {
  await d.transaction('rw', d.eintraege, async () => {
    await d.eintraege.clear()
    await d.eintraege.bulkAdd(s.eintraege)
  })
}

function leseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    throw new SicherungsFehler('Die Datei ist keine Sicherung oder unvollständig.')
  }
}

function istEintrag(wert: unknown): wert is Eintrag {
  return istObjekt(wert) && Number.isSafeInteger(wert.id) && (wert.id as number) > 0 &&
    istTag(wert.tag) && istText(wert.name) && GRUPPEN.some((g) => g.id === wert.gruppe) &&
    istZahl(wert.gramm) && wert.gramm > 0 && istZahl(wert.ballaststoffe) && wert.ballaststoffe >= 0 &&
    (wert.kachelId === undefined || istText(wert.kachelId))
}

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === 'object' && wert !== null && !Array.isArray(wert)
}

function istText(wert: unknown): wert is string {
  return typeof wert === 'string' && wert.trim() !== ''
}

function istZahl(wert: unknown): wert is number {
  return typeof wert === 'number' && Number.isFinite(wert)
}

function istZeitpunkt(wert: unknown): wert is string {
  return typeof wert === 'string' && !Number.isNaN(Date.parse(wert))
}
