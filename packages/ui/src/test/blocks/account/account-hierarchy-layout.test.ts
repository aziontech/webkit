import '../../reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import AccountHierarchy from '../../../../blocks/account/account-hierarchy/account-hierarchy.vue'
import {
  sampleCurrentId,
  sampleResources,
  sampleRoleBindings
} from '../../../../blocks/account/account-hierarchy/sample'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(AccountHierarchy, {
    ...options,
    props: {
      resources: sampleResources,
      currentId: sampleCurrentId,
      roleBindings: sampleRoleBindings,
      ...options.props
    }
  })

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

describe('account/account-hierarchy layout', () => {
  it.each([
    [390, 'ltr'],
    [390, 'rtl'],
    [768, 'ltr']
  ] as const)('keeps the name of the current workspace at %ipx (%s)', async (width, dir) => {
    await page.viewport(width, 900)
    document.documentElement.dir = dir
    const view = renderPage()
    await settle()
    const nameWidth = (id: string, name: string) => {
      const row = view.container.querySelector<HTMLElement>(`[data-tree-row="${id}"]`)!
      const label = [...row.querySelectorAll<HTMLElement>('span')].find(
        (span) => span.children.length === 0 && span.textContent?.trim() === name
      )!
      return label.getBoundingClientRect().width
    }
    expect(nameWidth('ws-30418', 'Storefront')).toBeGreaterThanOrEqual(
      Math.min(nameWidth('ws-30422', 'Checkout'), 48)
    )
  })
})
