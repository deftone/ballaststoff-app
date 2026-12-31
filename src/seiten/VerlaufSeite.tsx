import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { AbzeichenBereich } from '../komponenten/AbzeichenBereich'
import { useHeute } from '../komponenten/useHeute'
import { Wochenstand } from '../komponenten/Wochenstand'
import { db } from '../daten/db'
import { formatiereTag, plusTage } from '../daten/kalender'
import { GRUPPEN } from '../daten/lebensmittel'
import { ganzeGramm, ladeVerlauf, summe, ZIEL } from '../daten/tagebuch'

export function VerlaufSeite() {
  const heute = useHeute()
  const gestern = plusTage(heute, -1)
  const verlauf = useLiveQuery(() => ladeVerlauf(heute), [heute])
  const alle = useLiveQuery(() => db.eintraege.toArray())
  if (!verlauf || !alle) return null
  // Gestern steht immer da, damit sich das Abendessen nachtragen lässt.
  const tage = verlauf[0]?.tag === gestern ? verlauf : [{ tag: gestern, eintraege: [] }, ...verlauf]

  return (
    <>
      <h1>Verlauf</h1>
      <Wochenstand eintraege={alle} heute={heute} />
      <AbzeichenBereich eintraege={alle} />
      <h2>Tage</h2>
      <p>Tippe einen Tag an, um ihn anzusehen oder etwas nachzutragen.</p>
      <ul className="tage">
        {tage.map((t) => {
          const gesamt = summe(t.eintraege)
          return (
            <li key={t.tag}>
              <Link to={`/tag/${t.tag}`}>
                <span>{t.tag === gestern ? 'Gestern' : formatiereTag(t.tag, { weekday: 'short', day: 'numeric', month: 'long' })}</span>
                <strong>{t.eintraege.length > 0 ? `${ganzeGramm(t.eintraege)} g` : 'Nachtragen'}</strong>
                <span className="balken" aria-hidden="true">
                  {GRUPPEN.map((g) => {
                    const anteil = summe(t.eintraege.filter((e) => e.gruppe === g.id))
                    return anteil > 0 && <span key={g.id} className={`g-${g.id}`} style={{ width: `${(anteil / Math.max(gesamt, ZIEL)) * 100}%` }} />
                  })}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
