import '@fontsource-variable/atkinson-hyperlegible-next'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, RouterProvider } from 'react-router'
import { App } from './App'
import { Fehlerseite } from './komponenten/DatenbankHinweis'
import { fordereDauerhaftenSpeicherAn } from './daten/speicher'
import { beobachte, ruheImHintergrund } from './daten/waechter'
import './stil.css'

beobachte()
ruheImHintergrund()
void fordereDauerhaftenSpeicherAn().catch(() => undefined)

// Adressen mit #, weil GitHub Pages Unterseiten sonst nicht findet.
const router = createHashRouter([{ path: '*', element: <App />, errorElement: <Fehlerseite /> }])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
