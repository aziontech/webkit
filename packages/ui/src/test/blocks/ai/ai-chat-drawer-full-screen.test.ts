import '../../reflow.css'

import { render, screen, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import AiChatDrawer from '../../../../blocks/ai/ai-chat-drawer/ai-chat-drawer.vue'
import { sampleDrawerProps, sampleLongThread } from '../../../../blocks/ai/ai-chat-drawer/sample'

describe('ai/ai-chat-drawer full screen', () => {
  const enter = () => screen.getByRole('button', { name: 'Enter full screen' })
  const exit = () => screen.getByRole('button', { name: 'Exit full screen' })
  const dialog = () => screen.getByRole('dialog', { name: 'AI assistant' })
  const log = () => screen.getByRole('log')
  const covers = () => dialog().hasAttribute('data-full-screen')

  const at = async (width: number, body: () => Promise<void>) => {
    await page.viewport(width, 800)
    await waitFor(() => expect(window.innerWidth).toBe(width))
    try {
      await body()
    } finally {
      await page.viewport(1280, 800)
    }
  }

  it('switches the same conversation, draft, place and running answer to the whole screen and back', async () => {
    await at(1280, async () => {
      render(AiChatDrawer, {
        props: { ...sampleDrawerProps, messages: sampleLongThread, loading: true, open: true }
      })
      const field = await screen.findByRole('textbox')
      await userEvent.fill(field, 'half a thought')
      const viewport = log()
      const lines = Array.from(viewport.querySelectorAll('p, li, pre'))
      const topOf = (el: Element) =>
        el.getBoundingClientRect().top - viewport.getBoundingClientRect().top
      viewport.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }))
      viewport.scrollTop = 300
      await waitFor(() => expect(viewport.scrollTop).toBeCloseTo(300, 0))
      await new Promise((resolve) => setTimeout(resolve, 100))
      const reading = lines.find(
        (line) => line.getBoundingClientRect().bottom > viewport.getBoundingClientRect().top
      )!
      const place = topOf(reading)

      await userEvent.click(enter())
      expect(covers()).toBe(true)
      expect(dialog()).toHaveAttribute('aria-modal', 'true')
      expect(exit()).toHaveFocus()
      expect(log()).toBe(viewport)
      expect(screen.getByRole('textbox')).toBe(field)
      expect(field).toHaveValue('half a thought')
      expect(screen.getByRole('button', { name: /^Stop/ })).toBeInTheDocument()
      await waitFor(() => expect(Math.abs(topOf(reading) - place)).toBeLessThan(2))
      const box = viewport.firstElementChild!.getBoundingClientRect()
      expect(box.left + box.width / 2).toBeCloseTo(640, -1)
      expect(box.width).toBeLessThan(800)

      await userEvent.click(exit())
      expect(covers()).toBe(false)
      expect(dialog()).toHaveAttribute('aria-modal', 'false')
      expect(enter()).toHaveFocus()
      await waitFor(() => expect(Math.abs(topOf(reading) - place)).toBeLessThan(2))
    })
  })

  it('Escape leaves full screen first and closes the drawer second, after an open menu', async () => {
    await at(1280, async () => {
      const view = render(AiChatDrawer, {
        props: { ...sampleDrawerProps, open: true, fullScreen: true }
      })
      await waitFor(() => expect(covers()).toBe(true))
      await userEvent.click(screen.getByTestId('prompt-input-model-picker'))
      await waitFor(() =>
        expect(screen.queryByTestId('prompt-input-model-picker__panel')).not.toBeNull()
      )
      await userEvent.keyboard('{Escape}')
      await waitFor(() =>
        expect(screen.queryByTestId('prompt-input-model-picker__panel')).toBeNull()
      )
      expect(covers()).toBe(true)
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(covers()).toBe(false))
      expect(view.emitted('update:fullScreen')).toEqual([[false]])
      expect(view.emitted('update:open')).toBeUndefined()
      await waitFor(() => expect(dialog().contains(document.activeElement)).toBe(true))
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(view.emitted('update:open')).toEqual([[false]]))
    })
  })

  it('shows no button on a phone, where the drawer already covers the screen', async () => {
    await at(390, async () => {
      render(AiChatDrawer, { props: { ...sampleDrawerProps, open: true, fullScreen: true } })
      await waitFor(() => expect(dialog()).toBeInTheDocument())
      expect(screen.queryByRole('button', { name: /full screen/ })).toBeNull()
      expect(covers()).toBe(false)
      expect(screen.getByRole('button', { name: 'New chat' })).toBeInTheDocument()
    })
  })
})
