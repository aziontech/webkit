import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

import { expect, type Locator, type Page } from '@playwright/test'

const AXE = readFileSync(
  createRequire(new URL('../../../packages/ui/package.json', import.meta.url)).resolve(
    'axe-core/axe.min.js'
  ),
  'utf8'
)

export function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

export async function expectNoAxeViolations(page: Page, scope: Locator) {
  await page.evaluate(AXE)
  const violations = await scope.evaluate(async (element) => {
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
    const result = await axe.run(element, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
    })
    return result.violations.map(
      (violation) =>
        `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`
    )
  })
  expect(violations).toEqual([])
}
