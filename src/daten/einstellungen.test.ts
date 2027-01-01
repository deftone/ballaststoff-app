import { describe, expect, it } from 'vitest'
import { ladeAbzeichenSichtbar, ladeTageImVerlauf, speichereAbzeichenSichtbar, speichereTageImVerlauf, TAGE_AUSWAHL } from './einstellungen'

/** Ein Speicher wie localStorage, nur im Arbeitsspeicher. */
function testSpeicher(vorgabe?: string) {
  let wert = vorgabe ?? null
  return { getItem: () => wert, setItem: (_: string, neu: string) => { wert = neu } }
}

describe('Abzeichen', () => {
  it('sind ohne Einstellung und bei ungültigen Werten sichtbar', () => {
    expect(ladeAbzeichenSichtbar(testSpeicher())).toBe(true)
    expect(ladeAbzeichenSichtbar(testSpeicher('quatsch'))).toBe(true)
  })
  it('lassen sich ausblenden und wieder einblenden', () => {
    const speicher = testSpeicher()
    for (const sichtbar of [false, true]) {
      expect(speichereAbzeichenSichtbar(sichtbar, speicher)).toBe(true)
      expect(ladeAbzeichenSichtbar(speicher)).toBe(sichtbar)
    }
  })
  it('kommen mit einem gesperrten Speicher zurecht', () => {
    const gesperrt = () => { throw new Error('gesperrt') }
    expect(ladeAbzeichenSichtbar({ getItem: gesperrt })).toBe(true)
    expect(speichereAbzeichenSichtbar(false, { setItem: gesperrt })).toBe(false)
  })
})

describe('Tage im Verlauf', () => {
  it('sind ohne Einstellung und bei ungültigen Werten sieben', () => {
    expect(ladeTageImVerlauf(testSpeicher())).toBe(7)
    for (const wert of ['', '1', '4', '0', '-1', 'quatsch']) expect(ladeTageImVerlauf(testSpeicher(wert))).toBe(7)
  })
  it('merken sich jede Auswahl', () => {
    const speicher = testSpeicher()
    for (const wert of TAGE_AUSWAHL) {
      expect(speichereTageImVerlauf(wert, speicher)).toBe(true)
      expect(ladeTageImVerlauf(speicher)).toBe(wert)
    }
  })
  it('kommen mit einem gesperrten Speicher zurecht', () => {
    const gesperrt = () => { throw new Error('gesperrt') }
    expect(ladeTageImVerlauf({ getItem: gesperrt })).toBe(7)
    expect(speichereTageImVerlauf(3, { setItem: gesperrt })).toBe(false)
  })
})
