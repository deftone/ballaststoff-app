import type { Eintrag } from './db'
import { montagVon, plusTage, tageAb, type Tag } from './kalender'
import { ganzeGramm, TAGE_PRO_WOCHE, ZIEL } from './tagebuch'

export interface Wochentag {
  tag: Tag
  stand: 'geschafft' | 'eingetragen' | 'leer'
}

export interface Serien {
  /** Geschaffte Wochen direkt hintereinander bis jetzt. */
  aktuell: number
  laengste: number
}

/** Alle Einträge je Tag, der früheste Tag zuerst. */
export function nachTagen(eintraege: Eintrag[]): Map<Tag, Eintrag[]> {
  const tage = new Map<Tag, Eintrag[]>()
  for (const e of eintraege) {
    const liste = tage.get(e.tag)
    if (liste) liste.push(e)
    else tage.set(e.tag, [e])
  }
  return new Map([...tage].sort(([a], [b]) => a.localeCompare(b)))
}

export function istGeschafft(eintraege: Eintrag[]): boolean {
  return ganzeGramm(eintraege) >= ZIEL
}

/** Montag bis Sonntag der Woche, in der dieser Tag liegt. */
export function wochenstand(eintraege: Eintrag[], heute: Tag): Wochentag[] {
  const tage = nachTagen(eintraege)
  return tageAb(montagVon(heute), 7).map((tag) => {
    const liste = tage.get(tag)
    return { tag, stand: !liste ? 'leer' : istGeschafft(liste) ? 'geschafft' : 'eingetragen' }
  })
}

export function serien(eintraege: Eintrag[], heute: Tag): Serien {
  const tageJeWoche = new Map<Tag, number>()
  for (const [tag, liste] of nachTagen(eintraege)) {
    if (tag > heute || !istGeschafft(liste)) continue
    const montag = montagVon(tag)
    tageJeWoche.set(montag, (tageJeWoche.get(montag) ?? 0) + 1)
  }
  const zaehlt = (montag: Tag) => (tageJeWoche.get(montag) ?? 0) >= TAGE_PRO_WOCHE
  /** Zählt von dieser Woche an rückwärts. */
  const laengeBis = (montag: Tag) => {
    let laenge = 0
    while (zaehlt(plusTage(montag, -7 * laenge))) laenge++
    return laenge
  }

  const dieseWoche = montagVon(heute)
  return {
    // Die laufende Woche kann die Serie nur verlängern. Solange sie nicht zählt, gilt der Stand der letzten Woche.
    aktuell: laengeBis(zaehlt(dieseWoche) ? dieseWoche : plusTage(dieseWoche, -7)),
    laengste: Math.max(0, ...[...tageJeWoche.keys()].map(laengeBis)),
  }
}
