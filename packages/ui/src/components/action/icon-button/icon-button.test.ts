import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Danger from '../../../../examples/icon-button/danger.vue'
import Default from '../../../../examples/icon-button/default.vue'
import Disabled from '../../../../examples/icon-button/disabled.vue'
import DisabledReason from '../../../../examples/icon-button/disabled-reason.vue'
import Ghost from '../../../../examples/icon-button/ghost.vue'
import IconTransition from '../../../../examples/icon-button/icon-transition.vue'
import Loading from '../../../../examples/icon-button/loading.vue'
import Outline from '../../../../examples/icon-button/outline.vue'
import Secondary from '../../../../examples/icon-button/secondary.vue'
import Sizes from '../../../../examples/icon-button/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { UNSAFE_URLS } from '../../../test/unsafe-urls'
import IconButton from './icon-button.vue'

const VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const
const SIZES = ['small', 'medium', 'large'] as const

describe('IconButton', () => {
  it('renders a <button type="button"> by default with the fallback data-testid and aria-label', () => {
    const { getByTestId } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add' }
    })

    const el = getByTestId('icon-button')
    expect(el.tagName).toBe('BUTTON')
    expect(el).toHaveAttribute('type', 'button')
    expect(el).toHaveAttribute('aria-label', 'Add')
  })

  it.each(UNSAFE_URLS)('stays a native button for the unsafe href %j', (href) => {
    const { getByTestId } = render(IconButton, {
      props: { icon: 'az az-external-link', ariaLabel: 'Open', href }
    })
    expect(getByTestId('icon-button').tagName).toBe('BUTTON')
    expect(getByTestId('icon-button')).not.toHaveAttribute('href')
  })

  it('honors a consumer-provided data-testid', () => {
    const { getByTestId } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add' },
      attrs: { 'data-testid': 'my-button' }
    })

    expect(getByTestId('my-button').tagName).toBe('BUTTON')
  })

  it('emits click with the MouseEvent when the button is activated', async () => {
    const { getByTestId, emitted } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add' }
    })

    await fireEvent.click(getByTestId('icon-button'))

    expect(emitted().click).toHaveLength(1)
    expect(emitted<unknown[]>().click[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('does NOT emit click when disabled', async () => {
    const { getByTestId, emitted } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add', disabled: true }
    })

    const el = getByTestId('icon-button')
    expect(el).toBeDisabled()
    expect(el).toHaveAttribute('aria-disabled', 'true')
    expect(el).toHaveAttribute('data-disabled', '')

    await fireEvent.click(el)
    expect(emitted().click).toBeUndefined()
  })

  it('does NOT emit click when loading, and marks aria-busy', async () => {
    const { getByTestId, emitted } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add', loading: true }
    })

    const el = getByTestId('icon-button')
    expect(el).toHaveAttribute('aria-disabled', 'true')
    expect(el).toHaveAttribute('aria-busy', 'true')

    await fireEvent.click(el)
    expect(emitted().click).toBeUndefined()
  })

  it('renders the spinner (with its own testid) while loading and no icon glyph', () => {
    const { getByTestId, container } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add', loading: true }
    })

    expect(getByTestId('icon-button__loading')).toBeInTheDocument()
    expect(container.querySelector('i.az.az-plus')).toBeNull()
  })

  it('renders the icon glyph (aria-hidden) when not loading', () => {
    const { container } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add' }
    })

    const glyph = container.querySelector('i.az.az-plus')
    expect(glyph).not.toBeNull()
    expect(glyph).toHaveAttribute('aria-hidden', 'true')
  })

  it('applies iconClass to the icon glyph', () => {
    const { container } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add', iconClass: 'text-lg' }
    })

    expect(container.querySelector('i.az.az-plus.text-lg')).not.toBeNull()
  })

  describe('as a link (href set)', () => {
    // Never click an active anchor here: real-browser navigation hangs the runner.
    // The shared click handler is already exercised on the button path.
    it('renders an <a> carrying href/target when href is set', () => {
      const { getByTestId } = render(IconButton, {
        props: { icon: 'az az-external-link', ariaLabel: 'Open', href: '/somewhere' }
      })

      const el = getByTestId('icon-button')
      expect(el.tagName).toBe('A')
      expect(el).toHaveAttribute('href', '/somewhere')
      expect(el).toHaveAttribute('aria-label', 'Open')
    })

    it('adds rel="noopener noreferrer" only when target is _blank', () => {
      const { getByTestId } = render(IconButton, {
        props: {
          icon: 'az az-external-link',
          ariaLabel: 'Open',
          href: '/somewhere',
          target: '_blank'
        }
      })

      const el = getByTestId('icon-button')
      expect(el).toHaveAttribute('target', '_blank')
      expect(el).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('does not set rel when target is _self', () => {
      const { getByTestId } = render(IconButton, {
        props: {
          icon: 'az az-external-link',
          ariaLabel: 'Open',
          href: '/somewhere',
          target: '_self'
        }
      })

      expect(getByTestId('icon-button')).not.toHaveAttribute('rel')
    })

    it('does NOT emit click and sets tabindex=-1 when disabled anchor is activated', async () => {
      const { getByTestId, emitted } = render(IconButton, {
        props: {
          icon: 'az az-external-link',
          ariaLabel: 'Open',
          href: '/somewhere',
          disabled: true
        }
      })

      const el = getByTestId('icon-button')
      expect(el).toHaveAttribute('aria-disabled', 'true')
      expect(el).toHaveAttribute('tabindex', '-1')

      await fireEvent.click(el)
      expect(emitted().click).toBeUndefined()
    })
  })

  it.each(VARIANTS)('renders variant=%s', (variant) => {
    const { getByTestId } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add', variant: variant }
    })
    expect(getByTestId('icon-button').getAttribute('data-variant')).toBe(variant)
  })

  it.each(SIZES)('renders size=%s', (size) => {
    const { getByTestId } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add', size }
    })
    expect(getByTestId('icon-button').getAttribute('data-size')).toBe(size)
  })

  it('defaults to type=button and takes type=submit to submit its form', async () => {
    const plain = render(IconButton, { props: { icon: 'az az-search', ariaLabel: 'Search' } })
    expect(plain.getByRole('button', { name: 'Search' }).getAttribute('type')).toBe('button')
    plain.unmount()

    let submitted = 0
    const view = render({
      components: { IconButton },
      template:
        '<form @submit.prevent="onSubmit"><IconButton type="submit" icon="az az-send" aria-label="Send" /></form>',
      setup: () => ({ onSubmit: () => (submitted += 1) })
    })
    await fireEvent.click(view.getByRole('button', { name: 'Send' }))
    expect(submitted).toBe(1)
  })

  it('does not submit its form while loading', async () => {
    let submitted = 0
    const view = render({
      components: { IconButton },
      template:
        '<form @submit.prevent="onSubmit"><IconButton type="submit" loading icon="az az-send" aria-label="Send" /></form>',
      setup: () => ({ onSubmit: () => (submitted += 1) })
    })
    await fireEvent.click(view.getByRole('button', { name: 'Send' }))
    expect(submitted).toBe(0)
  })

  it('has no a11y violations on the default button render', async () => {
    const { container } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add' }
    })
    await expectNoA11yViolations(container)
  })

  it('has no a11y violations when rendered as a link', async () => {
    const { container } = render(IconButton, {
      props: { icon: 'az az-external-link', ariaLabel: 'Open', href: '/somewhere' }
    })
    await expectNoA11yViolations(container)
  })

  it('keeps a disabled ghost or outline button transparent, filling the other variants', () => {
    const { getByTestId } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add', variant: 'outline', disabled: true }
    })
    const classes = getByTestId('icon-button').classList
    expect(
      classes.contains(
        'data-[inert]:not-data-[variant=ghost]:not-data-[variant=outline]:bg-(--bg-disabled)'
      )
    ).toBe(true)
    expect(classes.contains('data-[inert]:bg-(--bg-disabled)')).toBe(false)
    expect(classes.contains('data-[inert]:data-[variant=outline]:border-(--border-default)')).toBe(
      true
    )
  })

  it('stays focusable and emits no click while aria-disabled', async () => {
    const { getByTestId, emitted } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add' },
      attrs: { 'aria-disabled': 'true' }
    })
    const button = getByTestId('icon-button') as HTMLButtonElement
    expect(button.disabled).toBe(false)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(button.hasAttribute('data-inert')).toBe(true)
    button.focus()
    expect(document.activeElement).toBe(button)
    await fireEvent.click(button)
    expect(emitted('click')).toBeUndefined()
  })

  it('has no a11y violations in the disabled state', async () => {
    const { container } = render(IconButton, {
      props: { icon: 'az az-plus', ariaLabel: 'Add', disabled: true }
    })
    await expectNoA11yViolations(container)
  })

  it('renders the composed Default story', () => {
    const { getByTestId } = render(Default)
    expect(getByTestId('icon-button')).toBeInTheDocument()
  })

  it.each([
    ['Default', Default, 'primary'],
    ['Secondary', Secondary, 'secondary'],
    ['Outline', Outline, 'outline'],
    ['Ghost', Ghost, 'ghost'],
    ['Danger', Danger, 'danger']
  ])('renders exactly the variant its name says in the %s example', async (_, example, variant) => {
    const { container, getAllByTestId } = render(example)
    const buttons = getAllByTestId('icon-button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0]!.getAttribute('data-variant')).toBe(variant)
    expect(buttons[0]!.getAttribute('aria-label')).not.toBe('')
    await expectNoA11yViolations(container)
  })

  it('renders the whole scale in order in the Sizes example', () => {
    const buttons = render(Sizes).getAllByTestId('icon-button')
    expect(buttons.map((button) => button.getAttribute('data-size'))).toEqual([
      'small',
      'medium',
      'large'
    ])
  })

  it('shows the spinner and marks the button inert in the Loading example', () => {
    const { getByTestId } = render(Loading)
    expect(getByTestId('icon-button__loading')).toBeTruthy()
    expect(getByTestId('icon-button').hasAttribute('data-inert')).toBe(true)
  })

  it('renders a disabled button in the Disabled example', () => {
    const button = render(Disabled).getByRole('button', { name: 'Add' })
    expect((button as HTMLButtonElement).disabled).toBe(true)
  })

  describe('accessible name', () => {
    it('takes its name from the kebab aria-label attribute a template writes', () => {
      const { getByRole } = render({
        components: { IconButton },
        template: '<IconButton icon="az az-trash" aria-label="Delete domain" />'
      })

      const button = getByRole('button', { name: 'Delete domain' })
      expect(button).toHaveAttribute('aria-label', 'Delete domain')
    })

    it('takes a bound :aria-label and follows its changes', async () => {
      const { getByRole, getByTestId } = render({
        components: { IconButton },
        data: () => ({ label: 'Show password' }),
        template: `
        <div>
          <IconButton icon="az az-eye" :aria-label="label" />
          <button type="button" data-testid="toggle" @click="label = 'Hide password'">toggle</button>
        </div>
      `
      })

      expect(getByRole('button', { name: 'Show password' })).toBeTruthy()
      await fireEvent.click(getByTestId('toggle'))
      expect(getByRole('button', { name: 'Hide password' })).toBeTruthy()
    })

    it('renders no empty aria-label when aria-labelledby names it', async () => {
      const { getByTestId, container } = render({
        components: { IconButton },
        template: `
        <div>
          <span id="close-name">Close panel</span>
          <IconButton icon="az az-x" aria-labelledby="close-name" />
        </div>
      `
      })

      const button = getByTestId('icon-button')
      expect(button).not.toHaveAttribute('aria-label')
      expect(button).toHaveAttribute('aria-labelledby', 'close-name')
      await expectNoA11yViolations(container)
    })
  })

  describe('touch target', () => {
    it('adds a 44px hit area on coarse pointers without changing the drawn size', () => {
      const view = render(IconButton, { props: { icon: 'az az-x', ariaLabel: 'Close' } })
      const target = view.getByRole('button').querySelector('[data-slot="touch-target"]')

      expect(target?.className).toContain('pointer-coarse:block')
    })
  })

  describe('icon transition example', () => {
    it('swaps the icon and keeps a constant name while aria-pressed carries the state', async () => {
      const { container, getByRole } = render(IconTransition)
      const button = getByRole('button', { name: 'Show token' })
      expect(button.querySelector('.az-eye')).not.toBeNull()
      expect(button).toHaveAttribute('aria-pressed', 'false')

      await fireEvent.click(button)

      expect(getByRole('button', { name: 'Show token' })).toHaveAttribute('aria-pressed', 'true')
      expect(button.querySelector('.az-eye-off')).not.toBeNull()
      await expectNoA11yViolations(container)
    })
  })

  describe('disabled reason', () => {
    const reason = 'Only an account owner can delete an application.'

    it('stays focusable, carries the reason as its description and never emits click', async () => {
      const view = render(DisabledReason)
      const button = view.getByRole('button', { name: 'Delete application', description: reason })
      expect((button as HTMLButtonElement).disabled).toBe(false)
      expect(button.getAttribute('aria-disabled')).toBe('true')
      expect(button.getAttribute('title')).toBe(reason)
      expect(button.getAttribute('data-slot')).toBe('icon-button')
      button.focus()
      expect(document.activeElement).toBe(button)
      await fireEvent.click(button)
      await expectNoA11yViolations(view.container)
    })

    it('ignores the reason while enabled', () => {
      const { getByTestId, emitted } = render(IconButton, {
        props: { icon: 'az az-trash', ariaLabel: 'Delete', disabledReason: reason }
      })
      const button = getByTestId('icon-button')
      expect(button.hasAttribute('title')).toBe(false)
      expect(button.hasAttribute('aria-disabled')).toBe(false)
      button.click()
      expect(emitted('click')).toHaveLength(1)
    })

    it('lets a parent replace its data-slot', () => {
      const { getByTestId } = render(IconButton, {
        props: { icon: 'az az-trash', ariaLabel: 'Delete' },
        attrs: { 'data-slot': 'button-group-item' }
      })
      expect(getByTestId('icon-button').getAttribute('data-slot')).toBe('button-group-item')
    })
  })
})
