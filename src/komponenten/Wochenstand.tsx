import type { Eintrag } from '../daten/db'
import { formatiereTag, type Tag } from '../daten/kalender'
import { serien, wochenstand } from '../daten/serie'
import { TAGE_PRO_WOCHE, ZIEL } from '../daten/tagebuch'

/** Die laufende Woche als sieben Punkte, darunter die Serie. Hier steht nur, was da ist, nie, was fehlt. */
export function Wochenstand({ eintraege, heute }: { eintraege: Eintrag[]; heute: Tag }) {
  const woche = wochenstand(eintraege, heute)
  const { aktuell, laengste } = serien(eintraege, heute)
  const geschafft = woche.filter((t) => t.stand === 'geschafft').length
  const name = (tag: Tag) => formatiereTag(tag, { weekday: 'long' })
  const beschreibung = [
    `Heute ist ${name(heute)}.`,
    ...woche.filter((t) => t.stand !== 'leer').map((t) => `${name(t.tag)}: ${t.stand === 'geschafft' ? `${ZIEL} g geschafft` : 'eingetragen'}.`),
  ].join(' ')

  return (
    <section className="woche" aria-label="Diese Woche">
      <div className="wochenzeile">
        <div className="punkte" role="img" aria-label={beschreibung}>
          {woche.map((t) => (
            <span key={t.tag} className={t.tag === heute ? `${t.stand} heute` : t.stand}>
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10.5" />
                {t.stand === 'geschafft' && <path d="M7 12.5l3.5 3.5L17 8.5" />}
              </svg>
              {formatiereTag(t.tag, { weekday: 'short' })}
            </span>
          ))}
        </div>
        {geschafft > 0 && (
          <div>
            {geschafft >= TAGE_PRO_WOCHE && <p><strong>Woche geschafft</strong></p>}
            <p>{geschafft} {geschafft === 1 ? 'Tag' : 'Tage'} mit {ZIEL} g</p>
          </div>
        )}
      </div>
      <p className="klein">Ab {TAGE_PRO_WOCHE} Tagen zählt die Woche.</p>
      {aktuell >= 2 && <p><strong>{aktuell} Wochen in Folge geschafft</strong></p>}
      {laengste >= 2 && laengste > aktuell && <p>Längste Serie: {laengste} Wochen</p>}
    </section>
  )
}
