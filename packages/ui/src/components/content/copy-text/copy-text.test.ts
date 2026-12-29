import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { commands, page, server } from 'vitest/browser'
import { h } from 'vue'

import Default from '../../../../examples/copy-text/default.vue'
import LongValue from '../../../../examples/copy-text/long-value.vue'
import Plain from '../../../../examples/copy-text/plain.vue'
import Sizes from '../../../../examples/copy-text/sizes.vue'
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
    it('renders the value as left-to-right text', () => {
      const { getByTestId } = render(Default)
      const value = getByTestId('copy-text__value')
      expect(getByTestId('copy-text').contains(value)).toBe(true)
      expect(value.textContent).toBe('--spacing-2xl')
      expect(value.getAttribute('dir')).toBe('ltr')
    })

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

    it('renders the whole scale in the Sizes example', () => {
      const { getAllByTestId } = render(Sizes)
      expect(getAllByTestId('copy-text').map((root) => root.getAttribute('data-size'))).toEqual([
        'small',
        'medium'
      ])
    })

    it('drops the box and gives the copy button its own border in the Plain example', () => {
      const { getByTestId, getByRole } = render(Plain)
      const root = getByTestId('copy-text')
      expect(root.hasAttribute('data-bordered')).toBe(false)
      expect(getComputedStyle(root).borderTopWidth).toBe('0px')
      expect(getByRole('button', { name: 'Copy request ID' }).getAttribute('data-variant')).toBe(
        'outline'
      )
    })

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

  describe('one line', () => {
    const LONG = 'https://sso.example.com/saml/acme-store-production-europe-west/acs'
    const middle = (el: Element) => {
      const box = el.getBoundingClientRect()
      return (box.top + box.bottom) / 2
    }
    const settle = async () => {
      for (let tick = 0; tick < 3; tick++)
        await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
    }
    const mount = async (
      props: InstanceType<typeof CopyText>['$props'],
      width = 200,
      dir = 'ltr'
    ) => {
      const view = render({
        render: () => h('div', { dir, style: { width: `${width}px` } }, [h(CopyText, props)])
      })
      await settle()
      const root = view.getByTestId('copy-text')
      return {
        root,
        value: view.getByTestId('copy-text__value'),
        copy: root.querySelector('button')!
      }
    }

    afterEach(async () => {
      cleanup()
      await commands.emulateTouch(false)
    })

    it.each([
      ['small', 28, 390],
      ['medium', 32, 390],
      ['small', 28, 1280],
      ['medium', 32, 1280]
    ] as const)(
      'draws the %s box %ipx high with the copy button in the middle at %ipx',
      async (size, height, width) => {
        await page.viewport(width, 800)
        if (width === 390 && server.browser === 'chromium') await commands.emulateTouch(true)
        const { root, value, copy } = await mount({ value: LONG, size })
        expect(root.getBoundingClientRect().height).toBe(height)
        expect(Math.abs(middle(copy) - middle(root))).toBeLessThanOrEqual(1)
        expect(Math.abs(middle(value.firstElementChild!) - middle(root))).toBeLessThanOrEqual(1)
        expect(value.firstElementChild!.getClientRects()).toHaveLength(1)
        expect(root.getBoundingClientRect().width).toBeLessThanOrEqual(200)
      }
    )

    it('scrolls the hidden part to its last letter while the copy button stays still', async () => {
      const { root, value, copy } = await mount({ value: LONG })
      const before = copy.getBoundingClientRect().left
      expect(value.scrollWidth).toBeGreaterThan(value.clientWidth)
      expect(value.hasAttribute('data-overflow-end')).toBe(true)
      value.scrollLeft = value.scrollWidth
      await settle()
      const end = value.firstElementChild!.getBoundingClientRect().right
      expect(end).toBeLessThanOrEqual(copy.getBoundingClientRect().left + 1)
      expect(value.hasAttribute('data-overflow-start')).toBe(true)
      expect(value.hasAttribute('data-overflow-end')).toBe(false)
      expect(copy.getBoundingClientRect().left).toBe(before)
      expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1)
    })

    it('takes a named tab stop only while part of the value is hidden', async () => {
      const long = await mount({ value: LONG })
      await userEvent.tab()
      expect(document.activeElement).toBe(long.value)
      expect(long.value.getAttribute('role')).toBe('group')
      expect(long.value.getAttribute('aria-label')).toBe(LONG)
      await expectNoA11yViolations(long.root)
      cleanup()
      const short = await mount({ value: 'acme' })
      expect(short.value.hasAttribute('tabindex')).toBe(false)
      expect(short.value.hasAttribute('role')).toBe(false)
      await userEvent.tab()
      expect(document.activeElement).toBe(short.copy)
    })

    it('starts again from the first letter when the value changes', async () => {
      const view = render(CopyText, {
        props: { value: LONG },
        attrs: { style: { width: '200px' } }
      })
      await settle()
      const value = view.getByTestId('copy-text__value')
      value.scrollLeft = 80
      await view.rerender({ value: `${LONG}/next` })
      expect(value.scrollLeft).toBe(0)
      await view.rerender({ value: 'acme' })
      await settle()
      expect(value.hasAttribute('tabindex')).toBe(false)
    })

    it('selects the whole value at once', async () => {
      const { value } = await mount({ value: LONG })
      expect(getComputedStyle(value.firstElementChild!).userSelect).toBe('all')
    })

    it('puts the copy button at the inline end in a right-to-left page', async () => {
      const { root, value, copy } = await mount({ value: LONG }, 200, 'rtl')
      expect(copy.getBoundingClientRect().right).toBeLessThanOrEqual(
        value.getBoundingClientRect().left + 1
      )
      expect(value.scrollLeft).toBe(0)
      expect(Math.abs(middle(copy) - middle(root))).toBeLessThanOrEqual(1)
    })

    it('copies copyValue while it shows value', async () => {
      const writeText = stubClipboardResolved()
      const { copy, value } = await mount({
        value: 'JBSW Y3DP',
        copyValue: 'JBSWY3DP',
        copiedLabel: 'Setup key copied'
      })
      expect(value.textContent).toBe('JBSW Y3DP')
      await fireEvent.click(copy)
      await waitFor(() => expect(writeText).toHaveBeenCalledWith('JBSWY3DP'))
      await waitFor(() => expect(copy.getAttribute('aria-label')).toBe('Setup key copied'))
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
      ['plain', Plain]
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
