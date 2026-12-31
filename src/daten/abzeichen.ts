import { db, type AppDatenbank, type Eintrag } from './db'
import { montagVon, type Tag } from './kalender'
import { GRUPPEN, type GruppeId } from './lebensmittel'
import { nachTagen } from './serie'
import { ganzeGramm, TAGE_PRO_WOCHE, ZIEL } from './tagebuch'

interface Tagesbild {
  tag: Tag
  gramm: number
  gruppen: Set<GruppeId>
}

/** Sucht in den Tagen mit Einträgen, der früheste zuerst, den Tag, an dem die Bedingung zum ersten Mal erfüllt war. */
type Bedingung = (tage: Tagesbild[]) => Tag | undefined

export interface Abzeichen {
  id: string
  name: string
  /** Steht bei offenen Abzeichen, als Einladung. */
  einladung: string
  /** Steht bei erreichten Abzeichen. */
  satz: string
  /** Jedes Korn, jede Bohne und jedes Blatt hat die Farbe einer Gruppe. Platz ist für 7 Körner in der Ähre, 3 Bohnen, 19 Körner im Kranz und 6 Blätter. */
  bild: { form: 'aehre' | 'schote' | 'kranz' | 'wurzeln'; teile: GruppeId[] }
  erreichtAm: Bedingung
}

const istVoll = (t: Tagesbild) => t.gramm >= ZIEL

const einTag = (passt: (t: Tagesbild) => boolean): Bedingung => (tage) => tage.find(passt)?.tag

const volleTage = (anzahl: number): Bedingung => (tage) => tage.filter(istVoll)[anzahl - 1]?.tag

const inEinerWoche = (anzahl: number, passt: (t: Tagesbild) => boolean): Bedingung => (tage) => {
  const jeWoche = new Map<Tag, number>()
  return tage.filter(passt).find(({ tag }) => {
    const bisher = (jeWoche.get(montagVon(tag)) ?? 0) + 1
    jeWoche.set(montagVon(tag), bisher)
    return bisher === anzahl
  })?.tag
}

const wochenMitEintraegen = (anzahl: number): Bedingung => (tage) => {
  const wochen = new Set<Tag>()
  return tage.find(({ tag }) => wochen.add(montagVon(tag)).size === anzahl)?.tag
}

const mal = (anzahl: number, gruppe: GruppeId): GruppeId[] => Array.from({ length: anzahl }, () => gruppe)
const bunt = (anzahl: number): GruppeId[] => Array.from({ length: anzahl }, (_, i) => GRUPPEN[i % GRUPPEN.length]!.id)

/** Alle Abzeichen in der Reihenfolge der Anzeige. Ein neues braucht nur einen Eintrag hier und einen Fall im Test. */
export const ABZEICHEN: Abzeichen[] = [
  {
    id: 'erstes-korn', name: 'Erstes Korn', einladung: 'Der erste Eintrag', satz: 'Dein erster Eintrag',
    bild: { form: 'aehre', teile: ['getreide'] }, erreichtAm: einTag(() => true),
  },
  {
    id: 'gut-unterwegs', name: 'Gut unterwegs', einladung: 'Ein Tag mit 20 g', satz: '20 g an einem Tag',
    bild: { form: 'aehre', teile: mal(4, 'obst') }, erreichtAm: einTag((t) => t.gramm >= 20),
  },
  {
    id: 'volle-aehre', name: 'Volle Ähre', einladung: 'Ein Tag mit 30 g', satz: '30 g an einem Tag',
    bild: { form: 'aehre', teile: mal(7, 'getreide') }, erreichtAm: einTag(istVoll),
  },
  {
    id: 'von-allem', name: 'Von allem etwas', einladung: 'An einem Tag etwas aus allen fünf Gruppen', satz: 'Alle fünf Gruppen an einem Tag',
    bild: { form: 'aehre', teile: bunt(5) }, erreichtAm: einTag((t) => t.gruppen.size === GRUPPEN.length),
  },
  {
    id: 'bohnenfreund', name: 'Bohnenfreund', einladung: 'An 3 Tagen einer Woche Hülsenfrüchte', satz: 'Hülsenfrüchte an 3 Tagen einer Woche',
    bild: { form: 'schote', teile: mal(3, 'huelsenfruechte') }, erreichtAm: inEinerWoche(3, (t) => t.gruppen.has('huelsenfruechte')),
  },
  {
    id: 'starke-woche', name: 'Starke Woche', einladung: '5 Tage mit 30 g in einer Woche', satz: '5 Tage mit 30 g in einer Woche',
    bild: { form: 'kranz', teile: mal(5, 'gemuese') }, erreichtAm: inEinerWoche(TAGE_PRO_WOCHE, istVoll),
  },
  {
    id: 'zehn-tage', name: 'Zehn volle Tage', einladung: 'Insgesamt 10 Tage mit 30 g', satz: '10 Tage mit 30 g',
    bild: { form: 'kranz', teile: mal(10, 'nuesse') }, erreichtAm: volleTage(10),
  },
  {
    id: 'dreissig-tage', name: 'Dreißig volle Tage', einladung: 'Insgesamt 30 Tage mit 30 g', satz: '30 Tage mit 30 g',
    bild: { form: 'kranz', teile: [...mal(12, 'obst'), ...mal(6, 'getreide')] }, erreichtAm: volleTage(30),
  },
  {
    id: 'hundert-tage', name: 'Hundert volle Tage', einladung: 'Insgesamt 100 Tage mit 30 g', satz: '100 Tage mit 30 g',
    bild: { form: 'kranz', teile: bunt(19) }, erreichtAm: volleTage(100),
  },
  {
    id: 'wurzeln-geschlagen', name: 'Wurzeln geschlagen', einladung: '4 Wochen mit Einträgen, auch mit Pausen', satz: '4 Wochen mit Einträgen',
    bild: { form: 'wurzeln', teile: mal(2, 'gemuese') }, erreichtAm: wochenMitEintraegen(4),
  },
  {
    id: 'fest-verwurzelt', name: 'Fest verwurzelt', einladung: '12 Wochen mit Einträgen, auch mit Pausen', satz: '12 Wochen mit Einträgen',
    bild: { form: 'wurzeln', teile: mal(6, 'gemuese') }, erreichtAm: wochenMitEintraegen(12),
  },
]

/** Alle Abzeichen mit dem Tag, an dem sie erreicht wurden. Offene haben keinen. */
export function abzeichenStand(eintraege: Eintrag[]): { abzeichen: Abzeichen; tag?: Tag }[] {
  const tage = [...nachTagen(eintraege)].map(([tag, liste]): Tagesbild => (
    { tag, gramm: ganzeGramm(liste), gruppen: new Set(liste.map((e) => e.gruppe)) }
  ))
  return ABZEICHEN.map((abzeichen) => {
    const tag = abzeichen.erreichtAm(tage)
    return { abzeichen, ...(tag && { tag }) }
  })
}

/** Führt das Eintragen aus und ergibt die Abzeichen, die dadurch neu sind. Schnelles Tippen läuft nacheinander. */
export function trageMitAbzeichen(eintragen: () => Promise<void>, d: AppDatenbank = db): Promise<Abzeichen[]> {
  return d.transaction('rw', d.eintraege, async () => {
    const erreicht = async () => abzeichenStand(await d.eintraege.toArray()).filter((s) => s.tag).map((s) => s.abzeichen)
    const vorher = await erreicht()
    await eintragen()
    return (await erreicht()).filter((a) => !vorher.includes(a))
  })
}
