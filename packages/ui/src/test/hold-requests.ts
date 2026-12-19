import type { BrowserCommand } from 'vitest/node'

declare module 'vitest/browser' {
  interface BrowserCommands {
    holdRequests: (pattern: string) => Promise<void>
    releaseRequests: (pattern: string) => Promise<void>
  }
}

export const holdRequests: BrowserCommand<[pattern: string]> = async ({ page }, pattern) => {
  await page.route(pattern, () => new Promise<void>(() => {}))
}

export const releaseRequests: BrowserCommand<[pattern: string]> = async ({ page }, pattern) => {
  await page.unroute(pattern)
}
