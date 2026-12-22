import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import Combinations from '../../../../examples/kbd/combinations.vue'
import Default from '../../../../examples/kbd/default.vue'
import Keys from '../../../../examples/kbd/keys.vue'
import NavigationHint from '../../../../examples/kbd/navigation-hint.vue'
import Separate from '../../../../examples/kbd/separate.vue'
import Sizes from '../../../../examples/kbd/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import Button from '../../action/button/button.vue'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import Kbd from './kbd.vue'

// Starter suite emitted by the scaffold — a FLOOR, not the ceiling. Expand per
// contributing/rules/testing.md: mount its example from examples/kbd once it
// exists, and add assertions for every OS-aware modifier glyph combination.
describe('Kbd', () => {
  it('renders and exposes the fallback data-testid', () => {
    const { getByTestId } = render(Kbd, { slots: { default: () => 'K' } })
    expect(getByTestId('kbd')).toBeTruthy()
  })

  it('lets a consumer override data-testid', () => {
    const { getByTestId } = render(Kbd, {
      attrs: { 'data-testid': 'custom-testid' },
      slots: { default: () => 'K' }
    })
    expect(getByTestId('custom-testid')).toBeTruthy()
  })

  it('defaults data-size to medium', () => {
    const { getByTestId } = render(Kbd, { slots: { default: () => 'K' } })
    expect(getByTestId('kbd')).toHaveAttribute('data-size', 'medium')
  })

  it('maps size=small to the data-size attribute', () => {
    const { getByTestId } = render(Kbd, {
      props: { size: 'small' },
      slots: { default: () => 'K' }
    })
    expect(getByTestId('kbd')).toHaveAttribute('data-size', 'small')
  })

  it('hides inside a button on a coarse pointer and greys with a disabled button', () => {
    const { getByTestId } = render(Kbd, { slots: { default: () => 'K' } })
    const classes = getByTestId('kbd').classList
    expect(classes.contains('pointer-coarse:in-[button]:hidden')).toBe(true)
    expect(
      classes.contains('in-[button:is(:disabled,[aria-disabled=true])]:text-(--text-disabled)')
    ).toBe(true)
  })

  it.each([
    ['disabled', { disabled: true }],
    ['disabled with a reason', { disabled: true, disabledReason: 'Nothing to save' }],
    ['loading', { loading: true }]
  ])('matches the greyed state of a %s Button', (_, props) => {
    const { getByTestId } = render(Button, { props, slots: { default: () => h(Kbd, () => 'S') } })
    expect(getByTestId('kbd').closest('button:is(:disabled,[aria-disabled=true])')).not.toBeNull()
  })

  it('renders the shift modifier glyph before the key', () => {
    const { getByTestId } = render(Kbd, {
      props: { shift: true },
      slots: { default: () => 'K' }
    })

    const root = getByTestId('kbd')
    expect(root).toMatchTextContent('⇧')
    expect(root).toMatchTextContent('K')
  })

  it('has no axe violations on the default render', async () => {
    const { container } = render(Kbd, { slots: { default: () => 'K' } })
    await expectNoA11yViolations(container)
  })

  describe('key names from the locale catalog', () => {
    afterEach(() => vi.unstubAllGlobals())

    const inProvider = (props: Record<string, unknown>, providerProps: Record<string, unknown>) =>
      defineComponent({
        setup: () => () =>
          h(
            ConfigProvider,
            { catalogs: LOCALES, ...providerProps },
            { default: () => h(Kbd, props) }
          )
      })

    it('prints a named key from the active catalog', () => {
      const { getByTestId, unmount } = render(inProvider({ keyName: 'space' }, { locale: 'pt-BR' }))
      expect(getByTestId('kbd')).toMatchTextContent('Espaço')
      unmount()
      const english = render(inProvider({ keyName: 'escape' }, { locale: 'en' }))
      expect(english.getByTestId('kbd')).toMatchTextContent('Esc')
    })

    it('renames a modifier through the provider messages (Strg)', () => {
      vi.stubGlobal('navigator', { platform: 'Win32', userAgent: 'Windows' })
      const { getByTestId } = render(
        inProvider(
          { meta: true, keyName: 'delete' },
          {
            locale: 'de',
            messages: { kbd: { ctrl: 'Strg', delete: 'Entf' } }
          }
        )
      )
      expect(getByTestId('kbd')).toMatchTextContent('StrgEntf')
    })

    it('keeps the ⌘ symbol on macOS whatever the locale', async () => {
      vi.stubGlobal('navigator', { platform: 'MacIntel', userAgent: 'Macintosh' })
      const { getByTestId } = render(inProvider({ meta: true }, { locale: 'pt-BR' }))
      await nextTick()
      expect(getByTestId('kbd')).toMatchTextContent('⌘')
    })

    it('prints the macOS glyphs for meta, ctrl and alt once mounted', async () => {
      vi.stubGlobal('navigator', { platform: 'MacIntel', userAgent: 'Macintosh' })
      const { getByTestId } = render(Kbd, { props: { meta: true, ctrl: true, alt: true } })
      await nextTick()
      expect(getByTestId('kbd')).toMatchTextContent('⌘⌃⌥')
    })

    it('prints Ctrl and Alt for meta, ctrl and alt on other platforms', async () => {
      vi.stubGlobal('navigator', { platform: 'Win32', userAgent: 'Windows' })
      const { getByTestId } = render(Kbd, { props: { meta: true, ctrl: true, alt: true } })
      await nextTick()
      expect(getByTestId('kbd')).toMatchTextContent('CtrlCtrlAlt')
    })
  })

  describe('keys and variant', () => {
    afterEach(() => vi.unstubAllGlobals())

    it('prints the arrow keys and the Return glyph from the catalog', () => {
      const { getByTestId } = render(Kbd, { props: { keys: ['arrow-up', 'arrow-down', 'return'] } })
      expect(getByTestId('kbd')).toMatchTextContent('↑↓↵')
    })

    it('matches a named key in camelCase, kebab-case or the DOM spelling', () => {
      const { getByTestId } = render(Kbd, {
        props: { keyName: 'arrowLeft', keys: ['arrowUp', 'ArrowDown', 'arrow-right'] }
      })
      expect(getByTestId('kbd')).toMatchTextContent('←↑↓→')
    })

    it('resolves modifiers, named keys and single characters in a keys list', async () => {
      vi.stubGlobal('navigator', { platform: 'MacIntel', userAgent: 'Macintosh' })
      const { getByTestId } = render(Kbd, { props: { keys: ['meta', 'shift', 'p', 'Enter'] } })
      await nextTick()
      expect(getByTestId('kbd')).toMatchTextContent('⌘⇧PEnter')
    })

    it('draws one keycap by default and one nested keycap per key with variant=separate', () => {
      const combined = render(Kbd, { props: { keys: ['ctrl', 'k'] } })
      expect(combined.getByTestId('kbd')).toHaveAttribute('data-variant', 'combined')
      expect(combined.queryAllByTestId('kbd__key')).toHaveLength(0)
      combined.unmount()

      const { getByTestId, getAllByTestId } = render(Kbd, {
        props: { keys: ['ctrl', 'k'], variant: 'separate', size: 'small' },
        slots: { default: () => '/' }
      })
      expect(getByTestId('kbd')).toHaveAttribute('data-variant', 'separate')
      const caps = getAllByTestId('kbd__key')
      expect(caps).toHaveLength(3)
      expect(caps.every((cap) => cap.tagName === 'KBD')).toBe(true)
      expect(caps.map((cap) => cap.textContent)).toEqual([expect.any(String), 'K', '/'])
      expect(caps[0]).toHaveAttribute('data-size', 'small')
    })

    it('has no axe violations with separate keycaps', async () => {
      const { container } = render(Kbd, {
        props: { keys: ['arrow-left', 'arrow-right'], variant: 'separate' }
      })
      await expectNoA11yViolations(container)
    })
  })

  describe('documented examples', () => {
    it.each([
      ['Default', Default, 'combined'],
      ['Keys', Keys, 'combined'],
      ['Separate', Separate, 'separate']
    ])('draws the %s example as one %s keycap root', (_, example, variant) => {
      const roots = render(example).getAllByTestId('kbd')
      expect(roots).toHaveLength(1)
      expect(roots[0]).toHaveAttribute('data-variant', variant)
    })

    it('draws one nested keycap per key in the Separate example', () => {
      expect(render(Separate).getAllByTestId('kbd__key')).toHaveLength(3)
    })

    it('renders the whole scale in the Sizes example', () => {
      const roots = render(Sizes).getAllByTestId('kbd')
      expect(roots.map((root) => root.getAttribute('data-size'))).toEqual(['small', 'medium'])
    })

    it('renders four distinct shortcuts in the Combinations example', () => {
      const roots = render(Combinations).getAllByTestId('kbd')
      expect(roots).toHaveLength(4)
      expect(new Set(roots.map((root) => root.textContent)).size).toBe(4)
    })

    it('draws the navigation keys small beside their words in the NavigationHint example', async () => {
      const view = render(NavigationHint)
      const roots = view.getAllByTestId('kbd')
      expect(roots.map((root) => root.getAttribute('data-size'))).toEqual(Array(4).fill('small'))
      expect(roots[0]).toHaveAttribute('data-variant', 'separate')
      expect(view.getByText('to navigate')).toBeTruthy()
      expect(view.getByText('to switch tabs')).toBeTruthy()
      await expectNoA11yViolations(view.container)
    })
  })
})
