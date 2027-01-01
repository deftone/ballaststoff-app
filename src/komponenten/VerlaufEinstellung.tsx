import { useState } from 'react'
import { ladeTageImVerlauf, speichereTageImVerlauf, TAGE_AUSWAHL, type TageImVerlauf } from '../daten/einstellungen'

export function VerlaufEinstellung() {
  const [auswahl, setAuswahl] = useState(ladeTageImVerlauf)
  const [fehler, setFehler] = useState(false)

  function waehle(wert: TageImVerlauf) {
    const gespeichert = speichereTageImVerlauf(wert)
    setFehler(!gespeichert)
    if (gespeichert) setAuswahl(wert)
  }

  return (
    <>
      <fieldset>
        <legend>Wie viele frühere Tage möchtest du sehen?</legend>
        {TAGE_AUSWAHL.map((t) => (
          <label key={t} className="wahl">
            <input type="radio" name="tage-im-verlauf" checked={auswahl === t} onChange={() => waehle(t)} />
            {t} Tage
          </label>
        ))}
      </fieldset>
      {fehler && <p className="meldung" role="alert">Das Speichern hat nicht geklappt. Vielleicht blockiert dein Browser Websitedaten.</p>}
      <p>Heute und gestern siehst du immer. Ältere Tage bleiben gespeichert und zählen weiter mit.</p>
    </>
  )
}
