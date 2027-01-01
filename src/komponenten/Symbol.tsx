const PFADE = {
  heute: 'M12 21V8M12 8c-2-1.5-2-4 0-6 2 2 2 4.5 0 6zM12 14c-3 0-5-1.5-5-5 3 0 5 1.5 5 5zM12 14c3 0 5-1.5 5-5-3 0-5 1.5-5 5zM12 19.5c-3 0-5-1.5-5-5 3 0 5 1.5 5 5zM12 19.5c3 0 5-1.5 5-5-3 0-5 1.5-5 5z',
  verlauf: 'M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4',
  einstellungen: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  infos: 'M12 11v6M12 7.5v.1M3.5 12a8.5 8.5 0 1 0 17 0 8.5 8.5 0 1 0-17 0',
  minus: 'M5 12h14',
}

export type SymbolName = keyof typeof PFADE

export function Symbol({ name }: { name: SymbolName }) {
  return (
    <svg className="symbol" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PFADE[name]} />
    </svg>
  )
}
