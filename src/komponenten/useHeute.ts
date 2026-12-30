import { useEffect, useState } from 'react'
import { heute, type Tag } from '../daten/kalender'

/** Der heutige Tag. Springt auch um, wenn die App über Mitternacht offen bleibt oder aus dem Hintergrund kommt. */
export function useHeute(): Tag {
  const [tag, setTag] = useState(() => heute())
  useEffect(() => {
    const pruefe = () => setTag(heute())
    const wecker = setInterval(pruefe, 15_000)
    document.addEventListener('visibilitychange', pruefe)
    return () => {
      clearInterval(wecker)
      document.removeEventListener('visibilitychange', pruefe)
    }
  }, [])
  return tag
}
