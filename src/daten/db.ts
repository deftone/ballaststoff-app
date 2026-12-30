import Dexie, { type Table } from 'dexie'
import type { Tag } from './kalender'
import type { GruppeId } from './lebensmittel'

export interface Eintrag {
  id?: number
  tag: Tag
  /** Gesetzt, wenn der Eintrag von einer Kachel kommt. Dann zählt er dort mit. */
  kachelId?: string
  /** Name, Gruppe und Wert stehen mit dabei, damit alte Tage gleich bleiben, wenn sich die Tabelle ändert. */
  name: string
  gruppe: GruppeId
  /** Gegessene Menge in Gramm. */
  gramm: number
  /** Ballaststoffe in Gramm, ungerundet. */
  ballaststoffe: number
}

/** Die lokale Datenbank im Browser. Neue Tabellen kommen in eine neue version(). */
export class AppDatenbank extends Dexie {
  eintraege!: Table<Eintrag, number>

  constructor(name = 'ballaststoff-app') {
    super(name)
    this.version(1).stores({ eintraege: '++id, tag' })
  }
}

export const db = new AppDatenbank()
