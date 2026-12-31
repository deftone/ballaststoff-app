export type Ablage = 'geteilt' | 'abgebrochen' | 'heruntergeladen'

/** iPads geben sich als Mac aus, haben aber einen Touchscreen. */
export function istIos(n: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> = navigator): boolean {
  return /iPhone|iPad|iPod/.test(n.userAgent) || (n.userAgent.includes('Macintosh') && n.maxTouchPoints > 1)
}

/**
 * Gibt eine Datei aus der App heraus: auf iPhone und iPad über das Teilen-Menü, sonst als Download.
 * Direkt beim Antippen aufrufen, ohne vorher auf etwas zu warten. Sonst lässt Safari das Teilen nicht zu.
 */
export async function gibDateiAus(name: string, text: string): Promise<Ablage> {
  const datei = new File([text], name, { type: 'application/json' })
  if (istIos() && navigator.canShare?.({ files: [datei] })) {
    try {
      await navigator.share({ files: [datei] })
      return 'geteilt'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'abgebrochen'
      // Klappt das Teilen nicht, bleibt der Download.
    }
  }
  const adresse = URL.createObjectURL(datei)
  const link = document.createElement('a')
  link.href = adresse
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(adresse), 60_000)
  return 'heruntergeladen'
}
