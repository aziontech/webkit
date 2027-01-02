import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

import { expect, type Frame, type Page, test } from '@playwright/test'

import { DEMOS, label, type Mode, prepare, query } from './lib'

const AXE = readFileSync(
  createRequire(new URL('../../../packages/ui/package.json', import.meta.url)).resolve(
    'axe-core/axe.min.js'
  ),
  'utf8'
)

const MODES: Mode[] = [
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 390 },
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 }
]

const ANSWER = { timeout: 20_000 }
const FRAME_TITLE = 'Traffic view from the Azion UI MCP server'

function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

async function watchAppMessages(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = []
    ;(window as unknown as { appMessages: string[] }).appMessages = seen
    window.addEventListener('message', (event) => {
      const data: unknown = event.data
      if (!data || typeof data !== 'object' || Reflect.get(data, 'jsonrpc') !== '2.0') return
      const method = Reflect.get(data, 'method')
      if (typeof method !== 'string') return
      if (method === 'tools/call') {
        const params = Reflect.get(data, 'params') as Record<string, unknown>
        seen.push(`tools/call ${String(params['name'])} ${JSON.stringify(params['arguments'])}`)
      } else seen.push(method)
    })
  })
}

const appMessages = (page: Page) =>
  page.evaluate(() => (window as unknown as { appMessages: string[] }).appMessages)

async function appFrame(page: Page): Promise<Frame> {
  const handle = await page.locator(`iframe[title="${FRAME_TITLE}"]`).elementHandle()
  const frame = await handle?.contentFrame()
  if (!frame) throw new Error('The MCP App frame has no document.')
  return frame
}

async function askForTheView(page: Page, mode: Mode) {
  await page.goto(`${DEMOS}/console/assistant/mcp-app${query(mode)}`)
  await page.getByRole('textbox', { name: 'Prompt' }).focus()
  await page.keyboard.type('Show the traffic of acme-store')
  await page.keyboard.press('Enter')
}

for (const mode of MODES) {
  test.describe(`the render_ui MCP App draws Azion UI in the chat ${label(mode)}`, () => {
    test.beforeEach(async ({ page }) => {
      await prepare(page, mode)
      await watchAppMessages(page)
    })

    test('the model calls render_ui and the frame shows the tiles', async ({ page }) => {
      const errors = watchErrors(page)
      await askForTheView(page, mode)

      const row = page.getByTestId('tool-call').filter({ hasText: FRAME_TITLE })
      await expect(row).toHaveCount(1, ANSWER)
      const iframe = page.locator(`iframe[title="${FRAME_TITLE}"]`)
      await expect(iframe).toHaveAttribute('sandbox', 'allow-scripts')
      expect(await iframe.getAttribute('srcdoc')).toContain("default-src 'none'")

      const view = page.frameLocator(`iframe[title="${FRAME_TITLE}"]`)
      const region = view.getByRole('region', { name: 'Traffic of acme-store' })
      await expect(region).toBeVisible(ANSWER)
      await expect(region.getByTestId('stat-tile')).toHaveCount(3)
      for (const name of ['Requests', 'Cache hit ratio', 'Error rate'])
        await expect(region.getByText(name, { exact: true })).toBeVisible()
      await expect(region.getByRole('button', { name: 'Purge cache' })).toBeVisible()
      await expect(view.locator('html')).toHaveAttribute('data-theme', mode.theme)
      await expect(page.getByText('The view above has the last hour').first()).toBeVisible(ANSWER)

      await expect
        .poll(() => appMessages(page))
        .toEqual(
          expect.arrayContaining([
            'ui/initialize',
            'ui/notifications/initialized',
            'ui/notifications/size-changed'
          ])
        )
      const order = await appMessages(page)
      expect(order.indexOf('ui/initialize')).toBeLessThan(
        order.indexOf('ui/notifications/initialized')
      )

      const frame = await appFrame(page)
      await expect
        .poll(async () => {
          const content = await frame.evaluate(() =>
            Math.ceil(
              document.querySelector('[data-testid="generative-app"]')?.getBoundingClientRect()
                .height ?? 0
            )
          )
          const height = (await iframe.boundingBox())?.height ?? 0
          return Math.abs(height - content) <= 2 && content > 48
        }, ANSWER)
        .toBe(true)
      const height = (await iframe.boundingBox())?.height ?? 0
      expect(height, 'the frame left its 240px starting height').not.toBe(240)

      expect(
        await row.evaluate(
          (element, target) => Boolean(target && element.compareDocumentPosition(target) & 4),
          await iframe.elementHandle()
        ),
        'the frame comes after the render_ui row'
      ).toBe(true)
      expect(errors).toEqual([])
    })

    test('the generated Button sends tools/call to the page and shows its answer', async ({
      page
    }) => {
      const errors = watchErrors(page)
      await askForTheView(page, mode)
      const view = page.frameLocator(`iframe[title="${FRAME_TITLE}"]`)
      const purge = view.getByRole('button', { name: 'Purge cache' })
      await expect(purge).toBeVisible(ANSWER)
      await purge.focus()
      await page.keyboard.press('Enter')
      await expect(view.getByRole('status').filter({ hasText: 'Purged the cache' })).toHaveText(
        'Purged the cache of shop.example.com.',
        ANSWER
      )
      expect(await appMessages(page)).toContain(
        'tools/call purge_cache {"domain":"shop.example.com"}'
      )
      expect(errors).toEqual([])
    })

    test('the drawn view inside the frame has no axe violations', async ({ page }) => {
      const errors = watchErrors(page)
      await askForTheView(page, mode)
      const view = page.frameLocator(`iframe[title="${FRAME_TITLE}"]`)
      await expect(view.getByTestId('stat-tile')).toHaveCount(3, ANSWER)
      const frame = await appFrame(page)
      await frame.evaluate(AXE)
      const violations = await frame.evaluate(async () => {
        const axe = (
          window as unknown as {
            axe: {
              run: (
                context: Element,
                options: object
              ) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }>
            }
          }
        ).axe
        const result = await axe.run(document.body, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
        })
        return result.violations.map(
          (violation) =>
            `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`
        )
      })
      expect(violations).toEqual([])
      expect(errors).toEqual([])
    })
  })
}
