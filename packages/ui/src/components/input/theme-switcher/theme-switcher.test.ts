import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/theme-switcher/default.vue'
import Disabled from '../../../../examples/theme-switcher/disabled.vue'
import Sizes from '../../../../examples/theme-switcher/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeRadioGroupPattern } from '../../../test/patterns'
import ThemeSwitcher from './theme-switcher.vue'

describe('ThemeSwitcher', () => {
  it('renders a radiogroup root with the default testid and three icon-only radio segments', () => {
    const { getByTestId, getAllByRole } = render(ThemeSwitcher)

    const root = getByTestId('theme-switcher')
    expect(root.getAttribute('role')).toBe('radiogroup')
    expect(root.getAttribute('aria-label')).toBe('Theme')

    const segments = getAllByRole('radio')
    expect(segments).toHaveLength(3)
    expect(segments.map((segment) => segment.getAttribute('aria-label'))).toEqual([
      'System',
      'Dark',
      'Light'
    ])

    for (const segment of segments) {
      expect(segment.tagName).toBe('BUTTON')
      expect(segment.getAttribute('type')).toBe('button')
      expect(segment.querySelector('i')?.getAttribute('aria-hidden')).toBe('true')
    }
  })

  it('honors a consumer-supplied data-testid on the root and derives the indicator testid from it', () => {
    const { getByTestId } = render(ThemeSwitcher, {
      attrs: { 'data-testid': 'my-switcher' }
    })

    expect(getByTestId('my-switcher').getAttribute('role')).toBe('radiogroup')
    expect(getByTestId('my-switcher__indicator')).toBeTruthy()
  })

  it('defaults to system: that segment is aria-checked, data-state=active and the only tab stop', () => {
    const { getByRole } = render(ThemeSwitcher)

    const system = getByRole('radio', { name: 'System' })
    expect(system.getAttribute('aria-checked')).toBe('true')
    expect(system.getAttribute('data-state')).toBe('active')
    expect(system.getAttribute('tabindex')).toBe('0')

    for (const name of ['Dark', 'Light']) {
      const segment = getByRole('radio', { name })
      expect(segment.getAttribute('aria-checked')).toBe('false')
      expect(segment.getAttribute('data-state')).toBe('inactive')
      expect(segment.getAttribute('tabindex')).toBe('-1')
    }
  })

  it('reflects the value prop: the matching segment becomes the active radio', async () => {
    const { getByRole, rerender } = render(ThemeSwitcher, {
      props: { modelValue: 'dark' }
    })

    expect(getByRole('radio', { name: 'Dark' }).getAttribute('aria-checked')).toBe('true')
    expect(getByRole('radio', { name: 'System' }).getAttribute('aria-checked')).toBe('false')

    await rerender({ modelValue: 'light' })

    expect(getByRole('radio', { name: 'Light' }).getAttribute('aria-checked')).toBe('true')
    expect(getByRole('radio', { name: 'Dark' }).getAttribute('aria-checked')).toBe('false')
  })

  it('maps size to data-size, medium by default', async () => {
    const { getByTestId, rerender } = render(ThemeSwitcher)
    const root = getByTestId('theme-switcher')
    expect(root.getAttribute('data-size')).toBe('medium')

    for (const size of ['small', 'large'] as const) {
      await rerender({ size })
      expect(root.getAttribute('data-size')).toBe(size)
    }
  })

  it('renders the Sizes example: one switcher per size, sharing one value', async () => {
    const { getAllByRole } = render(Sizes)
    const groups = getAllByRole('radiogroup')
    expect(groups.map((group) => group.getAttribute('data-size'))).toEqual([
      'small',
      'medium',
      'large'
    ])

    await userEvent.click(getAllByRole('radio', { name: 'Light' })[0]!)
    for (const radio of getAllByRole('radio', { name: 'Light' })) {
      expect(radio.getAttribute('aria-checked')).toBe('true')
    }
  })

  it('applies a custom ariaLabel to the radiogroup', () => {
    const { getByTestId } = render(ThemeSwitcher, {
      props: { ariaLabel: 'Color scheme' }
    })

    expect(getByTestId('theme-switcher').getAttribute('aria-label')).toBe('Color scheme')
  })

  it('shows the aria-hidden selection indicator once mounted (real layout measurement)', async () => {
    const { getByTestId } = render(ThemeSwitcher)

    const indicator = getByTestId('theme-switcher__indicator')
    expect(indicator.getAttribute('aria-hidden')).toBe('true')

    await waitFor(() => {
      expect(indicator.style.display).not.toBe('none')
    })
  })

  it('emits update:modelValue with the clicked mode', async () => {
    const { getByRole, emitted } = render(ThemeSwitcher)

    await userEvent.click(getByRole('radio', { name: 'Dark' }))

    const events = emitted()['update:modelValue']
    expect(events).toBeTruthy()
    expect(events).toHaveLength(1)
    expect(events[0]).toEqual(['dark'])
  })

  it('moves focus to the selected segment with Tab (roving tabindex)', async () => {
    const { getByRole } = render(ThemeSwitcher, {
      props: { modelValue: 'dark' }
    })

    await userEvent.tab()

    expect(document.activeElement).toBe(getByRole('radio', { name: 'Dark' }))
  })

  it('selects the next / previous mode with ArrowRight / ArrowLeft, wrapping at the edges and moving focus', async () => {
    const { getByRole, emitted } = render(ThemeSwitcher)

    const system = getByRole('radio', { name: 'System' })
    system.focus()

    await userEvent.keyboard('{ArrowRight}')
    expect(emitted()['update:modelValue']).toEqual([['dark']])
    expect(document.activeElement).toBe(getByRole('radio', { name: 'Dark' }))

    await userEvent.keyboard('{ArrowRight}')
    expect(emitted()['update:modelValue']).toEqual([['dark'], ['light']])
    expect(document.activeElement).toBe(getByRole('radio', { name: 'Light' }))

    await userEvent.keyboard('{ArrowRight}')
    expect(emitted()['update:modelValue']).toEqual([['dark'], ['light'], ['system']])
    expect(document.activeElement).toBe(system)

    await userEvent.keyboard('{ArrowLeft}')
    expect(emitted()['update:modelValue']).toEqual([['dark'], ['light'], ['system'], ['light']])
    expect(document.activeElement).toBe(getByRole('radio', { name: 'Light' }))
  })

  it('supports ArrowDown / ArrowUp and jumps to the edges with Home / End', async () => {
    const { getByRole, emitted } = render(ThemeSwitcher, {
      props: { modelValue: 'dark' }
    })

    const dark = getByRole('radio', { name: 'Dark' })
    dark.focus()

    await userEvent.keyboard('{ArrowDown}')
    expect(emitted()['update:modelValue']).toEqual([['light']])
    expect(document.activeElement).toBe(getByRole('radio', { name: 'Light' }))

    await userEvent.keyboard('{ArrowUp}')
    expect(emitted()['update:modelValue']).toEqual([['light'], ['dark']])
    expect(document.activeElement).toBe(dark)

    await userEvent.keyboard('{End}')
    expect(emitted()['update:modelValue']).toEqual([['light'], ['dark'], ['light']])
    expect(document.activeElement).toBe(getByRole('radio', { name: 'Light' }))

    await userEvent.keyboard('{Home}')
    expect(emitted()['update:modelValue']).toEqual([['light'], ['dark'], ['light'], ['system']])
    expect(document.activeElement).toBe(getByRole('radio', { name: 'System' }))
  })

  it('selects the focused segment with Enter and Space, without re-emitting the selected mode', async () => {
    const { getByRole, emitted } = render(ThemeSwitcher)

    const dark = getByRole('radio', { name: 'Dark' })
    dark.focus()

    await userEvent.keyboard('{Enter}')
    expect(emitted()['update:modelValue']).toEqual([['dark']])

    await userEvent.keyboard(' ')
    expect(emitted()['update:modelValue']).toEqual([['dark']])

    getByRole('radio', { name: 'Light' }).focus()
    await userEvent.keyboard(' ')
    expect(emitted()['update:modelValue']).toEqual([['dark'], ['light']])
  })

  it('does NOT emit update:modelValue when disabled — pointer or keyboard', async () => {
    const { getByRole, getByTestId, emitted } = render(ThemeSwitcher, {
      props: { disabled: true }
    })

    const root = getByTestId('theme-switcher')
    expect(root.hasAttribute('data-disabled')).toBe(true)
    expect(root.getAttribute('aria-disabled')).toBe('true')

    const dark = getByRole('radio', { name: 'Dark' }) as HTMLButtonElement
    expect(dark.disabled).toBe(true)
    expect(root.classList).toContain('data-[disabled]:bg-(--bg-disabled)')
    expect(getByTestId('theme-switcher__indicator').classList).toContain(
      'group-data-[disabled]:bg-(--bg-surface)'
    )
    expect(dark.classList).toContain('disabled:text-(--text-disabled)!')

    await fireEvent.click(dark)
    await fireEvent.keyDown(dark, { key: 'ArrowRight' })
    await fireEvent.keyDown(dark, { key: 'Enter' })

    expect(emitted()['update:modelValue']).toBeUndefined()
  })

  it('merges a consumer-supplied class onto the root', () => {
    const { getByTestId } = render(ThemeSwitcher, {
      attrs: { class: 'consumer-class' }
    })

    expect(getByTestId('theme-switcher').classList.contains('consumer-class')).toBe(true)
  })

  it('surfaces the mode label in a tooltip (Teleported to body) when a segment receives focus', async () => {
    const { getByRole } = render(ThemeSwitcher)

    getByRole('radio', { name: 'Dark' }).focus()

    await waitFor(() => {
      const panel = document.body.querySelector('[role="tooltip"]')
      expect(panel).toBeTruthy()
      expect(panel?.textContent?.trim()).toBe('Dark')
    })
  })

  it('has no a11y violations in the default render', async () => {
    const { container } = render(ThemeSwitcher)

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations when disabled', async () => {
    const { container } = render(ThemeSwitcher, { props: { disabled: true } })

    await expectNoA11yViolations(container)
  })

  it('renders the Default story fixture cleanly', async () => {
    const { container } = render(Default)

    await expectNoA11yViolations(container)
  })

  it('renders the Disabled story fixture cleanly', async () => {
    const { container, getByRole } = render(Disabled)
    expect(getByRole('radiogroup').hasAttribute('data-disabled')).toBe(true)

    await expectNoA11yViolations(container)
  })

  it('leaves an arrow with a modifier to the browser', async () => {
    const { getAllByRole, emitted } = render(ThemeSwitcher)
    const segment = getAllByRole('radio')[0]!
    segment.focus()
    for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
      const event = new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true,
        [modifier]: true
      })
      segment.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
    }
    expect(emitted('update:modelValue')).toBeUndefined()
  })
})

describeRadioGroupPattern(Default, { open: '[aria-haspopup="menu"]' })
