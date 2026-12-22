import userEvent from '@testing-library/user-event'
import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import Default from '../../../../examples/button/default.vue'
import Disabled from '../../../../examples/button/disabled.vue'
import DisabledReason from '../../../../examples/button/disabled-reason.vue'
import Inline from '../../../../examples/button/inline.vue'
import LinkVariant from '../../../../examples/button/link.vue'
import Loading from '../../../../examples/button/loading.vue'
import WithLeadingMark from '../../../../examples/button/with-leading-mark.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { UNSAFE_URLS } from '../../../test/unsafe-urls'
import Button from './button.vue'

describe('Button', () => {
  it('draws the brand mark of the WithLeadingMark example through the leading slot', () => {
    const view = render(WithLeadingMark)
    const mark = view.container.querySelector('.az-azion')
    expect(mark).not.toBeNull()
    expect(mark!.closest('[data-testid="button"]')?.textContent).toContain('Deploy now')
  })

  it.each(UNSAFE_URLS)('stays a native button for the unsafe href %j', (href) => {
    const { getByTestId } = render(Button, { props: { label: 'Go', href } })
    const root = getByTestId('button')
    expect(root.tagName).toBe('BUTTON')
    expect(root).not.toHaveAttribute('href')
  })

  it('keeps a blob or data href when the button downloads', () => {
    const { getByTestId } = render(Button, {
      props: { label: 'Save', href: 'data:image/png;base64,AAAA' },
      attrs: { download: 'image.png' }
    })
    expect(getByTestId('button')).toHaveAttribute('href', 'data:image/png;base64,AAAA')
  })

  describe('rendering & polymorphism', () => {
    it('renders default slot content as the label, and label when the slot is empty', () => {
      const slotted = render(Button, { slots: { default: 'Deploy now' } })
      expect(slotted.getByRole('button', { name: 'Deploy now' })).toBeTruthy()
      const withBoth = render(Button, {
        props: { label: 'Fallback' },
        slots: { default: 'Slotted' }
      })
      expect(withBoth.getByRole('button', { name: 'Slotted' })).toBeTruthy()
      expect(withBoth.queryByText('Fallback')).toBeNull()
      const anchor = render(Button, {
        props: { href: 'https://example.com' },
        slots: { default: 'Docs' }
      })
      expect(anchor.getByRole('link', { name: 'Docs' })).toBeTruthy()
    })

    it('renders a <button> with the label and the default testid', () => {
      const { getByRole } = render(Button, { props: { label: 'Save' } })
      const node = getByRole('button', { name: 'Save' })
      expect(node.tagName).toBe('BUTTON')
      expect(node.getAttribute('data-testid')).toBe('button')
    })

    it('renders an <a> when href is set, carrying href/target/rel', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Docs', href: 'https://example.com', target: '_blank' }
      })
      const link = getByRole('link', { name: 'Docs' })
      expect(link.tagName).toBe('A')
      expect(link.getAttribute('href')).toBe('https://example.com')
      expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    })

    it('honors a consumer-provided data-testid over the fallback', () => {
      const { getByTestId } = render(Button, {
        props: { label: 'Save' },
        attrs: { 'data-testid': 'save-button' }
      })
      expect(getByTestId('save-button').tagName).toBe('BUTTON')
    })

    it.each(['primary', 'secondary', 'outline', 'ghost', 'danger', 'link'] as const)(
      'reflects variant=%s on data-variant',
      (variant) => {
        const { getByRole } = render(Button, { props: { label: 'Skip', variant: variant } })
        expect(getByRole('button', { name: 'Skip' }).getAttribute('data-variant')).toBe(variant)
      }
    )

    it.each(['small', 'medium', 'large'] as const)('reflects size=%s on data-size', (size) => {
      const { getByRole } = render(Button, { props: { label: 'Skip', size } })
      expect(getByRole('button', { name: 'Skip' }).getAttribute('data-size')).toBe(size)
    })

    it('marks a loading or disabled button inactive', () => {
      const loading = render(Button, { props: { label: 'Save', loading: true } })
      const node = loading.getByRole('button', { name: 'Save' })
      expect(node.hasAttribute('data-loading')).toBe(true)
      expect(node.hasAttribute('data-inert')).toBe(true)
      loading.unmount()
      const idle = render(Button, { props: { label: 'Save' } })
      expect(idle.getByRole('button', { name: 'Save' }).hasAttribute('data-inert')).toBe(false)
    })

    it('keeps the shape of a disabled outline or ghost button and fills the others', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Share', variant: 'ghost', disabled: true }
      })
      const classes = getByRole('button', { name: 'Share' }).classList
      expect(
        classes.contains(
          'data-[inert]:not-data-[variant=link]:not-data-[variant=ghost]:not-data-[variant=outline]:bg-(--bg-disabled)'
        )
      ).toBe(true)
      expect(
        classes.contains('data-[inert]:data-[variant=outline]:border-(--border-default)')
      ).toBe(true)
    })

    it('lands a consumer class on the root', () => {
      const { getByRole } = render(Button, { props: { label: 'Save' }, attrs: { class: 'w-full' } })
      expect(getByRole('button', { name: 'Save' }).classList.contains('w-full')).toBe(true)
    })
  })

  describe('inline', () => {
    it('sets a link action inside a sentence as a native button styled like an inline link', async () => {
      const view = render(Inline)
      const node = view.getByRole('button', { name: 'Enter the code' })
      expect(node.tagName).toBe('BUTTON')
      expect(node.hasAttribute('data-inline')).toBe(true)
      expect(node.classList.contains('text-link')).toBe(true)
      expect(node.querySelector('[data-slot=touch-target]')).toBeNull()
      const link = view.getByRole('link', { name: 'how device sign-in works' })
      expect(link.classList.contains('text-link')).toBe(true)
      await expectNoA11yViolations(view.container)
    })

    it('emits click, and suppresses it while disabled', async () => {
      const view = render(Button, {
        props: { label: 'Enter the code', variant: 'link', inline: true }
      })
      await fireEvent.click(view.getByRole('button', { name: 'Enter the code' }))
      expect(view.emitted('click')).toHaveLength(1)
      view.unmount()
      const off = render(Button, {
        props: { label: 'Enter the code', variant: 'link', inline: true, disabled: true }
      })
      await fireEvent.click(off.getByRole('button', { name: 'Enter the code' }))
      expect(off.emitted('click')).toBeUndefined()
    })

    it('has no effect on a variant other than link', () => {
      const view = render(Button, { props: { label: 'Save', inline: true } })
      expect(view.getByRole('button', { name: 'Save' }).hasAttribute('data-inline')).toBe(false)
    })
  })

  describe('variant="link"', () => {
    it('stays a native button that emits click, marked with data-variant', async () => {
      const view = render(Button, { props: { label: 'Connect Git Repository', variant: 'link' } })
      const node = view.getByRole('button', { name: 'Connect Git Repository' })
      expect(node.tagName).toBe('BUTTON')
      expect(node.getAttribute('type')).toBe('button')
      expect(node.getAttribute('data-variant')).toBe('link')
      await fireEvent.click(node)
      expect(view.emitted('click')).toHaveLength(1)
    })

    it('suppresses click while disabled or loading', async () => {
      for (const state of [{ disabled: true }, { loading: true }]) {
        const view = render(Button, { props: { label: 'Show rules', variant: 'link', ...state } })
        await fireEvent.click(view.getByRole('button', { name: 'Show rules' }))
        expect(view.emitted('click')).toBeUndefined()
        view.unmount()
      }
    })

    it('has no axe violations in the Link example', async () => {
      const { container, getByRole } = render(LinkVariant)
      expect(getByRole('button', { name: 'View logs' }).getAttribute('data-variant')).toBe('link')
      await expectNoA11yViolations(container)
    })
  })

  describe('attribute forwarding', () => {
    it('gives the button the consumer aria-label as its accessible name', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Import' },
        attrs: { 'aria-label': 'Import repository' }
      })
      expect(getByRole('button', { name: 'Import repository' }).tagName).toBe('BUTTON')
    })

    it('gives the anchor the consumer aria-label as its accessible name', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Import', href: '/import' },
        attrs: { 'aria-label': 'Import repository' }
      })
      expect(getByRole('link', { name: 'Import repository' }).tagName).toBe('A')
    })

    it('lands id, aria-describedby, name and form on the native button', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Save' },
        attrs: { id: 'save', 'aria-describedby': 'save-hint', name: 'intent', form: 'settings' }
      })
      const node = getByRole('button', { name: 'Save' })
      expect(node.id).toBe('save')
      expect(node.getAttribute('aria-describedby')).toBe('save-hint')
      expect(node.getAttribute('name')).toBe('intent')
      expect(node.getAttribute('form')).toBe('settings')
    })

    it('keeps its own disabled state when the consumer passes a conflicting aria-disabled', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Save', disabled: true },
        attrs: { 'aria-disabled': 'false' }
      })
      expect(getByRole('button', { name: 'Save' }).getAttribute('aria-disabled')).toBe('true')
    })

    it('has no axe violations with a consumer aria-label', async () => {
      const { container } = render(Button, {
        props: { label: 'Import' },
        attrs: { 'aria-label': 'Import repository' }
      })
      await expectNoA11yViolations(container)
    })
  })

  describe('click emission', () => {
    it('emits click with a MouseEvent when active', async () => {
      const { getByRole, emitted } = render(Button, { props: { label: 'Go' } })
      await fireEvent.click(getByRole('button'))
      const events = emitted().click as MouseEvent[][]
      expect(events).toHaveLength(1)
      expect(events[0][0]).toBeInstanceOf(MouseEvent)
    })
  })

  describe('disabled', () => {
    it('sets the native + aria disabled state and suppresses click', async () => {
      const { getByRole, emitted } = render(Button, {
        props: { label: 'Save', disabled: true }
      })
      const node = getByRole('button', { name: 'Save' }) as HTMLButtonElement
      expect(node.disabled).toBe(true)
      expect(node.getAttribute('aria-disabled')).toBe('true')
      await fireEvent.click(node)
      expect(emitted().click).toBeUndefined()
    })
  })

  describe('loading', () => {
    it('exposes aria-busy, shows the spinner, and suppresses click (not natively disabled)', async () => {
      const { getByRole, getByTestId, emitted } = render(Button, {
        props: { label: 'Save', loading: true }
      })
      const node = getByRole('button', { name: 'Save' }) as HTMLButtonElement
      expect(node.getAttribute('aria-busy')).toBe('true')
      expect(node.disabled).toBe(false)
      expect(getByTestId('button__loading')).toBeTruthy()
      await fireEvent.click(node)
      expect(emitted().click).toBeUndefined()
    })
  })

  describe('form submission', () => {
    const renderInForm = (props: Record<string, unknown>) => {
      const form = document.createElement('form')
      const field = document.createElement('input')
      form.appendChild(field)
      document.body.appendChild(form)
      let submits = 0
      form.addEventListener('submit', (event) => {
        event.preventDefault()
        submits += 1
      })
      const utils = render(Button, { props: { label: 'Send', ...props }, container: form })
      return { ...utils, field, submitCount: () => submits }
    }

    it('defaults to type button and never submits its form', async () => {
      const { getByRole, submitCount } = renderInForm({})
      const node = getByRole('button', { name: 'Send' })
      expect(node.getAttribute('type')).toBe('button')
      await fireEvent.click(node)
      expect(submitCount()).toBe(0)
    })

    it('submits its form on click when type is submit, and still emits click', async () => {
      const { getByRole, emitted, submitCount } = renderInForm({ type: 'submit' })
      const node = getByRole('button', { name: 'Send' })
      expect(node.getAttribute('type')).toBe('submit')
      await fireEvent.click(node)
      expect(submitCount()).toBe(1)
      expect(emitted().click).toHaveLength(1)
    })

    it('submits its form on Enter inside a field when type is submit', async () => {
      const { field, submitCount } = renderInForm({ type: 'submit' })
      field.focus()
      await userEvent.keyboard('{Enter}')
      expect(submitCount()).toBe(1)
    })

    it.each([
      ['disabled', { disabled: true }],
      ['loading', { loading: true }]
    ])('does not submit while %s, by click or by Enter', async (_, state) => {
      const { getByRole, field, submitCount } = renderInForm({ type: 'submit', ...state })
      await fireEvent.click(getByRole('button', { name: 'Send' }))
      field.focus()
      await userEvent.keyboard('{Enter}')
      expect(submitCount()).toBe(0)
    })

    it('leaves the type off the anchor when href is set', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Docs', href: '/docs', type: 'submit' }
      })
      expect(getByRole('link', { name: 'Docs' }).hasAttribute('type')).toBe(false)
    })
  })

  describe('icon', () => {
    it('leaves the position attribute off when there is no icon', () => {
      const { getByRole } = render(Button, { props: { label: 'Save' } })
      expect(getByRole('button').hasAttribute('data-icon-position')).toBe(false)
    })

    it('defaults an icon to the leading side', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Save', icon: 'az az-check' }
      })
      expect(getByRole('button').getAttribute('data-icon-position')).toBe('leading')
    })

    it('puts the glyph after the label when iconPosition is trailing', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Read the guide', icon: 'az az-chevron-right', iconPosition: 'trailing' }
      })
      const node = getByRole('button', { name: 'Read the guide' })
      expect(node.getAttribute('data-icon-position')).toBe('trailing')
      const glyph = node.querySelector('[data-icon-position=trailing]')
      expect(glyph).toBeTruthy()
      expect(glyph?.getAttribute('aria-hidden')).toBe('true')
    })

    it('keeps a trailing glyph still unless animated is set', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Read the guide', icon: 'az az-chevron-right', iconPosition: 'trailing' }
      })
      expect(getByRole('button').querySelector('[data-animated]')).toBeNull()
    })

    it('marks a trailing glyph animated when animated is set', () => {
      const { getByRole } = render(Button, {
        props: {
          label: 'Read the guide',
          icon: 'az az-chevron-right',
          iconPosition: 'trailing',
          animated: true
        }
      })
      expect(getByRole('button').querySelector('i[data-animated]')).toBeTruthy()
    })

    it('never animates a leading glyph', () => {
      const { getByRole } = render(Button, {
        props: { label: 'Save', icon: 'az az-check', animated: true }
      })
      expect(getByRole('button').querySelector('[data-animated]')).toBeNull()
    })

    it('draws the leading slot first, ahead of a trailing glyph, without renaming the control', () => {
      const { getByRole } = render(Button, {
        props: {
          label: 'Deploy now',
          icon: 'az az-chevron-right',
          iconPosition: 'trailing',
          animated: true,
          href: '/deploy'
        },
        slots: { leading: '<i data-mark class="az az-azion" aria-hidden="true"></i>' }
      })
      const node = getByRole('link', { name: 'Deploy now' })
      const mark = node.querySelector('[data-mark]')
      const glyph = node.querySelector('i[data-icon-position=trailing]')
      expect(mark).toBeTruthy()
      expect(glyph).toBeTruthy()
      expect(mark?.parentElement?.firstElementChild).toBe(mark)
      expect(
        mark!.compareDocumentPosition(glyph!) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    })

    it('replaces the glyph with the spinner while loading', () => {
      const { getByRole, getByTestId } = render(Button, {
        props: {
          label: 'Save',
          icon: 'az az-chevron-right',
          iconPosition: 'trailing',
          loading: true
        }
      })
      expect(getByTestId('button__loading')).toBeTruthy()
      expect(getByRole('button').querySelector('i[data-icon-position]')).toBeNull()
    })
  })

  describe('a11y (axe against styled DOM)', () => {
    it('Default has no violations', async () => {
      const { container } = render(Button, { props: { label: 'Save' } })
      await expectNoA11yViolations(container)
    })

    it('Prefix + trailing glyph has no violations', async () => {
      const { container } = render(Button, {
        props: { label: 'Deploy now', icon: 'az az-chevron-right', iconPosition: 'trailing' },
        slots: { leading: '<i class="az az-azion" aria-hidden="true"></i>' }
      })
      await expectNoA11yViolations(container)
    })

    it('Anchor variant has no violations', async () => {
      const { container } = render(Button, {
        props: { label: 'Docs', href: 'https://example.com' }
      })
      await expectNoA11yViolations(container)
    })
  })

  describe('documented examples (the example file runs in-test)', () => {
    it('Default story mounts an enabled button', () => {
      const { getByRole } = render(Default)
      expect(getByRole('button', { name: 'Deploy' }).tagName).toBe('BUTTON')
    })

    it('Disabled story is disabled', () => {
      const { getByRole } = render(Disabled)
      expect((getByRole('button', { name: 'Button' }) as HTMLButtonElement).disabled).toBe(true)
    })

    it('Loading story renders the spinner', () => {
      const { getByTestId } = render(Loading)
      expect(getByTestId('button__loading')).toBeTruthy()
    })
  })

  describe('one root', () => {
    it('marks its inner parts with data-slot', () => {
      const { getByRole } = render(Button, { props: { label: 'Save', icon: 'az az-save' } })
      const button = getByRole('button')
      expect(button.querySelector('[data-slot="content"]')).toBeTruthy()
      expect(button.querySelector('[data-slot="icon"]')).toBeTruthy()
      expect(button.querySelector('[data-slot="label"]')?.textContent).toBe('Save')
    })

    it('renders nothing around the button while there is no reason', () => {
      const { container, getByRole } = render(Button, { props: { label: 'Save', disabled: true } })
      expect(getByRole('button').parentElement).toBe(container)
    })
  })

  describe('disabled reason', () => {
    const reason = 'Only an account owner can delete an application.'

    it('keeps the button focusable and unavailable, and never emits click', async () => {
      const user = userEvent.setup()
      const view = render(Button, {
        props: { label: 'Delete', disabled: true, disabledReason: reason }
      })
      const button = view.getByRole('button') as HTMLButtonElement
      expect(button.disabled).toBe(false)
      expect(button.getAttribute('aria-disabled')).toBe('true')
      expect(button.hasAttribute('data-disabled')).toBe(true)
      button.focus()
      expect(document.activeElement).toBe(button)
      await user.click(button)
      await user.keyboard('{Enter}')
      expect(view.emitted('click')).toBeUndefined()
    })

    it('shows the reason on screen in the example and reads it as the description', async () => {
      const view = render(DisabledReason)
      const button = view.getByRole('button', {
        name: 'Delete application',
        description: reason
      })
      expect(button.getAttribute('title')).toBe(reason)
      const visible = view.getByText(reason)
      expect(visible.closest('button')).toBeNull()
      expect(button.getAttribute('aria-describedby')).toBe(visible.id)
      await expectNoA11yViolations(view.container)
    })

    it('does not submit its form', async () => {
      const user = userEvent.setup()
      let submits = 0
      const view = render({
        components: { Button },
        setup: () => ({ onSubmit: (event: Event) => (event.preventDefault(), submits++) }),
        template: `<form @submit="onSubmit"><input aria-label="Name" /><Button type="submit" label="Save" disabled disabled-reason="Fill in the name first." /></form>`
      })
      await user.click(view.getByRole('button', { name: 'Save' }))
      await user.type(view.container.querySelector('input') as HTMLInputElement, '{Enter}')
      expect(submits).toBe(0)
    })

    it('ignores the reason while the button is enabled', () => {
      const { container, getByRole } = render(Button, {
        props: { label: 'Delete', disabledReason: reason }
      })
      expect(getByRole('button').parentElement).toBe(container)
      expect(getByRole('button').hasAttribute('aria-disabled')).toBe(false)
      expect(getByRole('button').hasAttribute('title')).toBe(false)
    })
  })

  describe('loading announcement', () => {
    const spoken = () => document.querySelector('[data-azion-announcer]')?.textContent ?? ''

    afterEach(() => {
      document.querySelector('[data-azion-announcer]')?.remove()
    })

    it('announces nothing without a loadingLabel', async () => {
      const view = render(Button, { props: { label: 'Save' } })
      await view.rerender({ loading: true })
      expect(spoken()).toBe('')
      expect(view.getByRole('button').getAttribute('aria-busy')).toBe('true')
    })

    it('announces loadingLabel when given', async () => {
      const view = render(Button, { props: { label: 'Save', loadingLabel: 'Saving changes' } })
      expect(spoken()).toBe('')
      await view.rerender({ loading: true })
      expect(spoken()).toBe('Saving changes')
    })
  })

  describe('touch target', () => {
    it('adds a 44px hit area on coarse pointers without changing the drawn size', () => {
      const view = render(Button, { props: { label: 'Save' } })
      const target = view.getByRole('button').querySelector('[data-slot="touch-target"]')

      expect(target?.getAttribute('aria-hidden')).toBe('true')
      expect(target?.className).toContain('pointer-coarse:block')
      expect(target?.className).toContain('inset-[min(0rem,calc(50%-22px))]')
    })

    it('gives the boxless link variant a 24px hit area with a mouse', () => {
      const view = render(Button, { props: { label: 'Held deliveries', variant: 'link' } })
      const target = view.getByRole('button').querySelector('[data-slot="touch-target"]')

      expect(target?.className).toContain('pointer-fine:group-data-[variant=link]/button:block')
      expect(target?.className).toContain(
        'pointer-fine:group-data-[variant=link]/button:inset-[min(0rem,calc(50%-12px))]'
      )
    })
  })

  it('keeps a title passed by the consumer', () => {
    const view = render(Button, {
      props: { label: 'Open' },
      attrs: { title: 'Open the full name' }
    })
    expect(view.container.querySelector('button')?.getAttribute('title')).toBe('Open the full name')
  })
})
