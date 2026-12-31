import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ChangeEvent } from 'react'
import { gibDateiAus, type Ablage } from '../daten/datei'
import { heute } from '../daten/kalender'
import { erstelleSicherung, leseSicherung, SicherungsFehler, stelleWiederHer, type Sicherung } from '../daten/sicherung'
import { Dialog } from './Dialog'

const MELDUNGEN: Record<Ablage, string> = {
  geteilt: 'Die Sicherung ist weitergegeben.',
  abgebrochen: '',
  heruntergeladen: 'Die Sicherung sollte jetzt in deinen Downloads liegen. Kopiere sie am besten auch an einen Ort außerhalb dieses Geräts.',
}

const datum = (iso: string) => new Date(iso).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })
const anzahl = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`

export function SicherungBereich() {
  // Liegt immer fertig bereit, weil das Teilen-Menü auf dem iPhone sofort nach dem Antippen aufgehen muss.
  const inhalt = useLiveQuery(() => erstelleSicherung())
  const [meldung, setMeldung] = useState('')
  const [fehler, setFehler] = useState('')
  const [neu, setNeu] = useState<Sicherung>()
  const [laeuft, setLaeuft] = useState(false)

  async function fuehreAus(arbeit: () => Promise<void>, beiFehler: string) {
    setMeldung('')
    setFehler('')
    setLaeuft(true)
    try {
      await arbeit()
    } catch (e) {
      setFehler(e instanceof SicherungsFehler ? e.message : beiFehler)
    } finally {
      setLaeuft(false)
    }
  }

  const sichere = (text: string) => fuehreAus(async () => {
    setMeldung(MELDUNGEN[await gibDateiAus(`ballaststoffe-sicherung-${heute()}.json`, text)])
  }, 'Die Sicherung konnte nicht erstellt werden.')

  function waehleDatei(e: ChangeEvent<HTMLInputElement>) {
    const datei = e.target.files?.[0]
    // Sonst meldet der Browser nichts, wenn dieselbe Datei noch einmal gewählt wird.
    e.target.value = ''
    if (datei) void fuehreAus(async () => setNeu(leseSicherung(await datei.text())), 'Die Datei konnte nicht gelesen werden.')
  }

  const ersetze = (s: Sicherung) => fuehreAus(async () => {
    setNeu(undefined)
    await stelleWiederHer(s)
    setMeldung('Deine Einträge sind wiederhergestellt.')
  }, 'Das Wiederherstellen hat nicht geklappt. Deine bisherigen Einträge sind unverändert.')

  return (
    <>
      <p>Eine Sicherung ist eine Datei mit allen deinen Einträgen. Sie ist nicht verschlüsselt. Hebe sie am besten außerhalb dieses Geräts auf, dann kannst du sie auch auf einem neuen Handy einlesen.</p>
      <div className="knopfzeile">
        <button type="button" disabled={laeuft || inhalt === undefined} onClick={() => { if (inhalt !== undefined) void sichere(inhalt) }}>Sicherung erstellen</button>
        <label className="knopf zweit">
          Wiederherstellen
          <input type="file" accept=".json,application/json" disabled={laeuft} onChange={waehleDatei} />
        </label>
      </div>
      <p className="meldung" role="status">{meldung}</p>
      {fehler && <p className="meldung" role="alert">{fehler}</p>}
      {neu && (
        <Dialog titel="Alle Einträge ersetzen?" onSchliessen={() => setNeu(undefined)}>
          <p>
            Die Sicherung vom {datum(neu.erstelltAm)} enthält {anzahl(neu.eintraege.length, 'Eintrag', 'Einträge')}{' '}
            an {anzahl(new Set(neu.eintraege.map((e) => e.tag)).size, 'Tag', 'Tagen')}. Alles, was jetzt in der App steht, wird dadurch ersetzt.
          </p>
          <div className="knopfzeile">
            <button type="button" className="zweit" onClick={() => setNeu(undefined)}>Abbrechen</button>
            <button type="button" onClick={() => void ersetze(neu)}>Ersetzen</button>
          </div>
        </Dialog>
      )}
    </>
  )
}
