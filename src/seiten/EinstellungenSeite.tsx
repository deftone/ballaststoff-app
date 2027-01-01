import { AbzeichenEinstellung } from '../komponenten/AbzeichenEinstellung'
import { SicherungBereich } from '../komponenten/SicherungBereich'
import { VerlaufEinstellung } from '../komponenten/VerlaufEinstellung'

export function EinstellungenSeite() {
  return (
    <>
      <h1>Einstellungen</h1>

      <h2>Verlauf</h2>
      <VerlaufEinstellung />

      <h2>Abzeichen</h2>
      <AbzeichenEinstellung />

      <h2>Sicherung</h2>
      <SicherungBereich />
    </>
  )
}
