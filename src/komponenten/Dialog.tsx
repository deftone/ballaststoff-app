import { useEffect, useRef, type ReactNode } from 'react'

/** Rückfrage über der Seite. Die Zurück-Geste schließt sie wie „Abbrechen“. */
export function Dialog({ titel, children, onSchliessen }: { titel: string; children: ReactNode; onSchliessen: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} aria-label={titel} onClose={onSchliessen}>
      <h2>{titel}</h2>
      {children}
    </dialog>
  )
}
