export const GRUPPEN = [
  { id: 'getreide', name: 'Getreide' },
  { id: 'huelsenfruechte', name: 'Hülsenfrüchte' },
  { id: 'gemuese', name: 'Gemüse und Kartoffeln' },
  { id: 'obst', name: 'Obst' },
  { id: 'nuesse', name: 'Nüsse und Samen' },
] as const

export type GruppeId = (typeof GRUPPEN)[number]['id']

export interface Lebensmittel {
  id: string
  name: string
  gruppe: GruppeId
  /** Gramm Ballaststoffe in 100 g, im Zustand, der im Namen steht (trocken oder gekocht). */
  pro100: number
}

/**
 * Gerundete Richtwerte. Quellen schwanken je nach Sorte und Messung, bei Hülsenfrüchten besonders stark.
 * Quellen: DGE (Referenzwerte Tabelle 3, Flyer und FAQ Ballaststoffe), DKV-Tabelle nach Biesalski,
 * Helios Klinikum Berlin-Zehlendorf, Bahn-BKK (Vollkornbrötchen, Dicke Bohnen). „Gemischt“ ist aus der Gruppe geschätzt.
 * Trockenwerte: Hülsenfrüchte nach UGB (Elmadfa), Dicke Bohnen nach USDA. Nudeln, Reis, Couscous, Quinoa und
 * Kidneybohnen sind gerundet aus Herstellerangaben und Nährwerttabellen, die teils weit auseinanderliegen.
 * Tofu ist ein vorsichtiger Richtwert, Hersteller nennen 1 bis 4 g.
 * Die Zahlen lassen sich ändern. Frühere Einträge behalten den Wert, mit dem sie gespeichert wurden.
 */
const WERTE: Record<GruppeId, Record<string, [name: string, pro100: number]>> = {
  getreide: {
    couscous: ['Couscous, trocken', 5],
    haferflocken: ['Haferflocken', 9.5],
    haferkleie: ['Haferkleie', 19],
    knaeckebrot: ['Knäckebrot (Roggen)', 14],
    mischbrot: ['Mischbrot', 5],
    muesli: ['Müsli', 10],
    nudeln: ['Nudeln, trocken', 3],
    quinoa: ['Quinoa, trocken', 7],
    reis: ['Reis, trocken', 1.5],
    vollkornbrot: ['Vollkornbrot', 8],
    vollkornbroetchen: ['Vollkornbrötchen', 6.8],
    vollkornnudeln: ['Vollkornnudeln, trocken', 8],
    vollkornreis: ['Vollkornreis, trocken', 3],
    weissbrot: ['Weißbrot, helle Brötchen', 3.2],
    weizenkleie: ['Weizenkleie', 45],
  },
  huelsenfruechte: {
    'dicke-bohnen': ['Dicke Bohnen, gekocht', 9],
    'dicke-bohnen-trocken': ['Dicke Bohnen, trocken', 25],
    erbsen: ['Erbsen, gekocht', 5],
    'erbsen-trocken': ['Erbsen, trocken', 17],
    kichererbsen: ['Kichererbsen, gekocht', 4.4],
    'kichererbsen-trocken': ['Kichererbsen, trocken', 16],
    kidneybohnen: ['Kidneybohnen, gekocht', 8.3],
    'kidneybohnen-trocken': ['Kidneybohnen, trocken', 20],
    linsen: ['Linsen, gekocht', 4.6],
    'linsen-trocken': ['Linsen, trocken', 17],
    tofu: ['Tofu', 1.5],
    'weisse-bohnen': ['Weiße Bohnen, gekocht', 7.5],
    'weisse-bohnen-trocken': ['Weiße Bohnen, trocken', 23],
  },
  gemuese: {
    'gemuese-gemischt': ['Gemüse, gemischt', 2.5],
    blumenkohl: ['Blumenkohl', 2.9],
    brokkoli: ['Brokkoli', 3],
    kartoffeln: ['Kartoffeln, gekocht', 1.2],
    kohl: ['Kohl', 2.8],
    moehren: ['Möhren', 2.9],
    paprika: ['Paprika', 2],
    rosenkohl: ['Rosenkohl', 4.4],
    salat: ['Blattsalat', 1.6],
    tomaten: ['Tomaten', 1.3],
  },
  obst: {
    'obst-gemischt': ['Obst, gemischt', 2.2],
    apfel: ['Apfel', 2],
    banane: ['Banane', 2],
    beeren: ['Beeren, gemischt', 3],
    birne: ['Birne', 2.8],
    himbeeren: ['Himbeeren', 4.7],
    kiwi: ['Kiwi', 3.9],
    orange: ['Orange', 2.2],
    trockenobst: ['Trockenobst', 9],
  },
  nuesse: {
    'nuesse-gemischt': ['Nüsse, gemischt', 7],
    chiasamen: ['Chiasamen', 34],
    erdnuesse: ['Erdnüsse', 7.1],
    haselnuesse: ['Haselnüsse', 7.4],
    kuerbiskerne: ['Kürbiskerne', 10],
    leinsamen: ['Leinsamen, geschrotet', 22],
    mandeln: ['Mandeln', 9.8],
    sonnenblumenkerne: ['Sonnenblumenkerne', 8],
    walnuesse: ['Walnüsse', 4.6],
  },
}

export const LEBENSMITTEL: Lebensmittel[] = GRUPPEN.flatMap(({ id: gruppe }) =>
  Object.entries(WERTE[gruppe]).map(([id, [name, pro100]]) => ({ id, name, gruppe, pro100 })),
)

export function finde(id: string): Lebensmittel | undefined {
  return LEBENSMITTEL.find((l) => l.id === id)
}

export interface Kachel {
  id: string
  lebensmittelId: string
  name: string
  portion: string
  gramm: number
}

const kachel = (lebensmittelId: string, name: string, portion: string, gramm: number): Kachel =>
  ({ id: lebensmittelId, lebensmittelId, name, portion, gramm })

/** Die Schnellauswahl. Eine Zeile mehr oder weniger genügt, um sie anzupassen. \u00AD ist eine mögliche Trennstelle in langen Wörtern. */
export const KACHELN: Kachel[] = [
  kachel('vollkornbrot', 'Vollkornbrot', '1 Scheibe', 50),
  kachel('vollkornbroetchen', 'Vollkorn\u00ADbrötchen', '1 Stück', 100),
  kachel('weissbrot', 'Helles Brötchen', '1 Stück', 50),
  kachel('knaeckebrot', 'Knäckebrot', '1 Scheibe', 10),
  kachel('haferflocken', 'Haferflocken', '1 Portion', 50),
  kachel('muesli', 'Müsli', '1 Portion', 50),
  kachel('vollkornnudeln', 'Vollkorn\u00ADnudeln', '1 Portion trocken', 100),
  kachel('nudeln', 'Helle Nudeln', '1 Portion trocken', 100),
  kachel('vollkornreis', 'Vollkornreis', '1 Portion trocken', 60),
  kachel('reis', 'Heller Reis', '1 Portion trocken', 60),
  kachel('linsen', 'Linsen', '1 Portion gekocht', 125),
  kachel('weisse-bohnen', 'Bohnen', '1 Portion gekocht', 125),
  kachel('kichererbsen', 'Kicher\u00ADerbsen', '1 Portion gekocht', 125),
  kachel('tofu', 'Tofu', '1 Portion', 100),
  kachel('gemuese-gemischt', 'Gemüse', '1 Portion', 150),
  kachel('salat', 'Blattsalat', '1 kleine Schüssel', 50),
  kachel('kartoffeln', 'Kartoffeln', '3 mittlere', 250),
  kachel('obst-gemischt', 'Obst', '1 Stück', 125),
  kachel('beeren', 'Beeren', '1 Portion', 125),
  kachel('trockenobst', 'Trockenobst', '1 kleine Handvoll', 25),
  kachel('nuesse-gemischt', 'Nüsse', '1 Handvoll', 25),
  kachel('leinsamen', 'Leinsamen', '1 Esslöffel', 10),
  kachel('chiasamen', 'Chiasamen', '1 Esslöffel', 10),
]
