import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { nextTick } from 'vue'

import ModuleHeader from './module-header.vue'

const props = {
  align: 'split',
  title: 'One request through the Azion platform',
  description: 'Every request reaches the closest node, runs your code and returns from the cache.'
} as const

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

afterEach(async () => {
  await page.viewport(414, 896)
})

describe('ModuleHeader', () => {
  it('stacks the description under the headline at tablet width', async () => {
    await page.viewport(768, 900)
    const view = render(ModuleHeader, { props })
    await settle()
    const title = view.getByRole('heading', { level: 2 }).getBoundingClientRect()
    const description = view.getByText(props.description).getBoundingClientRect()
    expect(description.top).toBeGreaterThanOrEqual(title.bottom)
    expect(title.width).toBeGreaterThan(600)
  })

  it('sets the headline and the description side by side on a wide screen', async () => {
    await page.viewport(1280, 900)
    const view = render(ModuleHeader, { props })
    await settle()
    const title = view.getByRole('heading', { level: 2 }).getBoundingClientRect()
    const description = view.getByText(props.description).getBoundingClientRect()
    expect(description.top).toBeLessThan(title.bottom)
    expect(description.left).toBeGreaterThan(title.right)
  })
})
