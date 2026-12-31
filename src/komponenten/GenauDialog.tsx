import { useState, type FormEvent } from 'react'
import { finde, GRUPPEN, LEBENSMITTEL } from '../daten/lebensmittel'
import { alsText, berechne, liesGramm, trageEin } from '../daten/tagebuch'
import type { Tag } from '../daten/kalender'
import { Dialog } from './Dialog'

interface Props {
  tag: Tag
  /** Führt das Eintragen aus und meldet neue Abzeichen. */
  trage: (eintragen: () => Promise<void>) => Promise<void>
  onSchliessen: () => void
}

export function GenauDialog({ tag, trage, onSchliessen }: Props) {
  const [auswahl, setAuswahl] = useState('')
  const [menge, setMenge] = useState('')
  const [fehler, setFehler] = useState<string>()
  const lebensmittel = finde(auswahl)
  const gramm = liesGramm(menge)

  async function speichere(e: FormEvent) {
    e.preventDefault()
    if (!lebensmittel) return setFehler('Bitte wähle ein Lebensmittel.')
    if (gramm === undefined) return setFehler('Bitte gib die Menge in Gramm ein, zum Beispiel 100.')
    try {
      await trage(() => trageEin(tag, lebensmittel, gramm))
      onSchliessen()
    } catch {
      setFehler('Das Speichern hat nicht geklappt. Lade die App neu und versuche es noch einmal.')
    }
  }

  return (
    <Dialog titel="Genau eintragen" onSchliessen={onSchliessen}>
      <form onSubmit={(e) => void speichere(e)}>
        <label className="feld">
          Lebensmittel
          <select value={auswahl} onChange={(e) => { setAuswahl(e.target.value); setFehler(undefined) }}>
            <option value="" disabled>Bitte wählen</option>
            {GRUPPEN.map((g) => (
              <optgroup key={g.id} label={g.name}>
                {LEBENSMITTEL.filter((l) => l.gruppe === g.id).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="feld">
          Menge in Gramm
          <input inputMode="decimal" autoComplete="off" maxLength={8} value={menge} onChange={(e) => { setMenge(e.target.value); setFehler(undefined) }} />
        </label>
        {fehler
          ? <p className="meldung" role="alert">{fehler}</p>
          : (
            <p className="ergebnis" aria-live="polite">
              {lebensmittel && gramm !== undefined
                ? <>Etwa <strong>{alsText(berechne(lebensmittel, gramm))} g</strong> Ballaststoffe</>
                : lebensmittel ? `${alsText(lebensmittel.pro100)} g Ballaststoffe in 100 g` : 'Die App rechnet die Ballaststoffe aus.'}
            </p>
          )}
        <div className="knopfzeile">
          <button type="submit">Eintragen</button>
          <button type="button" className="zweit" onClick={onSchliessen}>Abbrechen</button>
        </div>
      </form>
    </Dialog>
  )
}
