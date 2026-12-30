import type { Eintrag } from '../daten/db'
import { ZIEL } from '../daten/tagebuch'

/** Eine Ähre mit 30 Körnern. Jedes Gramm füllt ein Korn in der Farbe seiner Gruppe. */
export function Aehre({ eintraege }: { eintraege: Eintrag[] }) {
  let bis = 0
  const stufen = eintraege.map((e) => ({ bis: (bis += e.ballaststoffe), gruppe: e.gruppe }))
  return (
    <svg className="aehre" viewBox="0 0 336 78" aria-hidden="true">
      <path d="M2 39H316" className="halm" />
      {Array.from({ length: ZIEL }, (_, i) => {
        // Wie beim Runden der Zahl: Ab einem halben Gramm ist das Korn voll.
        const gruppe = stufen.find((s) => s.bis >= i + 0.5)?.gruppe
        const x = 28 + Math.floor(i / 2) * 20
        const drehung = i % 2 === 0 ? -48 : 48
        const y = i % 2 === 0 ? 22 : 56
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${drehung})`}>
            <path key={gruppe ?? 'leer'} d="M-17 0C-9-10 7-10 17 0C7 10-9 10-17 0Z" className={gruppe ? `korn g-${gruppe}` : 'platz'} />
          </g>
        )
      })}
    </svg>
  )
}
