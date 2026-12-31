import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { AbzeichenBereich } from '../komponenten/AbzeichenBereich'
import { useHeute } from '../komponenten/useHeute'
import { Wochenstand } from '../komponenten/Wochenstand'
import { db, type Eintrag } from '../daten/db'
import { formatiereTag, plusTage } from '../daten/kalender'
import { GRUPPEN } from '../daten/lebensmittel'
import { ganzeGramm, ladeVerlauf, summe, ZIEL } from '../daten/tagebuch'

export function VerlaufSeite() {
  const heute = useHeute()
  const gestern = plusTage(heute, -1)
  const verlauf = useLiveQuery(() => ladeVerlauf(heute), [heute])
  const alle = useLiveQuery(() => db.eintraege.toArray())
  if (!verlauf || !alle) return null
  const frueher = verlauf.filter((t) => t.tag !== gestern)

  return (
    <>
      <h1>Verlauf</h1>
      <Wochenstand eintraege={alle} heute={heute} />
      <p>Tippe einen Tag an, um ihn anzusehen oder etwas nachzutragen.</p>
      {/* Heute und gestern stehen immer da, damit sich das Abendessen nachtragen lässt. */}
      <ul className="tage">
        <Tageszeile name="Heute" ziel="/" leer="Eintragen" eintraege={alle.filter((e) => e.tag === heute)} />
        <Tageszeile name="Gestern" ziel={`/tag/${gestern}`} leer="Nachtragen" eintraege={alle.filter((e) => e.tag === gestern)} />
      </ul>

      <AbzeichenBereich eintraege={alle} />

      {frueher.length > 0 && (
        <>
          <h2>Frühere Tage</h2>
          <ul className="tage">
            {frueher.map((t) => (
              <Tageszeile key={t.tag} name={formatiereTag(t.tag, { weekday: 'short', day: 'numeric', month: 'long' })} ziel={`/tag/${t.tag}`} eintraege={t.eintraege} />
            ))}
          </ul>
        </>
      )}
    </>
  )
}

/** Ein Tag mit Summe und Balken. Ohne Einträge steht statt der Summe der Text aus „leer“. */
function Tageszeile({ name, ziel, leer, eintraege }: { name: string; ziel: string; leer?: string; eintraege: Eintrag[] }) {
  const gesamt = summe(eintraege)
  return (
    <li>
      <Link to={ziel}>
        <span>{name}</span>
        <strong>{eintraege.length > 0 ? `${ganzeGramm(eintraege)} g` : leer}</strong>
        <span className="balken" aria-hidden="true">
          {GRUPPEN.map((g) => {
            const anteil = summe(eintraege.filter((e) => e.gruppe === g.id))
            return anteil > 0 && <span key={g.id} className={`g-${g.id}`} style={{ width: `${(anteil / Math.max(gesamt, ZIEL)) * 100}%` }} />
          })}
        </span>
      </Link>
    </li>
  )
}
