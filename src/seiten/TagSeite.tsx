import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { AbzeichenHinweis } from '../komponenten/AbzeichenHinweis'
import { Aehre } from '../komponenten/Aehre'
import { GenauDialog } from '../komponenten/GenauDialog'
import { Symbol } from '../komponenten/Symbol'
import { useHeute } from '../komponenten/useHeute'
import { trageMitAbzeichen, type Abzeichen } from '../daten/abzeichen'
import { ladeAbzeichenSichtbar } from '../daten/einstellungen'
import { formatiereTag, istTag, plusTage, type Tag } from '../daten/kalender'
import { finde, GRUPPEN, KACHELN } from '../daten/lebensmittel'
import { alsText, berechne, entferne, ganzeGramm, ladeTag, nimmZurueck, trageKachelEin, ZIEL, zuspruch } from '../daten/tagebuch'

export function HeuteSeite() {
  const heute = useHeute()
  // Der Schlüssel setzt um Mitternacht alles zurück, auch einen noch offenen Dialog.
  return <Tagesansicht key={heute} tag={heute} heute={heute} />
}

/** Ein früherer Tag aus dem Verlauf, zum Ansehen und Nachtragen. */
export function FruehererTagSeite() {
  const { tag } = useParams()
  const heute = useHeute()
  if (!istTag(tag) || tag >= heute) return <Navigate to="/" replace />
  return <Tagesansicht key={tag} tag={tag} heute={heute} />
}

function Tagesansicht({ tag, heute }: { tag: Tag; heute: Tag }) {
  const istHeute = tag === heute
  const gestern = plusTage(heute, -1)
  const eintraege = useLiveQuery(() => ladeTag(tag), [tag])
  const [dialogOffen, setDialogOffen] = useState(false)
  const [abzeichenSichtbar] = useState(ladeAbzeichenSichtbar)
  const [neueAbzeichen, setNeueAbzeichen] = useState<Abzeichen[]>([])
  const schliesseHinweis = useCallback(() => setNeueAbzeichen([]), [])
  const [standSichtbar, setStandSichtbar] = useState(true)
  const stand = useRef<HTMLHeadingElement>(null)
  const geladen = eintraege !== undefined

  useEffect(() => {
    if (!stand.current) return
    const waechter = new IntersectionObserver(([e]) => setStandSichtbar(e?.isIntersecting ?? true))
    waechter.observe(stand.current)
    return () => waechter.disconnect()
  }, [geladen])

  async function trage(eintragen: () => Promise<void>) {
    const neue = await trageMitAbzeichen(eintragen)
    if (abzeichenSichtbar && neue.length > 0) setNeueAbzeichen(neue)
  }

  if (!eintraege) return null
  const gramm = ganzeGramm(eintraege)

  return (
    <>
      <section className="tafel">
        <p>{istHeute && 'Heute, '}{tag === gestern && 'Gestern, '}{formatiereTag(tag, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1 ref={stand} aria-live="polite">{gramm} von {ZIEL} g</h1>
        <Aehre eintraege={eintraege} />
        <p>{zuspruch(gramm)}</p>
      </section>

      <div className="aktionsleiste">
        {!standSichtbar && <strong aria-hidden="true">{gramm} von {ZIEL} g</strong>}
        <button type="button" onClick={() => setDialogOffen(true)}>Genau eintragen</button>
      </div>

      <p className="zurueck">
        {istHeute ? <Link to={`/tag/${gestern}`}>Gestern nachtragen</Link> : <Link to="/verlauf">Zurück zum Verlauf</Link>}
      </p>

      {GRUPPEN.map((g) => (
        <section key={g.id} className={`gruppe g-${g.id}`} aria-labelledby={`${g.id}-titel`}>
          <h2 id={`${g.id}-titel`}>{g.name}</h2>
          <div className="kacheln">
            {KACHELN.map((k) => {
              const lebensmittel = finde(k.lebensmittelId)
              if (lebensmittel?.gruppe !== g.id) return null
              const anzahl = eintraege.filter((e) => e.kachelId === k.id).length
              return (
                <div key={k.id} className={anzahl > 0 ? 'kachel gewaehlt' : 'kachel'}>
                  <button type="button" className="plus" onClick={() => void trage(() => trageKachelEin(tag, k))}>
                    <strong>{k.name}</strong>
                    <span>{k.portion}, {`${k.gramm}\u00A0g`}</span>
                    <span className="wert">+{alsText(berechne(lebensmittel, k.gramm))} g</span>
                  </button>
                  {anzahl > 0 && (
                    <button type="button" className="weniger" aria-label={`Eine Portion ${k.name} zurücknehmen, ${anzahl} eingetragen`} onClick={() => void nimmZurueck(tag, k.id)}>
                      <Symbol name="minus" /><span aria-hidden="true">{anzahl}×</span>
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}

      {eintraege.length > 0 && (
        <section>
          <h2>Eingetragen</h2>
          <ul className="liste">
            {eintraege.map((e) => (
              <li key={e.id} className={`g-${e.gruppe}`}>
                <span><strong>{e.name}</strong><small>{alsText(e.gramm)} g, davon {alsText(e.ballaststoffe)} g Ballaststoffe</small></span>
                <button type="button" className="zweit" aria-label={`${e.name}, ${alsText(e.gramm)} g entfernen`} onClick={() => { if (e.id !== undefined) void entferne(e.id) }}>Entfernen</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AbzeichenHinweis neue={neueAbzeichen} onSchliessen={schliesseHinweis} />
      {dialogOffen && <GenauDialog tag={tag} trage={trage} onSchliessen={() => setDialogOffen(false)} />}
    </>
  )
}
