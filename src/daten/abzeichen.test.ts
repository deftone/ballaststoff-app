import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { ABZEICHEN, abzeichenStand, trageMitAbzeichen } from './abzeichen'
import { AppDatenbank, type Eintrag } from './db'
import { plusTage, tageAb, type Tag } from './kalender'
import { finde, GRUPPEN, type GruppeId } from './lebensmittel'
import { entferne, ladeTag, trageEin } from './tagebuch'

const MONTAG = '2026-11-30'
const eintrag = (tag: Tag, ballaststoffe = 30, gruppe: GruppeId = 'obst'): Eintrag => ({ tag, name: 'Test', gruppe, gramm: 100, ballaststoffe })
const tage = (anzahl: number, ab = MONTAG) => tageAb(ab, anzahl).map((t) => eintrag(t))
const bohnen = (...abstaende: number[]) => abstaende.map((n) => eintrag(plusTage(MONTAG, n), 1, 'huelsenfruechte'))
/** Je ein kleiner Eintrag in jeder zweiten Woche. */
const wochen = (anzahl: number) => Array.from({ length: anzahl }, (_, i) => eintrag(plusTage(MONTAG, 14 * i), 1))
const gruppen = (anzahl: number) => GRUPPEN.slice(0, anzahl).map((g) => eintrag(MONTAG, 1, g.id))

const erreichtAm = (id: string, eintraege: Eintrag[]) => abzeichenStand(eintraege).find((s) => s.abzeichen.id === id)?.tag

/** Je Abzeichen: knapp nicht erreicht, gerade erreicht und der Tag dazu. */
const FAELLE: Record<string, [knapp: Eintrag[], gerade: Eintrag[], tag: Tag]> = {
  'erstes-korn': [[], [eintrag(MONTAG, 0.1)], MONTAG],
  'gut-unterwegs': [[eintrag(MONTAG, 19.4)], [eintrag(MONTAG, 19.5)], MONTAG],
  'volle-aehre': [[eintrag(MONTAG, 29.4)], [eintrag(MONTAG, 29.5)], MONTAG],
  'von-allem': [[...gruppen(4), eintrag('2026-12-01', 1, 'nuesse')], gruppen(5), MONTAG],
  // Knapp: der dritte Tag liegt schon in der nächsten Woche.
  bohnenfreund: [bohnen(5, 6, 7), bohnen(0, 3, 6), '2026-12-06'],
  'starke-woche': [tage(5, '2026-12-03'), tage(5), '2026-12-04'],
  'zehn-tage': [tage(9), tage(10), '2026-12-09'],
  'dreissig-tage': [tage(29), tage(30), '2026-12-29'],
  'hundert-tage': [tage(99), tage(100), '2027-03-09'],
  'wurzeln-geschlagen': [wochen(3), wochen(4), '2027-01-11'],
  'fest-verwurzelt': [wochen(11), wochen(12), '2027-05-03'],
}

describe('Abzeichen', () => {
  it('sind alle geprüft', () => {
    expect(ABZEICHEN.map((a) => a.id)).toEqual(Object.keys(FAELLE))
  })
  it.each(Object.entries(FAELLE))('%s: knapp nicht und gerade erreicht', (id, [knapp, gerade, tag]) => {
    expect(erreichtAm(id, knapp)).toBeUndefined()
    expect(erreichtAm(id, gerade)).toBe(tag)
    // Die Reihenfolge des Eintragens spielt keine Rolle.
    expect(erreichtAm(id, [...gerade].reverse())).toBe(tag)
  })
  it('zählen drei Portionen an einem Tag nur als einen Tag', () => {
    expect(erreichtAm('bohnenfreund', bohnen(0, 0, 1))).toBeUndefined()
  })
  it('rücken durch einen Nachtrag nach vorn', () => {
    expect(erreichtAm('zehn-tage', [...tage(10), eintrag('2026-11-20')])).toBe('2026-12-08')
  })
})

describe('Eintragen', () => {
  const kleie = finde('weizenkleie')!
  it('meldet nur, was neu ist, auch bei schnellem Tippen und beim Nachtragen', async () => {
    const d = new AppDatenbank('abzeichen')
    const trage = async (tag: Tag, gramm: number) => (await trageMitAbzeichen(() => trageEin(tag, kleie, gramm, undefined, d), d)).map((a) => a.id)
    // 50 g Weizenkleie sind 22,5 g Ballaststoffe.
    expect(await Promise.all([trage(MONTAG, 50), trage(MONTAG, 50), trage(MONTAG, 50)]))
      .toEqual([['erstes-korn', 'gut-unterwegs'], ['volle-aehre'], []])
    for (const tag of tageAb('2026-12-01', 3)) expect(await trage(tag, 100)).toEqual([])
    expect(await trage('2026-12-06', 100)).toEqual(['starke-woche'])

    // Entfernen nimmt das Abzeichen still zurück.
    await entferne((await ladeTag('2026-12-06', d))[0]!.id!, d)
    expect(erreichtAm('starke-woche', await d.eintraege.toArray())).toBeUndefined()
  })
  it('gibt einen Fehler weiter und ändert nichts', async () => {
    const d = new AppDatenbank('abzeichen-fehler')
    const kaputt = async () => { await trageEin(MONTAG, kleie, 50, undefined, d); throw new Error('voll') }
    await expect(trageMitAbzeichen(kaputt, d)).rejects.toThrow('voll')
    expect(await d.eintraege.count()).toBe(0)
  })
})
