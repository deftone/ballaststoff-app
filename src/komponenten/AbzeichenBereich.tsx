import { abzeichenStand } from '../daten/abzeichen'
import type { Eintrag } from '../daten/db'
import { formatiereTag } from '../daten/kalender'
import { AbzeichenBild } from './AbzeichenBild'

export function AbzeichenBereich({ eintraege }: { eintraege: Eintrag[] }) {
  const stand = abzeichenStand(eintraege)
  const erreicht = stand.filter((s) => s.tag)
  const offen = stand.filter((s) => !s.tag)

  return (
    <section aria-labelledby="abzeichen-titel">
      <h2 id="abzeichen-titel">Abzeichen</h2>
      {erreicht.length > 0 && (
        <ul className="abzeichen">
          {erreicht.map(({ abzeichen: a, tag }) => (
            <li key={a.id}>
              <AbzeichenBild abzeichen={a} erreicht />
              <span>
                <strong>{a.name}</strong>
                <small>{a.satz}{tag && <>, <span className="datum">am {formatiereTag(tag, { day: 'numeric', month: 'numeric', year: 'numeric' })}</span></>}</small>
              </span>
            </li>
          ))}
        </ul>
      )}
      {offen.length > 0 && (
        <details className="offene">
          <summary>{erreicht.length > 0 ? 'Weitere Abzeichen' : 'Abzeichen ansehen'}</summary>
          <ul className="abzeichen">
            {offen.map(({ abzeichen: a }) => (
              <li key={a.id}>
                <AbzeichenBild abzeichen={a} erreicht={false} />
                <span>{a.name}<small>{a.einladung}</small></span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
