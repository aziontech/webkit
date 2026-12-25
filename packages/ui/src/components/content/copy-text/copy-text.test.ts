import '../../../test/reflow.css'

import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import Default from '../../../../examples/copy-text/default.vue'
import LongValue from '../../../../examples/copy-text/long-value.vue'
import Sizes from '../../../../examples/copy-text/sizes.vue'
import WrapLines from '../../../../examples/copy-text/wrap-lines.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import CopyText from './copy-text.vue'

function stubClipboardResolved() {
  return vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('CopyText', () => {
  describe('rendering & testid', () => {
    it('renders the value as left-to-right text with its full value in the title', () => {
      const { getByTestId } = render(Default)
      const root = getByTestId('copy-text')
      const value = getByTestId('copy-text__value')
      expect(root.contains(value)).toBe(true)
      expect(value.textContent).toBe('--spacing-2xl')
      expect(value.getAttribute('dir')).toBe('ltr')
      expect(value.getAttribute('title')).toBe('--spacing-2xl')
    })

    it('keeps the end of a long value visible and truncates its middle', () => {
      const { getByTestId } = render(LongValue)
      const value = getByTestId('copy-text__value')
      const [head, tail] = Array.from(value.children)
      expect(value.textContent).toBe('acme-store-production.example.com')
      expect(tail?.textContent).toBe('example.com')
      expect(tail?.classList.contains('shrink-0')).toBe(true)
      expect(head?.classList.contains('text-ellipsis')).toBe(true)
    })

    it.each(['My site prod', 'docker run nginx', 'abcdef hij'])(
      'shows every space of %j, also where the value splits',
      (value) => {
        const { getByTestId } = render(CopyText, { props: { value } })
        const shown = getByTestId('copy-text__value')
        const width = shown.getBoundingClientRect().width
        const whole = document.createElement('span')
        whole.style.whiteSpace = 'pre'
        whole.style.position = 'absolute'
        whole.textContent = value
        shown.parentElement!.append(whole)
        expect(Math.abs(width - whole.getBoundingClientRect().width)).toBeLessThan(1)
        whole.remove()
      }
    )

    it('shows a value with a line break on one line', () => {
      const { getByTestId } = render(CopyText, { props: { value: 'first line\nsecond line' } })
      const { getByTestId: single } = render(CopyText, {
        props: { value: 'first line second line' },
        attrs: { 'data-testid': 'single' }
      })
      expect(getByTestId('copy-text__value').textContent).toBe('first line second line')
      expect(getByTestId('copy-text__value').clientHeight).toBe(
        single('single__value').clientHeight
      )
    })

    it('shows the whole value on more lines with wrapLines, never truncating it', () => {
      const value = 'acme-store-production-europe-west.example.com'
      const { getByTestId } = render(CopyText, { props: { value, wrapLines: true } })
      const root = getByTestId('copy-text')
      const shown = getByTestId('copy-text__value')
      expect(root.hasAttribute('data-wrap')).toBe(true)
      expect(shown.textContent).toBe(value)
      expect(shown.children).toHaveLength(0)
      expect(shown.classList.contains('wrap-anywhere')).toBe(true)
      expect(shown.getAttribute('dir')).toBe('ltr')
    })

    it.each(['small', 'medium'] as const)(
      'centres the first wrapped line on the copy button and keeps every line off the border (%s)',
      (size) => {
        const wrapped = (value: string) => {
          const view = render({
            components: { CopyText },
            setup: () => ({ value, size }),
            template:
              '<div style="width: 160px"><CopyText :value="value" :size="size" wrap-lines /></div>'
          })
          const root = view.getByTestId('copy-text')
          const range = document.createRange()
          range.selectNodeContents(view.getByTestId('copy-text__value'))
          const lines = Array.from(range.getClientRects())
          const box = root.getBoundingClientRect()
          const button = root.querySelector('button')!.getBoundingClientRect()
          view.unmount()
          return { lines, box, button }
        }

        const one = wrapped('--spacing')
        expect(one.lines).toHaveLength(1)
        expect(
          Math.abs(
            (one.lines[0].top + one.lines[0].bottom) / 2 - (one.button.top + one.button.bottom) / 2
          )
        ).toBeLessThanOrEqual(1.5)
        expect(one.box.height).toBeLessThanOrEqual(one.button.height + 2)

        const many = wrapped('acme-store-production-europe-west.example.com')
        expect(many.lines.length).toBeGreaterThan(1)
        expect(many.lines[0].top - many.box.top).toBeGreaterThanOrEqual(4)
        expect(many.box.bottom - many.lines[many.lines.length - 1].bottom).toBeGreaterThanOrEqual(4)
      }
    )

    it('renders the whole scale in the Sizes example', () => {
      const { getAllByTestId } = render(Sizes)
      expect(getAllByTestId('copy-text').map((root) => root.getAttribute('data-size'))).toEqual([
        'small',
        'medium'
      ])
    })

    it('wraps the whole value in the WrapLines example', () => {
      const { getByTestId, getByRole } = render(WrapLines)
      expect(getByTestId('copy-text').hasAttribute('data-wrap')).toBe(true)
      expect(getByTestId('copy-text__value').textContent).toBe(
        'acme-store-production-europe-west.example.com'
      )
      expect(getByRole('button', { name: 'Copy CNAME' })).toBeTruthy()
    })

    it.each(['ltr', 'rtl'])(
      'wraps with wrapLines inside a nowrap ancestor such as a table cell, clear of the copy button (%s)',
      (dir) => {
        const { getByTestId } = render({
          components: { CopyText },
          template: `<div dir="${dir}" style="white-space: nowrap; width: 160px"><CopyText value="bg-(--bg-surface-overlay)" wrap-lines /></div>`
        })
        const shown = getByTestId('copy-text__value')
        const button = getByTestId('copy-text').querySelector('button')!.getBoundingClientRect()
        expect(shown.scrollWidth).toBeLessThanOrEqual(shown.clientWidth)
        const box = shown.getBoundingClientRect()
        if (dir === 'ltr') expect(box.right).toBeLessThanOrEqual(button.left + 0.5)
        else expect(box.left).toBeGreaterThanOrEqual(button.right - 0.5)
      }
    )

    it('honors a consumer data-testid and derives the part testids from it', () => {
      const { getByTestId } = render(CopyText, {
        props: { value: 'p-(--spacing-2xl)' },
        attrs: { 'data-testid': 'token-class' }
      })
      expect(getByTestId('token-class').getAttribute('data-size')).toBe('medium')
      expect(getByTestId('token-class__value').textContent).toBe('p-(--spacing-2xl)')
      expect(getByTestId('token-class__copy').querySelector('button')).toBeTruthy()
    })

    it('lands consumer class and id on the root', () => {
      const { getByTestId } = render(CopyText, {
        props: { value: 'x' },
        attrs: { class: 'ms-auto', id: 'token' }
      })
      const root = getByTestId('copy-text')
      expect(root.id).toBe('token')
      expect(root.classList.contains('ms-auto')).toBe(true)
    })
  })

  describe('copy button', () => {
    it('is always rendered and named after the value by default', () => {
      const { getByRole } = render(Default)
      expect(getByRole('button', { name: 'Copy --spacing-2xl' }).tagName).toBe('BUTTON')
    })

    it('uses ariaLabel when provided', () => {
      const { getByRole } = render(LongValue)
      expect(getByRole('button', { name: 'Copy CNAME' }).tagName).toBe('BUTTON')
    })

    it('reads its default name from the locale catalog', () => {
      const view = render(ConfigProvider, {
        props: { locale: 'pt-BR', catalogs: LOCALES },
        slots: { default: () => h(CopyText, { value: '--spacing-2xl' }) }
      })
      expect(view.getByRole('button', { name: 'Copiar --spacing-2xl' }).tagName).toBe('BUTTON')
      view.unmount()
    })

    it('forwards size to the copy button', () => {
      const { getAllByRole } = render(Sizes)
      const sizes = getAllByRole('button').map((b) => b.getAttribute('data-size'))
      expect(sizes).toEqual(['small', 'medium'])
    })

    it('is the only tab stop', () => {
      const { container } = render(Default)
      const focusable = container.querySelectorAll('button, a[href], input, [tabindex]')
      expect(focusable).toHaveLength(1)
    })
  })

  describe('copy event', () => {
    it('writes the value and emits copy with the event first and the value second', async () => {
      const writeText = stubClipboardResolved()
      const { getByRole, emitted } = render(CopyText, { props: { value: '--spacing-2xl' } })

      await fireEvent.click(getByRole('button', { name: 'Copy --spacing-2xl' }))

      await waitFor(() => expect(emitted().copy).toBeTruthy())
      expect(writeText).toHaveBeenCalledWith('--spacing-2xl')
      const events = emitted().copy as [Event, string][]
      expect(events).toHaveLength(1)
      expect(events[0][0]).toBeInstanceOf(MouseEvent)
      expect(events[0][1]).toBe('--spacing-2xl')
    })

    it('announces the copied state', async () => {
      stubClipboardResolved()
      const { getByRole, getByTestId } = render(CopyText, { props: { value: 'x' } })

      await fireEvent.click(getByRole('button', { name: 'Copy x' }))

      await waitFor(() => expect(getByRole('button', { name: 'Copied' })).toBeTruthy())
      expect(getByTestId('copy-text').querySelector('[role="status"], [aria-live]')).toBeNull()
      await waitFor(() =>
        expect(document.querySelector('[data-azion-announcer]')?.textContent).toBe('Copied')
      )
    })

    it('does not write or emit when the value is empty', async () => {
      const writeText = stubClipboardResolved()
      const { getByRole, emitted } = render(CopyText, { props: { value: '' } })

      await fireEvent.click(getByRole('button'))

      expect(writeText).not.toHaveBeenCalled()
      expect(emitted().copy).toBeUndefined()
    })

    it('copies with the keyboard', async () => {
      const writeText = stubClipboardResolved()
      const { getByRole } = render(CopyText, { props: { value: 'acme' } })
      const button = getByRole('button', { name: 'Copy acme' })
      button.focus()
      expect(document.activeElement).toBe(button)

      button.click()

      await waitFor(() => expect(writeText).toHaveBeenCalledWith('acme'))
    })
  })

  describe('right-to-left', () => {
    it('keeps the value left-to-right inside a right-to-left subtree', () => {
      const view = render(ConfigProvider, {
        props: { dir: 'rtl' },
        slots: { default: () => h(CopyText, { value: 'p-(--spacing-2xl)' }) }
      })
      const value = view.getByTestId('copy-text__value')
      expect(value.closest('[dir="rtl"]')).toBeTruthy()
      expect(value.getAttribute('dir')).toBe('ltr')
      view.unmount()
    })
  })

  describe('a11y', () => {
    it.each([
      ['default', Default],
      ['sizes', Sizes],
      ['long value', LongValue],
      ['wrap lines', WrapLines]
    ])('%s example has no violations', async (_name, example) => {
      const { container } = render(example)
      await expectNoA11yViolations(container)
    })

    it('copied state has no violations', async () => {
      stubClipboardResolved()
      const { container, getByRole } = render(CopyText, { props: { value: 'x' } })
      await fireEvent.click(getByRole('button', { name: 'Copy x' }))
      await waitFor(() => expect(getByRole('button', { name: 'Copied' })).toBeTruthy())
      await expectNoA11yViolations(container)
    })
  })
})
