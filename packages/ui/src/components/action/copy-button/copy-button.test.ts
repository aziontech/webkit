import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import BesideValue from '../../../../examples/copy-button/beside-value.vue'
import Default from '../../../../examples/copy-button/default.vue'
import Disabled from '../../../../examples/copy-button/disabled.vue'
import DisabledReason from '../../../../examples/copy-button/disabled-reason.vue'
import Outline from '../../../../examples/copy-button/outline.vue'
import Sizes from '../../../../examples/copy-button/sizes.vue'
import WithLinkIcon from '../../../../examples/copy-button/with-link-icon.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import CopyButton from './copy-button.vue'

// The real Clipboard API rejects in headless Chromium ("Document is not
// focused"), so writeText is stubbed to resolve. This is NOT a layout/focus
// mock — it substitutes the external clipboard side effect so the component's
// own logic (await write -> emit 'copy' -> flip state) can be exercised.
function stubClipboardResolved() {
  return vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('CopyButton', () => {
  describe('rendering & testid', () => {
    it('renders a <button> with the idle aria-label and the default testid', () => {
      const { getByRole, getByTestId } = render(CopyButton, {
        props: { value: 'npm i @aziontech/ui' }
      })
      const node = getByRole('button', { name: 'Copy' })
      expect(node.tagName).toBe('BUTTON')
      // CopyButton wraps IconButton in a <span> that carries the testid; the button is inside it.
      const root = getByTestId('copy-button')
      expect(root.tagName).toBe('SPAN')
      expect(root.contains(node)).toBe(true)
    })

    it('is in the idle state before any interaction (no copied label present)', () => {
      const { getByRole, getByTestId, queryByRole } = render(CopyButton, {
        props: { value: 'token' }
      })
      expect(getByRole('button', { name: 'Copy' }).tagName).toBe('BUTTON')
      expect(getByTestId('copy-button').getAttribute('data-state')).toBe('idle')
      expect(queryByRole('button', { name: 'Copied' })).toBeNull()
    })

    it('draws the copy glyph by default and the icon prop when set', () => {
      const plain = render(CopyButton, { props: { value: 'token' } })
      expect(plain.getByRole('button').querySelector('.az-copy')).toBeTruthy()
      plain.unmount()

      const link = render(CopyButton, { props: { value: 'token', icon: 'az az-link' } })
      expect(link.getByRole('button').querySelector('.az-link')).toBeTruthy()
      expect(link.getByRole('button').querySelector('.az-copy')).toBeNull()
    })

    it('uses a custom ariaLabel when provided', () => {
      const { getByRole } = render(CopyButton, {
        props: { value: 'token', ariaLabel: 'Copy token' }
      })
      expect(getByRole('button', { name: 'Copy token' }).tagName).toBe('BUTTON')
    })

    it('honors a consumer-provided data-testid over the fallback', () => {
      const { getByTestId } = render(CopyButton, {
        props: { value: 'token' },
        attrs: { 'data-testid': 'copy-token' }
      })
      const root = getByTestId('copy-token')
      expect(root.tagName).toBe('SPAN')
      expect(root.querySelector('button')).toBeTruthy()
    })
  })

  describe('copy emission', () => {
    it('emits the text it copied when the value changes while the write is pending', async () => {
      let finish = () => {}
      const writeText = vi
        .spyOn(navigator.clipboard, 'writeText')
        .mockReturnValue(new Promise<void>((resolve) => (finish = resolve)))
      const { getByRole, emitted, rerender } = render(CopyButton, { props: { value: 'first' } })
      await fireEvent.click(getByRole('button', { name: 'Copy' }))
      expect(writeText).toHaveBeenCalledWith('first')
      await rerender({ value: 'second' })
      finish()
      await waitFor(() => expect(emitted().copy).toBeTruthy())
      expect((emitted().copy[0] as unknown[])[1]).toBe('first')
    })

    it('writes the value to the clipboard and emits copy with that value', async () => {
      const writeText = stubClipboardResolved()
      const { getByRole, emitted } = render(CopyButton, {
        props: { value: 'secret-value' }
      })

      await fireEvent.click(getByRole('button', { name: 'Copy' }))

      await waitFor(() => {
        expect(emitted().copy).toBeTruthy()
      })
      expect(writeText).toHaveBeenCalledWith('secret-value')
      const events = emitted().copy as [Event, string][]
      expect(events).toHaveLength(1)
      expect(events[0][0]).toBeInstanceOf(MouseEvent)
      expect(events[0][1]).toBe('secret-value')
    })

    it('swaps the accessible name to the copied label after a successful copy', async () => {
      stubClipboardResolved()
      const { getByRole } = render(CopyButton, {
        props: { value: 'secret-value', ariaLabel: 'Copy', copiedLabel: 'Copied' }
      })

      await fireEvent.click(getByRole('button', { name: 'Copy' }))

      await waitFor(() => {
        expect(getByRole('button', { name: 'Copied' }).tagName).toBe('BUTTON')
      })
    })

    it('honors a custom copiedLabel', async () => {
      stubClipboardResolved()
      const { getByRole } = render(CopyButton, {
        props: { value: 'secret-value', copiedLabel: 'Done!' }
      })

      await fireEvent.click(getByRole('button', { name: 'Copy' }))

      await waitFor(() => {
        expect(getByRole('button', { name: 'Done!' }).tagName).toBe('BUTTON')
      })
    })
  })

  describe('live announcement', () => {
    it('announces the copied label through the shared announcer, with no region of its own', async () => {
      stubClipboardResolved()
      const { getByRole, getByTestId } = render(CopyButton, {
        props: { value: 'secret-value', copiedLabel: 'Copied' }
      })
      expect(getByTestId('copy-button').querySelector('[role="status"], [aria-live]')).toBeNull()

      await fireEvent.click(getByRole('button', { name: 'Copy' }))

      await waitFor(() =>
        expect(document.querySelector('[data-azion-announcer]')?.textContent).toBe('Copied')
      )
    })
  })

  describe('disabled with a reason', () => {
    it('stays focusable, carries the reason as its title and does not copy', async () => {
      const writeText = stubClipboardResolved()
      const { getByRole, emitted } = render(CopyButton, {
        props: { value: 'token', disabled: true, disabledReason: 'Only owners can copy the token' }
      })
      const button = getByRole('button', { name: 'Copy' })
      expect(button.hasAttribute('disabled')).toBe(false)
      expect(button.getAttribute('aria-disabled')).toBe('true')
      expect(button.getAttribute('title')).toBe('Only owners can copy the token')

      await fireEvent.click(button)
      expect(writeText).not.toHaveBeenCalled()
      expect(emitted('copy')).toBeUndefined()
    })
  })

  describe('attribute forwarding', () => {
    it('lands consumer class, id and aria-describedby on the root', () => {
      const { getByTestId } = render(CopyButton, {
        props: { value: 'token' },
        attrs: { class: 'ms-auto', id: 'copy-token', 'aria-describedby': 'token-hint' }
      })
      const root = getByTestId('copy-button')
      expect(root.id).toBe('copy-token')
      expect(root.classList.contains('ms-auto')).toBe(true)
      expect(root.getAttribute('aria-describedby')).toBe('token-hint')
    })
  })

  describe('disabled', () => {
    it('renders a natively disabled button and does not emit copy on click', async () => {
      const writeText = stubClipboardResolved()
      const { getByRole, emitted } = render(CopyButton, {
        props: { value: 'secret-value', disabled: true }
      })

      const node = getByRole('button', { name: 'Copy' }) as HTMLButtonElement
      expect(node.disabled).toBe(true)

      await fireEvent.click(node)

      expect(emitted().copy).toBeUndefined()
      expect(writeText).not.toHaveBeenCalled()
    })
  })

  describe('empty value', () => {
    it('does not write to the clipboard or emit copy when value is empty', async () => {
      const writeText = stubClipboardResolved()
      const { getByRole, emitted } = render(CopyButton, {
        props: { value: '' }
      })

      await fireEvent.click(getByRole('button', { name: 'Copy' }))

      expect(writeText).not.toHaveBeenCalled()
      expect(emitted().copy).toBeUndefined()
    })
  })

  describe('clipboard blocked', () => {
    it('copies through the selection path when the clipboard API refuses, without the popover', async () => {
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('denied'))
      const execCommand = vi.spyOn(document, 'execCommand').mockReturnValue(true)
      const { getByRole, emitted } = render(CopyButton, { props: { value: 'azion-token-123' } })
      await fireEvent.click(getByRole('button', { name: 'Copy' }))

      await waitFor(() => expect(emitted().copy).toBeTruthy())
      expect(execCommand).toHaveBeenCalledWith('copy')
      expect((emitted().copy as [MouseEvent, string][])[0][1]).toBe('azion-token-123')
      expect(getByRole('button', { name: 'Copied' })).toBeTruthy()
      expect(document.body.querySelector('[role="dialog"]')).toBeNull()
      expect(document.body.querySelector('textarea')).toBeNull()
    })

    it('opens the manual-copy popover with the value selected and does not emit copy', async () => {
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('denied'))
      vi.spyOn(document, 'execCommand').mockReturnValue(false)
      const { getByRole, emitted, unmount } = render(CopyButton, {
        props: { value: 'azion-token-123' }
      })
      const button = getByRole('button', { name: 'Copy' })
      await fireEvent.click(button)

      const dialog = await waitFor(() => {
        const node = document.body.querySelector<HTMLElement>('[role="dialog"]')
        expect(node).toBeTruthy()
        return node!
      })
      expect(dialog).toHaveAccessibleName('Copy manually')
      expect(dialog).toHaveAccessibleDescription(/Press (Ctrl\+C|⌘C) to copy\./)
      const field = document.body.querySelector<HTMLInputElement>(
        'input[data-testid="copy-button__fallback-input"]'
      )!
      expect(field).toHaveAccessibleName('Value to copy')
      expect(field.value).toBe('azion-token-123')
      expect(field.readOnly).toBe(true)
      await waitFor(() => expect(document.activeElement).toBe(field))
      expect([field.selectionStart, field.selectionEnd]).toEqual([0, 'azion-token-123'.length])
      expect(emitted().copy).toBeUndefined()
      await expectNoA11yViolations(dialog)

      await fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(document.body.querySelector('[role="dialog"]')).toBeNull())
      expect(document.activeElement).toBe(button)
      unmount()
    })

    it('gives a touch hint instead of a key combination on a coarse pointer (A7-R1-36)', async () => {
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('denied'))
      vi.spyOn(document, 'execCommand').mockReturnValue(false)
      const native = window.matchMedia.bind(window)
      vi.spyOn(window, 'matchMedia').mockImplementation((query: string) =>
        query === '(pointer: coarse)'
          ? ({
              matches: true,
              media: query,
              onchange: null,
              addEventListener: () => {},
              removeEventListener: () => {},
              addListener: () => {},
              removeListener: () => {},
              dispatchEvent: () => false
            } as MediaQueryList)
          : native(query)
      )
      const { getByRole, unmount } = render(CopyButton, { props: { value: 'x' } })
      await fireEvent.click(getByRole('button', { name: 'Copy' }))
      await waitFor(() =>
        expect(document.body.querySelector('[role="dialog"]')).toHaveAccessibleDescription(
          'Touch and hold the text, then choose Copy.'
        )
      )
      unmount()
    })

    it('reads the fallback strings from the locale catalog', async () => {
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('denied'))
      vi.spyOn(document, 'execCommand').mockReturnValue(false)
      const view = render(ConfigProvider, {
        props: { locale: 'pt-BR', catalogs: LOCALES },
        slots: { default: () => h(CopyButton, { value: 'x' }) }
      })
      await fireEvent.click(view.getByRole('button', { name: 'Copiar' }))
      await waitFor(() =>
        expect(document.body.querySelector('[role="dialog"]')).toHaveAccessibleName(
          'Copie manualmente'
        )
      )
      view.unmount()
    })
  })

  describe('a11y (axe against styled DOM)', () => {
    it('idle state has no violations', async () => {
      const { container } = render(CopyButton, { props: { value: 'token' } })
      await expectNoA11yViolations(container)
    })

    it('copied state has no violations', async () => {
      stubClipboardResolved()
      const { container, getByRole } = render(CopyButton, { props: { value: 'token' } })
      await fireEvent.click(getByRole('button', { name: 'Copy' }))
      await waitFor(() => {
        expect(getByRole('button', { name: 'Copied' })).toBeTruthy()
      })
      await expectNoA11yViolations(container)
    })
  })

  describe('variant and size forwarded to IconButton', () => {
    const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const
    it.each(variants)('renders an accessible button for variant=%s', (variant) => {
      const { getByRole } = render(CopyButton, { props: { value: 'token', variant: variant } })
      expect(getByRole('button', { name: 'Copy' }).getAttribute('data-variant')).toBe(variant)
    })

    it('defaults to the large action size', () => {
      const { getByRole } = render(CopyButton, { props: { value: 'token' } })
      expect(getByRole('button', { name: 'Copy' }).getAttribute('data-size')).toBe('large')
    })

    const sizes = ['small', 'medium', 'large'] as const
    it.each(sizes)('renders an accessible button for size=%s', (size) => {
      const { getByRole } = render(CopyButton, { props: { value: 'token', size } })
      expect(getByRole('button', { name: 'Copy' }).getAttribute('data-size')).toBe(size)
    })
  })

  describe('documented examples', () => {
    it.each([
      ['Default', Default, 'ghost', 'Copy URL'],
      ['Outline', Outline, 'outline', 'Copy command']
    ])(
      'renders exactly the variant its name says in the %s example',
      async (_, example, variant, name) => {
        const view = render(example)
        expect(view.getByRole('button', { name }).getAttribute('data-variant')).toBe(variant)
        await expectNoA11yViolations(view.container)
      }
    )

    it('renders the whole scale in order in the Sizes example', () => {
      const buttons = render(Sizes).getAllByRole('button', { name: 'Copy URL' })
      expect(buttons.map((button) => button.getAttribute('data-size'))).toEqual([
        'small',
        'medium',
        'large'
      ])
    })

    it('disables the button in the Disabled example', () => {
      const button = render(Disabled).getByRole('button', { name: 'Copy URL' })
      expect((button as HTMLButtonElement).disabled).toBe(true)
    })

    it('keeps the button focusable with its reason in the DisabledReason example', async () => {
      const reason = 'Only an account owner can copy the API token.'
      const view = render(DisabledReason)
      const button = view.getByRole('button', { name: 'Copy token' })
      expect((button as HTMLButtonElement).disabled).toBe(false)
      expect(button.getAttribute('aria-disabled')).toBe('true')
      expect(button.getAttribute('title')).toBe(reason)
      expect(view.getByText(reason)).toBeTruthy()
      await expectNoA11yViolations(view.container)
    })

    it('draws the link glyph in the WithLinkIcon example', () => {
      const button = render(WithLinkIcon).getByRole('button', { name: 'Copy link to this section' })
      expect(button.querySelector('i.az-link')).toBeTruthy()
      expect(button.querySelector('i.az-copy')).toBeNull()
    })

    it('copies the value it shows in the BesideValue example', async () => {
      const write = stubClipboardResolved()
      const view = render(BesideValue)
      expect(view.getByText('acme-store.example.com')).toBeTruthy()
      await fireEvent.click(view.getByRole('button', { name: 'Copy domain' }))
      await waitFor(() => expect(write).toHaveBeenCalledWith('acme-store.example.com'))
    })
  })
})
