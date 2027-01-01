/** Wie viele Tage der Verlauf zeigen kann, heute und gestern mitgezählt. Ältere bleiben gespeichert und zählen für Serie und Abzeichen. */
export const TAGE_AUSWAHL = [2, 3, 5, 7, 10, 14] as const

export type TageImVerlauf = (typeof TAGE_AUSWAHL)[number]

const VOREINSTELLUNG: TageImVerlauf = 7
const TAGE_SCHLUESSEL = 'ballaststoff-app.tage-im-verlauf'
const ABZEICHEN_SCHLUESSEL = 'ballaststoff-app.abzeichen-sichtbar'

/** Ob Abzeichen zu sehen sind, im Verlauf und als Hinweis nach dem Eintragen. Ohne Einstellung ja. */
export function ladeAbzeichenSichtbar(speicher?: Pick<Storage, 'getItem'>): boolean {
  try {
    return (speicher ?? localStorage).getItem(ABZEICHEN_SCHLUESSEL) !== 'nein'
  } catch {
    // Manche Browser sperren den Speicher, zum Beispiel wenn Websitedaten blockiert sind.
    return true
  }
}

/** Ergibt false, wenn der Browser das Speichern ablehnt. */
export function speichereAbzeichenSichtbar(sichtbar: boolean, speicher?: Pick<Storage, 'setItem'>): boolean {
  try {
    (speicher ?? localStorage).setItem(ABZEICHEN_SCHLUESSEL, sichtbar ? 'ja' : 'nein')
    return true
  } catch {
    return false
  }
}

/** Liest die Einstellung. Fehlt sie oder ist sie ungültig, gilt die Voreinstellung. */
export function ladeTageImVerlauf(speicher?: Pick<Storage, 'getItem'>): TageImVerlauf {
  try {
    const wert = (speicher ?? localStorage).getItem(TAGE_SCHLUESSEL)
    return TAGE_AUSWAHL.find((t) => String(t) === wert) ?? VOREINSTELLUNG
  } catch {
    return VOREINSTELLUNG
  }
}

/** Ergibt false, wenn der Browser das Speichern ablehnt. */
export function speichereTageImVerlauf(wert: TageImVerlauf, speicher?: Pick<Storage, 'setItem'>): boolean {
  try {
    (speicher ?? localStorage).setItem(TAGE_SCHLUESSEL, String(wert))
    return true
  } catch {
    return false
  }
}
