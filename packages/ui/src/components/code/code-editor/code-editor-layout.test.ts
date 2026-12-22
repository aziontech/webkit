import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import WithToolbar from '../../../../examples/code-editor/with-toolbar.vue'

describe('CodeEditor', () => {
  describe('toolbar layout', () => {
    it('gives the caption of the WithToolbar example its own row on a phone', async () => {
      await page.viewport(390, 844)
      const view = render(WithToolbar)
      const caption = view.getByText('JavaScript, running on request')
      const run = view.getByRole('button', { name: 'Run' })
      expect(caption.scrollWidth).toBeLessThanOrEqual(caption.clientWidth)
      expect(caption.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        run.getBoundingClientRect().bottom
      )

      await page.elementLocator(run).click()
      const output = await view.findByText('Response: Hello')
      expect(output.scrollWidth).toBeLessThanOrEqual(output.clientWidth)
      expect(output.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        run.getBoundingClientRect().bottom
      )
    })

    it('keeps the caption between the switch and Run from sm', async () => {
      await page.viewport(1280, 800)
      const view = render(WithToolbar)
      const caption = view.getByText('JavaScript, running on request').getBoundingClientRect()
      const run = view.getByRole('button', { name: 'Run' }).getBoundingClientRect()
      expect(caption.bottom).toBeLessThanOrEqual(run.bottom)
      expect(caption.right).toBeLessThanOrEqual(run.left)
    })
  })
})
