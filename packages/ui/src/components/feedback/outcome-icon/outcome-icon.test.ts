import '../../../test/reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { commands } from 'vitest/browser'
import { defineComponent, h, nextTick } from 'vue'

import Animated from '../../../../examples/outcome-icon/animated.vue'
import Danger from '../../../../examples/outcome-icon/danger.vue'
import Default from '../../../../examples/outcome-icon/default.vue'
import Neutral from '../../../../examples/outcome-icon/neutral.vue'
import Sizes from '../../../../examples/outcome-icon/sizes.vue'
import Warning from '../../../../examples/outcome-icon/warning.vue'
import WithLabel from '../../../../examples/outcome-icon/with-label.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import OutcomeIcon from './outcome-icon.vue'

describe('OutcomeIcon', () => {
  const SEVERITY_EXAMPLES = [
    ['Default', Default, 'success', 'Succeeded'],
    ['Danger', Danger, 'danger', 'Failed'],
    ['Warning', Warning, 'warning', 'Needs attention'],
    ['Neutral', Neutral, 'neutral', 'Not set']
  ] as const

  it.each(SEVERITY_EXAMPLES)(
    'renders exactly the severity its name says in the %s example, named from the catalog',
    (_, example, severity, name) => {
      const marks = render(example).getAllByTestId('outcome-icon')
      expect(marks).toHaveLength(1)
      expect(marks[0]?.getAttribute('data-severity')).toBe(severity)
      expect(marks[0]?.getAttribute('data-size')).toBe('medium')
      expect(marks[0]?.getAttribute('aria-label')).toBe(name)
    }
  )

  it('draws a distinct glyph per severity', () => {
    const glyphs = SEVERITY_EXAMPLES.map(([, example]) => {
      const view = render(example)
      const d = view.getByTestId('outcome-icon__glyph').getAttribute('d')
      view.unmount()
      return d
    })
    expect(new Set(glyphs).size).toBe(4)
  })

  it('renders the whole size scale in the Sizes example', () => {
    const marks = render(Sizes).getAllByTestId('outcome-icon')
    expect(marks.map((mark) => mark.getAttribute('data-size'))).toEqual([
      'small',
      'medium',
      'large'
    ])
  })

  it('prefers ariaLabel and maps size to data-size', () => {
    const view = render(OutcomeIcon, {
      props: { severity: 'danger', size: 'large', ariaLabel: 'Deploy failed' }
    })
    const mark = view.getByRole('img', { name: 'Deploy failed' })
    expect(mark.getAttribute('data-size')).toBe('large')
  })

  it('is settled at once when not animated', () => {
    const view = render(OutcomeIcon)
    expect(view.getByRole('img').getAttribute('data-state')).toBe('settled')
  })

  it('replays when animated and the severity changes', async () => {
    const view = render(OutcomeIcon, { props: { animated: true, severity: 'neutral' } })
    const mark = view.getByRole('img')
    await waitFor(() => expect(mark.getAttribute('data-state')).toBe('settled'))
    await view.rerender({ animated: true, severity: 'success' })
    await nextTick()
    expect(mark.getAttribute('data-state')).toBe('pending')
    await waitFor(() => expect(mark.getAttribute('data-state')).toBe('settled'))
    expect(view.getByRole('img', { name: 'Succeeded' })).toBeTruthy()
  })

  it('draws the glyph again on a severity change, and holds still under reduced motion', async () => {
    const offsets = async (glyph: Element) => {
      const seen: number[] = []
      const end = performance.now() + 900
      while (performance.now() < end) {
        seen.push(parseFloat(getComputedStyle(glyph).strokeDashoffset))
        await new Promise(requestAnimationFrame)
      }
      return seen
    }
    await commands.emulateMedia({ reducedMotion: 'no-preference' })
    const view = render(OutcomeIcon, { props: { animated: true, severity: 'neutral' } })
    const glyph = view.getByTestId('outcome-icon__glyph')
    await offsets(glyph)
    await view.rerender({ animated: true, severity: 'success' })
    const drawn = await offsets(glyph)
    expect(drawn[0]).toBe(1)
    expect(drawn.some((offset) => offset > 0.02 && offset < 0.98)).toBe(true)
    expect(drawn.at(-1)).toBe(0)

    await commands.emulateMedia({ reducedMotion: 'reduce' })
    expect(getComputedStyle(glyph).transitionProperty).toBe('none')
    await commands.emulateMedia({ reducedMotion: null })
  })

  it('reads the active locale', () => {
    const Host = defineComponent({
      render: () =>
        h(
          ConfigProvider,
          { locale: 'pt-BR', catalogs: LOCALES },
          { default: () => h(OutcomeIcon, { severity: 'danger' }) }
        )
    })
    const view = render(Host)
    expect(view.getByRole('img', { name: 'Falhou' })).toBeTruthy()
  })

  it('renders under rtl without change', () => {
    const view = render(OutcomeIcon, { attrs: { dir: 'rtl' } })
    expect(view.getByRole('img').getAttribute('dir')).toBe('rtl')
  })

  it('has no axe violations', async () => {
    for (const example of [Default, Danger, Warning, Neutral, Sizes, Animated, WithLabel]) {
      const view = render(example)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })
})
