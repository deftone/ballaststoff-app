import { afterEach, expect, it, vi } from 'vitest'
import { gibDateiAus, istIos } from './datei'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'
const ANDROID = 'Mozilla/5.0 (Linux; Android 16) Chrome/140 Mobile'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })

function browser(userAgent: string, share: () => Promise<void>) {
  vi.useFakeTimers()
  const link = { href: '', download: '', click: vi.fn() }
  const teilen = vi.fn(share)
  vi.stubGlobal('navigator', { userAgent, maxTouchPoints: 5, canShare: () => true, share: teilen })
  vi.stubGlobal('document', { createElement: () => link })
  return { link, teilen }
}

it('erkennt iPhone und iPad, aber keinen Mac', () => {
  expect(istIos({ userAgent: IPHONE, maxTouchPoints: 5 })).toBe(true)
  expect(istIos({ userAgent: MAC, maxTouchPoints: 5 })).toBe(true)
  expect(istIos({ userAgent: MAC, maxTouchPoints: 0 })).toBe(false)
  expect(istIos({ userAgent: ANDROID, maxTouchPoints: 5 })).toBe(false)
})

it('teilt auf dem iPhone und lädt bei Abbruch nichts herunter', async () => {
  const gut = browser(IPHONE, async () => {})
  expect(await gibDateiAus('a.json', '{}')).toBe('geteilt')
  expect(gut.link.click).not.toHaveBeenCalled()
  const abbruch = browser(IPHONE, async () => { throw new DOMException('', 'AbortError') })
  expect(await gibDateiAus('a.json', '{}')).toBe('abgebrochen')
  expect(abbruch.link.click).not.toHaveBeenCalled()
})

it('lädt herunter, wenn das Teilen scheitert, und auf Android immer', async () => {
  const kaputt = browser(IPHONE, async () => { throw new DOMException('', 'NotAllowedError') })
  expect(await gibDateiAus('a.json', '{}')).toBe('heruntergeladen')
  expect(kaputt.link.click).toHaveBeenCalledOnce()
  const android = browser(ANDROID, async () => {})
  expect(await gibDateiAus('a.json', '{}')).toBe('heruntergeladen')
  expect(android.link.download).toBe('a.json')
  expect(android.teilen).not.toHaveBeenCalled()
})
