export interface UseAnnouncerReturn {
  /** Speaks the message through the page's one polite live region. */
  announce: (message: string) => void
  /** Puts the live region in the page ahead of a first message, since a region inserted already filled is often not spoken. */
  prepare: () => void
  /** Empties the live region when it still holds this message, so a status that ended is not read again. */
  withdraw: (message: string) => void
}

const REGION_ATTRIBUTE = 'data-azion-announcer'

const REGION_STYLE =
  'position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap'

function liveRegion(): globalThis.HTMLElement {
  const found = document.querySelector<globalThis.HTMLElement>(`[${REGION_ATTRIBUTE}]`)
  if (found) return found
  const region = document.createElement('div')
  region.setAttribute(REGION_ATTRIBUTE, '')
  region.setAttribute('role', 'status')
  region.setAttribute('aria-live', 'polite')
  region.setAttribute('aria-atomic', 'true')
  region.style.cssText = REGION_STYLE
  document.body.appendChild(region)
  return region
}

export function useAnnouncer(): UseAnnouncerReturn {
  const announce = (message: string): void => {
    if (typeof document === 'undefined' || !message) return
    const line = document.createElement('span')
    line.textContent = message
    liveRegion().replaceChildren(line)
  }
  const prepare = (): void => {
    if (typeof document !== 'undefined') liveRegion()
  }
  const withdraw = (message: string): void => {
    if (typeof document === 'undefined' || !message) return
    const region = document.querySelector(`[${REGION_ATTRIBUTE}]`)
    if (region?.textContent === message) region.replaceChildren()
  }
  return { announce, prepare, withdraw }
}
