import './reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { commands, server } from 'vitest/browser'

import RichRows from '../../examples/conversation-history/rich-rows.vue'

const rows = () =>
  [
    ...document.querySelectorAll<HTMLElement>('li[data-testid="conversation-history__item"]')
  ].filter((row) => row.querySelector('[data-testid$="__more"]'))

const shown = (el: Element | null) =>
  Boolean(el) && getComputedStyle(el as Element).display !== 'none'

describe.skipIf(server.browser !== 'chromium')(
  'ConversationHistory rows on a touch screen (OD-1129-5, styled)',
  () => {
    beforeEach(async () => {
      await commands.emulateTouch(true)
    })

    afterEach(async () => {
      await commands.emulateTouch(false)
    })

    it('shows only the More button; Pin stays in the More menu', async () => {
      expect(matchMedia('(pointer: coarse)').matches).toBe(true)
      render(RichRows)
      await waitFor(() => expect(rows().length).toBeGreaterThan(0))
      for (const row of rows()) {
        expect(shown(row.querySelector('[data-testid$="__pin"]'))).toBe(false)
        expect(shown(row.querySelector('[data-testid$="__more"]'))).toBe(true)
      }
    })

    it('gives the title the row width minus one 40px button', async () => {
      render(RichRows)
      await waitFor(() => expect(rows().length).toBeGreaterThan(0))
      for (const row of rows()) {
        const button = row.querySelector('button[data-slot="conversation-history-item"]')!
        const padding = parseFloat(getComputedStyle(button).paddingInlineEnd)
        expect(padding).toBeLessThanOrEqual(40)
      }
    })

    it('moves the age and status of a rich row onto its description line', async () => {
      render(RichRows)
      await waitFor(() => expect(rows().length).toBeGreaterThan(0))
      const rich = rows().filter((row) => row.querySelector('[data-testid$="__description"]'))
      expect(rich.length).toBeGreaterThan(0)
      for (const row of rich) {
        const title = row.querySelector('bdi[id$="-title"]')!.getBoundingClientRect()
        const description = row
          .querySelector('[data-testid$="__description"]')!
          .getBoundingClientRect()
        const meta = row.querySelector('[data-testid$="__meta"]')?.getBoundingClientRect()
        if (meta) {
          expect(meta.top).toBeGreaterThanOrEqual(title.bottom - 1)
          expect(
            Math.abs(meta.top + meta.height / 2 - (description.top + description.height / 2))
          ).toBeLessThan(4)
        }
        const button = row.querySelector('button[data-slot="conversation-history-item"]')!
        const box = button.getBoundingClientRect()
        const style = getComputedStyle(button)
        const content =
          box.width - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd)
        const titleLine = row
          .querySelector('bdi[id$="-title"]')!
          .parentElement!.getBoundingClientRect()
        expect(titleLine.width).toBeGreaterThanOrEqual(content - 1)
      }
    })
  }
)
