import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'

import Danger from '../../../../examples/meter/danger.vue'
import Default from '../../../../examples/meter/default.vue'
import InTable from '../../../../examples/meter/in-table.vue'
import OverLimit from '../../../../examples/meter/over-limit.vue'
import Sizes from '../../../../examples/meter/sizes.vue'
import Warning from '../../../../examples/meter/warning.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Meter from './meter.vue'

describe('Meter', () => {
  it('renders the meter role with the range and the default testid', () => {
    const { getByRole, getByTestId } = render(Meter, { props: { value: 40, max: 200 } })

    const meter = getByRole('meter')
    expect(getByTestId('meter__track')).toBe(meter)
    expect(meter.getAttribute('aria-valuemin')).toBe('0')
    expect(meter.getAttribute('aria-valuemax')).toBe('200')
    expect(meter.getAttribute('aria-valuenow')).toBe('40')
    expect(meter.getAttribute('aria-valuetext')).toBe('40 of 200')
    expect(meter.hasAttribute('tabindex')).toBe(false)
  })

  it('mirrors size on the root and the track as data-size', () => {
    const { getByRole, getByTestId } = render(Meter, { props: { value: 1, max: 2, size: 'large' } })

    expect(getByTestId('meter').getAttribute('data-size')).toBe('large')
    expect(getByRole('meter').getAttribute('data-size')).toBe('large')
  })

  it('is named by its visible label and reads the value once', () => {
    const { getByRole, getByTestId } = render(Meter, {
      props: { label: 'Storage used', value: 7, max: 10 }
    })

    expect(getByRole('meter', { name: 'Storage used' })).toBeTruthy()
    expect(getByTestId('meter__value').getAttribute('aria-hidden')).toBe('true')
    expect(getByTestId('meter__value').textContent).toBe('7 of 10')
  })

  it('keeps the value in one isolated run, so a unit stays with its number in right-to-left', () => {
    const { getByTestId } = render({
      render: () =>
        h('div', { dir: 'rtl' }, [
          h(Meter, {
            label: 'Storage used',
            value: 7,
            max: 10,
            formatValue: (value: number) => `${value} GB`
          })
        ])
    })

    const run = getByTestId('meter__value').querySelector('bdi')
    expect(run?.textContent).toBe('7 GB of 10 GB')
    const text = run!.firstChild!
    const leftOf = (index: number) => {
      const range = document.createRange()
      range.setStart(text, index)
      range.setEnd(text, index + 1)
      return range.getBoundingClientRect().left
    }
    expect(leftOf(0)).toBeLessThan(leftOf(2))
    expect(leftOf(2)).toBeLessThan(leftOf(8))
  })

  it('takes aria-label when there is no visible label, and falls back to the locale name', () => {
    const named = render(Meter, { attrs: { 'aria-label': 'Storage of site-assets' } })
    expect(named.getByRole('meter', { name: 'Storage of site-assets' })).toBeTruthy()
    named.unmount()

    const bare = render(Meter)
    expect(bare.getByRole('meter', { name: 'Meter' })).toBeTruthy()
  })

  it('colours the fill by the band the value falls in and says the band name', () => {
    const { getByRole, getByTestId } = render(Meter, {
      props: {
        value: 92,
        thresholds: [
          { value: 75, severity: 'warning', label: 'Near the limit' },
          { value: 90, severity: 'danger', label: 'At the limit' }
        ]
      }
    })

    expect(getByTestId('meter').getAttribute('data-severity')).toBe('danger')
    expect(getByRole('meter').getAttribute('aria-valuetext')).toBe('92 of 100, At the limit')
    expect(getByTestId('meter__fill').style.backgroundColor).toBe('var(--chart-status-danger)')
  })

  it('fills the track past the limit and keeps the real value in the text', () => {
    const { getByRole, getByTestId } = render(Meter, { props: { value: 12, max: 10 } })

    expect(getByRole('meter').getAttribute('aria-valuenow')).toBe('10')
    expect(getByRole('meter').getAttribute('aria-valuetext')).toBe('12 of 10')
    expect(getByTestId('meter__fill').style.width).toBe('100%')
    expect(getByTestId('meter').hasAttribute('data-over')).toBe(true)
  })

  it('writes the value past the limit in the danger text colour, not the mark colour', () => {
    const { getByTestId } = render(Meter, { props: { label: 'AI tokens', value: 112 } })
    const value = getByTestId('meter__value')
    expect(value.hasAttribute('data-over')).toBe(true)
    expect(value.classList.contains('data-[over]:text-(--text-danger)')).toBe(true)
    expect(value.className).not.toContain('--danger-mark')
  })

  it('measures the fill from min, not from zero', () => {
    const { getByTestId } = render(Meter, { props: { value: 60, min: 50, max: 100 } })

    expect(getByTestId('meter__fill').style.width).toBe('20%')
  })

  it('describes the meter with its description', () => {
    const { getByRole, getByText } = render(Meter, {
      props: { label: 'Storage', description: 'The limit is 10 GB.' }
    })

    const id = getByRole('meter').getAttribute('aria-describedby')
    expect(id).toBeTruthy()
    expect(getByText('The limit is 10 GB.').id).toBe(id)
  })

  it('has no axe violations in its examples', async () => {
    for (const example of [Default, Warning, Danger, OverLimit, InTable]) {
      const { container, unmount } = render(example)
      await expectNoA11yViolations(container)
      unmount()
    }
  })

  it('renders the Default example with no band severity', () => {
    expect(render(Default).getByTestId('meter').hasAttribute('data-severity')).toBe(false)
  })

  it.each([
    ['Warning', Warning, 'warning'],
    ['Danger', Danger, 'danger']
  ] as const)('renders the %s example in its severity', (_name, example, severity) => {
    const view = render(example)
    expect(view.getByTestId('meter').getAttribute('data-severity')).toBe(severity)
    expect(view.getByTestId('meter').hasAttribute('data-over')).toBe(false)
  })

  it('renders the OverLimit example past its limit with the real value', () => {
    const view = render(OverLimit)
    expect(view.getByTestId('meter').hasAttribute('data-over')).toBe(true)
    expect(view.getByRole('meter').getAttribute('aria-valuetext')).toBe(
      '112% of 100%, At the limit'
    )
  })

  it('renders the Sizes example as the whole scale, small to large', () => {
    const sizes = render(Sizes)
      .getAllByTestId('meter')
      .map((root) => root.getAttribute('data-size'))
    expect(sizes).toEqual(['small', 'medium', 'large'])
  })
})
