import { describe, expect, it } from 'vitest'
import type { Eintrag } from './db'
import { plusTage, tageAb, type Tag } from './kalender'
import { serien, wochenstand } from './serie'

// Der 28. Dezember 2026 ist ein Montag, die Woche reicht bis in das neue Jahr.
const MONTAG = '2026-12-28'
const eintrag = (tag: Tag, ballaststoffe = 30): Eintrag => ({ tag, name: 'Test', gruppe: 'obst', gramm: 100, ballaststoffe })
/** Eine Woche mit so vielen geschafften Tagen ab Montag. */
const woche = (montag: Tag, tage = 5) => tageAb(montag, tage).map((t) => eintrag(t))
const vorWochen = (n: number) => plusTage(MONTAG, -7 * n)

describe('Wochenstand', () => {
  it('rundet wie die Anzeige: 29,5 g zählen, 29,4 g noch nicht', () => {
    const stand = wochenstand([eintrag(MONTAG, 29.4), eintrag('2026-12-29', 20), eintrag('2026-12-29', 9.5)], '2026-12-31')
    expect(stand.map((t) => t.stand)).toEqual(['eingetragen', 'geschafft', 'leer', 'leer', 'leer', 'leer', 'leer'])
    expect(stand.map((t) => t.tag)).toEqual(tageAb(MONTAG, 7))
  })
  it('geht bis Sonntag, auch über den Jahreswechsel', () => {
    const eintraege = [eintrag('2026-12-27'), eintrag('2027-01-03'), eintrag('2027-01-04')]
    for (const heute of [MONTAG, '2027-01-03']) {
      expect(wochenstand(eintraege, heute).filter((t) => t.stand === 'geschafft').map((t) => t.tag)).toEqual(['2027-01-03'])
    }
  })
})

describe('Serie', () => {
  it('ist ohne Einträge null', () => {
    expect(serien([], MONTAG)).toEqual({ aktuell: 0, laengste: 0 })
  })
  it('zählt eine Woche ab 5 Tagen, auch wenn sie nicht am Stück liegen', () => {
    expect(serien(woche(vorWochen(1), 4), MONTAG).aktuell).toBe(0)
    expect(serien([...woche(vorWochen(1), 4), eintrag(plusTage(MONTAG, -1))], MONTAG).aktuell).toBe(1)
  })
  it('verlängert sich durch die laufende Woche, endet aber nicht durch sie', () => {
    const vorher = [...woche(vorWochen(2)), ...woche(vorWochen(1))]
    expect(serien(vorher, MONTAG).aktuell).toBe(2)
    expect(serien([...vorher, ...woche(MONTAG, 4)], '2027-01-03').aktuell).toBe(2)
    expect(serien([...vorher, ...woche(MONTAG, 5)], '2027-01-01').aktuell).toBe(3)
  })
  it('läuft über den Jahreswechsel weiter', () => {
    const eintraege = [vorWochen(1), MONTAG, '2027-01-04'].flatMap((m) => woche(m))
    expect(serien(eintraege, '2027-01-12')).toEqual({ aktuell: 3, laengste: 3 })
  })
  it('läuft über beide Zeitumstellungen weiter', () => {
    // Umgestellt wird am 29. März und am 25. Oktober 2026, beides Sonntage.
    for (const montag of ['2026-03-16', '2026-10-12']) {
      // Mittwoch bis Sonntag, damit der Tag der Umstellung mitzählt.
      const eintraege = [0, 7, 14, 21].flatMap((n) => tageAb(plusTage(montag, n + 2), 5).map((t) => eintrag(t)))
      expect(serien(eintraege, plusTage(montag, 28)).aktuell).toBe(4)
    }
  })
  it('wird durch eine leere Woche unterbrochen und merkt sich die längste', () => {
    const eintraege = [6, 5, 4, 2, 1].flatMap((n) => woche(vorWochen(n)))
    expect(serien(eintraege, MONTAG)).toEqual({ aktuell: 2, laengste: 3 })
    expect(serien(eintraege, plusTage(MONTAG, 7))).toEqual({ aktuell: 0, laengste: 3 })
  })
  it('wächst durch einen nachgetragenen Tag', () => {
    const vorher = [...woche(vorWochen(3)), ...woche(vorWochen(2), 4), ...woche(vorWochen(1))]
    expect(serien(vorher, MONTAG)).toEqual({ aktuell: 1, laengste: 1 })
    expect(serien([...vorher, eintrag(plusTage(vorWochen(2), 6))], MONTAG)).toEqual({ aktuell: 3, laengste: 3 })
  })
})
