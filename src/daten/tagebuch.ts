import { db, type AppDatenbank, type Eintrag } from './db'
import type { TageImVerlauf } from './einstellungen'
import { plusTage, type Tag } from './kalender'
import { finde, type Kachel, type Lebensmittel } from './lebensmittel'

export const ZIEL = 30
/** Ab so vielen Tagen mit 30 g zählt eine Woche als geschafft. */
export const TAGE_PRO_WOCHE = 5
const MAX_GRAMM = 2000

export function berechne(lebensmittel: Lebensmittel, gramm: number): number {
  return (lebensmittel.pro100 * gramm) / 100
}

export function summe(eintraege: Eintrag[]): number {
  return eintraege.reduce((s, e) => s + e.ballaststoffe, 0)
}

/** Die Tagessumme in ganzen Gramm. Anzeige, Serie und Abzeichen nutzen dieselbe Rundung, damit „30 von 30 g“ immer zählt. */
export function ganzeGramm(eintraege: Eintrag[]): number {
  return Math.round(summe(eintraege))
}

/** Für die Anzeige: höchstens eine Stelle nach dem Komma, denn genauer sind die Richtwerte nicht. */
export function alsText(gramm: number): string {
  return gramm.toLocaleString('de-DE', { maximumFractionDigits: 1 })
}

/** Versteht „100“, „12,5“ und „100 g“. Ergibt undefined, wenn keine sinnvolle Menge dasteht. */
export function liesGramm(text: string): number | undefined {
  const treffer = /^(\d+(?:[.,]\d+)?)\s*(?:g|gramm)?$/i.exec(text.trim())
  const zahl = Number(treffer?.[1]?.replace(',', '.'))
  return zahl > 0 && zahl <= MAX_GRAMM ? zahl : undefined
}

export async function ladeTag(tag: Tag, d: AppDatenbank = db): Promise<Eintrag[]> {
  return d.eintraege.where('tag').equals(tag).sortBy('id')
}

export async function trageEin(tag: Tag, lebensmittel: Lebensmittel, gramm: number, kachelId?: string, d: AppDatenbank = db): Promise<void> {
  await d.eintraege.add({
    tag, name: lebensmittel.name, gruppe: lebensmittel.gruppe, gramm, ballaststoffe: berechne(lebensmittel, gramm),
    ...(kachelId && { kachelId }),
  })
}

export async function trageKachelEin(tag: Tag, kachel: Kachel, d: AppDatenbank = db): Promise<void> {
  const lebensmittel = finde(kachel.lebensmittelId)
  if (lebensmittel) await trageEin(tag, lebensmittel, kachel.gramm, kachel.id, d)
}

/** Nimmt die zuletzt angetippte Portion dieser Kachel zurück. */
export async function nimmZurueck(tag: Tag, kachelId: string, d: AppDatenbank = db): Promise<void> {
  await d.transaction('rw', d.eintraege, async () => {
    const letzter = (await ladeTag(tag, d)).filter((e) => e.kachelId === kachelId).at(-1)
    if (letzter?.id !== undefined) await d.eintraege.delete(letzter.id)
  })
}

export async function entferne(id: number, d: AppDatenbank = db): Promise<void> {
  await d.eintraege.delete(id)
}

export interface AlterTag {
  tag: Tag
  eintraege: Eintrag[]
}

/** Höchstens „anzahl“ Tage mit Einträgen vor gestern, der neueste zuerst. Heute und gestern zeigt der Verlauf extra. */
export async function ladeVerlauf(heute: Tag, anzahl: TageImVerlauf, d: AppDatenbank = db): Promise<AlterTag[]> {
  const tage = new Map<Tag, Eintrag[]>()
  for (const e of await d.eintraege.where('tag').below(plusTage(heute, -1)).toArray()) tage.set(e.tag, [...(tage.get(e.tag) ?? []), e])
  return [...tage].map(([tag, eintraege]) => ({ tag, eintraege })).sort((a, b) => b.tag.localeCompare(a.tag)).slice(0, anzahl)
}

export function zuspruch(gramm: number): string {
  if (gramm === 0) return 'Tippe an, was du gegessen hast.'
  if (gramm < 10) return 'Ein guter Anfang.'
  if (gramm < 20) return 'Da ist schon einiges zusammen.'
  if (gramm < ZIEL) return 'Richtig viel dabei, toll!'
  return 'Geschafft, das sind 30 Gramm!'
}
