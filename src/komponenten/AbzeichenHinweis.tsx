import { useEffect } from 'react'
import type { Abzeichen } from '../daten/abzeichen'

const SICHTBAR_MS = 6000

/** Meldet neue Abzeichen am unteren Rand und verschwindet von selbst. */
export function AbzeichenHinweis({ neue, onSchliessen }: { neue: Abzeichen[]; onSchliessen: () => void }) {
  useEffect(() => {
    if (neue.length === 0) return
    const wecker = setTimeout(onSchliessen, SICHTBAR_MS)
    return () => clearTimeout(wecker)
  }, [neue, onSchliessen])

  // Der leere Rahmen bleibt stehen, sonst lesen Vorleseprogramme die Meldung nicht zuverlässig vor.
  return (
    <div className="abzeichenhinweis" role="status">
      {neue.length > 0 && (
        <div>
          <span>{neue.length === 1 ? 'Neues Abzeichen' : 'Neue Abzeichen'}: <strong>{neue.map((a) => a.name).join(', ')}</strong></span>
          <button type="button" className="zweit" onClick={onSchliessen}>Schließen</button>
        </div>
      )}
    </div>
  )
}
