import type { Abzeichen } from '../daten/abzeichen'
import type { GruppeId } from '../daten/lebensmittel'

/** Dieselbe Kornform wie in der großen Ähre, nur kleiner. */
const KORN = 'M-6.5 0C-3.5-4 2.5-4 6.5 0C2.5 4-3.5 4-6.5 0Z'
const WURZELN = ['M24 32V45', 'M24 33C22 38 19 40 14 42', 'M24 33C26 38 29 40 34 42', 'M24 32C19 34 14 34 7 36', 'M24 32C29 34 34 34 41 36']

function Korn({ x, y, drehung, gruppe }: { x: number; y: number; drehung: number; gruppe: GruppeId }) {
  return <path d={KORN} transform={`translate(${x} ${y}) rotate(${drehung})`} className={`teil g-${gruppe}`} />
}

/** Körner links und rechts am Halm, von unten nach oben. Das letzte sitzt bei ungerader Zahl an der Spitze. */
function anHalm(teile: GruppeId[], unten: number, abstand: number) {
  return teile.map((gruppe, i) => {
    const spitze = i === teile.length - 1 && i % 2 === 0
    const y = unten - Math.floor(i / 2) * abstand
    if (spitze) return <Korn key={i} x={24} y={y - 1} drehung={-90} gruppe={gruppe} />
    return <Korn key={i} x={i % 2 === 0 ? 18 : 30} y={y} drehung={i % 2 === 0 ? 48 : -48} gruppe={gruppe} />
  })
}

/** Kurze Ähren werden größer gezeichnet, ein einzelnes Korn steht für sich. */
function Kornaehre({ teile }: { teile: GruppeId[] }) {
  if (teile.length === 1) return <path d={KORN} transform="translate(24 24) rotate(-60) scale(2.8)" className={`teil g-${teile[0]}`} vectorEffect="non-scaling-stroke" />
  const mitSpitze = teile.length % 2 === 1
  const oben = 34 - (Math.ceil(teile.length / 2) - 1) * 9 + (mitSpitze ? 6 : -4)
  const groesse = Math.min(1.35, 46 / (46 - oben + (mitSpitze ? 13 : 2)))
  return (
    <g transform={`translate(24 47) scale(${groesse}) translate(-24 -46)`}>
      <path d={`M24 46V${oben}`} className="linie" />
      {anHalm(teile, 34, 9)}
    </g>
  )
}

/** Außen bis zu 12 Körner, innen bis zu 6 und eins in der Mitte. */
function imKranz(teile: GruppeId[]) {
  const aussen = Math.min(teile.length, 12)
  const innen = Math.min(teile.length - aussen, 6)
  return teile.map((gruppe, i) => {
    if (i >= aussen + innen) return <circle key={i} cx="24" cy="24" r="3" className={`teil g-${gruppe}`} />
    const [platz, anzahl, radius] = i < aussen ? [i, aussen, aussen > 5 ? 16 : 11] : [i - aussen, innen, 7]
    const winkel = (platz / anzahl) * 360 - 90
    const bogen = (winkel * Math.PI) / 180
    return (
      <g key={i} transform={`translate(${24 + radius * Math.cos(bogen)} ${24 + radius * Math.sin(bogen)}) rotate(${winkel}) scale(${i < aussen ? 1 : 0.6})`}>
        <path d={KORN} className={`teil g-${gruppe}`} />
      </g>
    )
  })
}

export function AbzeichenBild({ abzeichen: { bild: { form, teile } }, erreicht }: { abzeichen: Abzeichen; erreicht: boolean }) {
  return (
    <svg className={erreicht ? 'abzeichenbild erreicht' : 'abzeichenbild'} viewBox="0 0 48 48" aria-hidden="true">
      {form === 'aehre' && <Kornaehre teile={teile} />}
      {form === 'kranz' && imKranz(teile)}
      {form === 'schote' && (
        <g transform="rotate(-25 24 24)">
          <path d="M2 24C10 11 38 11 46 24C38 37 10 37 2 24Z" className="linie" />
          {teile.map((gruppe, i) => <circle key={i} cx={24 + (i - (teile.length - 1) / 2) * 11} cy="24" r="4.5" className={`teil g-${gruppe}`} />)}
        </g>
      )}
      {form === 'wurzeln' && (
        <>
          <path d="M24 32V10M4 30H44" className="linie" />
          {WURZELN.slice(0, teile.length > 2 ? 5 : 3).map((d) => <path key={d} d={d} className="linie" />)}
          {anHalm(teile, 23, 7.5)}
        </>
      )}
    </svg>
  )
}
