import type { CDPSession, Page } from 'playwright'
import type { BrowserCommand } from 'vitest/node'

export type TouchPhase = 'touchStart' | 'touchMove' | 'touchEnd'

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateTouch: (enabled: boolean) => Promise<void>
    touchPoint: (type: TouchPhase, x?: number, y?: number) => Promise<void>
  }
}

const sessions = new WeakMap<Page, CDPSession>()

const isChromium = (page: Page): boolean =>
  page.context().browser()?.browserType().name() === 'chromium'

const sessionOf = async (page: Page): Promise<CDPSession> => {
  const session = sessions.get(page) ?? (await page.context().newCDPSession(page))
  sessions.set(page, session)
  return session
}

export const emulateTouch: BrowserCommand<[enabled: boolean]> = async ({ page }, enabled) => {
  if (!isChromium(page)) {
    if (enabled) throw new Error('emulateTouch needs Chromium: skip the test on other engines')
    return
  }
  const session = await sessionOf(page)
  await session.send(
    'Emulation.setTouchEmulationEnabled',
    enabled ? { enabled, maxTouchPoints: 5 } : { enabled }
  )
}

export const touchPoint: BrowserCommand<[type: TouchPhase, x?: number, y?: number]> = async (
  { page },
  type,
  x = 0,
  y = 0
) => {
  if (!isChromium(page))
    throw new Error('touchPoint needs Chromium: skip the test on other engines')
  const session = await sessionOf(page)
  await session.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x, y }]
  })
}
