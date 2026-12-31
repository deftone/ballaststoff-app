import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppDatenbank } from './db'
import { finde, KACHELN } from './lebensmittel'
import { erstelleSicherung, leseSicherung, SicherungsFehler, stelleWiederHer } from './sicherung'
import { trageEin, trageKachelEin } from './tagebuch'

let d: AppDatenbank
let nummer = 0
beforeEach(async () => {
  d = new AppDatenbank(`sicherung-${nummer++}`)
  await trageKachelEin('2026-12-30', KACHELN[0]!, d)
  await trageEin('2026-12-31', finde('haferflocken')!, 62.5, undefined, d)
})

/** Eine gültige Sicherung, an der einzelne Teile ausgetauscht sind. */
async function mit(teile: object): Promise<string> {
  return JSON.stringify({ ...JSON.parse(await erstelleSicherung(d)), ...teile })
}

describe('Sicherung', () => {
  it('stellt nach dem Löschen alles gleich wieder her', async () => {
    const vorher = await d.eintraege.toArray()
    const text = await erstelleSicherung(d, new Date('2026-12-31T12:00:00Z'))
    await d.eintraege.clear()
    const s = leseSicherung(text)
    expect(s.erstelltAm).toBe('2026-12-31T12:00:00.000Z')
    await stelleWiederHer(s, d)
    expect(vorher).toHaveLength(2)
    expect(await d.eintraege.toArray()).toEqual(vorher)
  })

  it('ersetzt den jetzigen Stand, und danach lässt sich weiter eintragen', async () => {
    const s = leseSicherung(await erstelleSicherung(d))
    await trageEin('2026-12-31', finde('linsen')!, 100, undefined, d)
    const neu = new AppDatenbank(`sicherung-neu-${nummer}`)
    for (const ziel of [d, neu]) {
      await stelleWiederHer(s, ziel)
      expect(await ziel.eintraege.toArray()).toEqual(s.eintraege)
      await trageEin('2026-12-31', finde('apfel')!, 100, undefined, ziel)
      expect(await ziel.eintraege.count()).toBe(3)
    }
  })

  it('enthält jede Tabelle der Datenbank', async () => {
    // Schlägt dieser Test fehl, fehlt eine neue Tabelle in sicherung.ts.
    const { app, art, formatVersion, erstelltAm, ...tabellen } = JSON.parse(await erstelleSicherung(d))
    expect(Object.keys(tabellen).sort()).toEqual(d.tables.map((t) => t.name).sort())
  })

  it('kommt mit einem leeren Tagebuch zurecht', async () => {
    await d.eintraege.clear()
    expect(leseSicherung(await erstelleSicherung(d)).eintraege).toEqual([])
  })

  it('lehnt fremde, neuere und beschädigte Dateien ab', async () => {
    const [e] = await d.eintraege.toArray()
    const ganz = await erstelleSicherung(d)
    for (const text of ['', 'Hallo', 'null', '[]', '{}', ganz.slice(0, -5), await mit({ app: 'my-hello-fresh-app' })]) {
      expect(() => leseSicherung(text), text).toThrow(SicherungsFehler)
    }
    expect(() => leseSicherung('{}')).toThrow('keine Sicherung dieser App')
    const neuer = await mit({ formatVersion: 2 })
    expect(() => leseSicherung(neuer)).toThrow('neueren Fassung')
    for (const teile of [
      { formatVersion: undefined }, { erstelltAm: 'gestern' }, { eintraege: undefined }, { eintraege: [null] }, { eintraege: [e, e] },
      ...[{ id: undefined }, { id: 0 }, { tag: '2026-02-30' }, { name: '' }, { gruppe: 'fleisch' }, { gramm: '50' }, { gramm: 0 },
        { ballaststoffe: -1 }, { ballaststoffe: null }, { kachelId: 5 }].map((f) => ({ eintraege: [{ ...e, ...f }] })),
    ]) {
      const text = await mit(teile)
      expect(() => leseSicherung(text), text).toThrow('beschädigt')
    }
  })

  it('behält den alten Stand, wenn das Ersetzen scheitert', async () => {
    const vorher = await d.eintraege.toArray()
    const doppelt = { erstelltAm: '2026-12-31T12:00:00Z', eintraege: [vorher[0]!, vorher[0]!] }
    await expect(stelleWiederHer(doppelt, d)).rejects.toThrow()
    expect(await d.eintraege.toArray()).toEqual(vorher)
  })
})
