import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppDatenbank } from './db'
import { finde, GRUPPEN, KACHELN, LEBENSMITTEL } from './lebensmittel'
import { alsText, berechne, entferne, ladeTag, ladeVerlauf, liesGramm, nimmZurueck, summe, trageEin, trageKachelEin } from './tagebuch'

const kachel = (id: string) => KACHELN.find((k) => k.id === id)!
let d: AppDatenbank
let nummer = 0
beforeEach(() => { d = new AppDatenbank(`test-${nummer++}`) })

describe('Werte', () => {
  it('hat eindeutige Lebensmittel, und jede Kachel gehört zu einem', () => {
    expect(new Set(LEBENSMITTEL.map((l) => l.id)).size).toBe(LEBENSMITTEL.length)
    expect(new Set(KACHELN.map((k) => k.id)).size).toBe(KACHELN.length)
    for (const k of KACHELN) expect(finde(k.lebensmittelId), k.id).toBeDefined()
    for (const g of GRUPPEN) expect(KACHELN.some((k) => finde(k.lebensmittelId)?.gruppe === g.id)).toBe(true)
  })
  it('rechnet auf die Menge um', () => {
    expect(berechne(finde('haferflocken')!, 100)).toBeCloseTo(9.5)
    expect(berechne(finde('vollkornbrot')!, 50)).toBeCloseTo(4)
    expect(alsText(5.75)).toBe('5,8')
  })
  it('liest Grammzahlen mit Komma und Einheit, aber keinen Unsinn', () => {
    expect(['100', ' 12,5 ', '80 g', '1.5'].map(liesGramm)).toEqual([100, 12.5, 80, 1.5])
    for (const t of ['', '0', '-5', 'viel', '9999', '1,2,3']) expect(liesGramm(t)).toBeUndefined()
  })
})

describe('Tag', () => {
  it('zählt jede Portion und nimmt nur Portionen derselben Kachel zurück', async () => {
    await trageKachelEin('2026-12-30', kachel('vollkornbrot'), d)
    await trageKachelEin('2026-12-30', kachel('vollkornbrot'), d)
    await trageEin('2026-12-30', finde('vollkornbrot')!, 100, undefined, d)
    expect(summe(await ladeTag('2026-12-30', d))).toBeCloseTo(16)
    for (let i = 0; i < 3; i++) await nimmZurueck('2026-12-30', 'vollkornbrot', d)
    const rest = await ladeTag('2026-12-30', d)
    expect(rest.map((e) => e.gramm)).toEqual([100])
    await entferne(rest[0]!.id!, d)
    expect(await ladeTag('2026-12-30', d)).toEqual([])
  })
  it('beginnt jeden Tag leer, Tage vor gestern stehen im Verlauf', async () => {
    await trageKachelEin('2026-12-31', kachel('linsen'), d)
    await trageKachelEin('2026-12-29', kachel('muesli'), d)
    expect(await ladeTag('2027-01-01', d)).toEqual([])
    expect((await ladeVerlauf('2027-01-02', 7, d)).map((t) => t.tag)).toEqual(['2026-12-31', '2026-12-29'])
    expect((await ladeVerlauf('2027-01-01', 7, d)).map((t) => t.tag)).toEqual(['2026-12-29'])
  })
  it('zeigt im Verlauf höchstens so viele Tage wie eingestellt, die neuesten zuerst', async () => {
    // Der 27. bleibt leer und zählt deshalb nicht mit.
    for (const tag of ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-28', '2026-12-29']) await trageKachelEin(tag, kachel('muesli'), d)
    expect((await ladeVerlauf('2026-12-31', 3, d)).map((t) => t.tag)).toEqual(['2026-12-29', '2026-12-28', '2026-12-26'])
    expect(await ladeVerlauf('2026-12-31', 7, d)).toHaveLength(5)
  })
})
