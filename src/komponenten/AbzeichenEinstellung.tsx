import { useState } from 'react'
import { ladeAbzeichenSichtbar, speichereAbzeichenSichtbar } from '../daten/einstellungen'

export function AbzeichenEinstellung() {
  const [sichtbar, setSichtbar] = useState(ladeAbzeichenSichtbar)
  const [fehler, setFehler] = useState(false)

  function stelleUm(wert: boolean) {
    const gespeichert = speichereAbzeichenSichtbar(wert)
    setFehler(!gespeichert)
    if (gespeichert) setSichtbar(wert)
  }

  return (
    <>
      <label className="wahl">
        <input type="checkbox" checked={sichtbar} onChange={(e) => stelleUm(e.target.checked)} />
        Abzeichen anzeigen
      </label>
      {fehler && <p className="meldung" role="alert">Das Speichern hat nicht geklappt. Vielleicht blockiert dein Browser Websitedaten.</p>}
      <p>Ohne Haken siehst du keine Abzeichen und keine Hinweise darauf. Blendest du sie wieder ein, ist alles noch da.</p>
    </>
  )
}
