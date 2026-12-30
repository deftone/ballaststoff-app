import { Navigate, NavLink, Route, Routes, ScrollRestoration } from 'react-router'
import { DatenbankHinweis } from './komponenten/DatenbankHinweis'
import { Symbol, type SymbolName } from './komponenten/Symbol'
import { UpdateHinweis } from './komponenten/UpdateHinweis'
import { InfosSeite } from './seiten/InfosSeite'
import { FruehererTagSeite, HeuteSeite } from './seiten/TagSeite'
import { VerlaufSeite } from './seiten/VerlaufSeite'

const BEREICHE: { pfad: string; name: string; symbol: SymbolName }[] = [
  { pfad: '/', name: 'Heute', symbol: 'heute' },
  { pfad: '/verlauf', name: 'Verlauf', symbol: 'verlauf' },
  { pfad: '/infos', name: 'Infos', symbol: 'infos' },
]

export function App() {
  return (
    <>
      <main>
        <DatenbankHinweis />
        <Routes>
          <Route path="/" element={<HeuteSeite />} />
          <Route path="/tag/:tag" element={<FruehererTagSeite />} />
          <Route path="/verlauf" element={<VerlaufSeite />} />
          <Route path="/infos" element={<InfosSeite />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <ScrollRestoration />
      <UpdateHinweis />
      <nav className="leiste" aria-label="Hauptbereiche">
        {BEREICHE.map((b) => (
          <NavLink key={b.pfad} to={b.pfad} end={b.pfad === '/'}>
            <Symbol name={b.symbol} />
            <span>{b.name}</span>
          </NavLink>
        ))}
      </nav>
    </>
  )
}
