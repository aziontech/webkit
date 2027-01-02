import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import DangerExample from '../../../../examples/badge/danger.vue'
import Default from '../../../../examples/badge/default.vue'
import Info from '../../../../examples/badge/info.vue'
import Neutral from '../../../../examples/badge/neutral.vue'
import Secondary from '../../../../examples/badge/secondary.vue'
import Sizes from '../../../../examples/badge/sizes.vue'
import Success from '../../../../examples/badge/success.vue'
import Warning from '../../../../examples/badge/warning.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Badge from './badge.vue'

const SEVERITIES = ['neutral', 'info', 'success', 'warning', 'danger'] as const
const VARIANTS = ['primary', 'secondary'] as const
const SIZES = ['small', 'medium', 'large'] as const

describe('Badge', () => {
  it.each([
    ['Secondary', Secondary, 'secondary'],
    ['Neutral', Neutral, 'neutral'],
    ['Info', Info, 'info'],
    ['Success', Success, 'success'],
    ['Warning', Warning, 'warning'],
    ['Danger', DangerExample, 'danger']
  ])(
    'renders exactly the look its name says in the %s example, beside a word',
    (_, example, look) => {
      const badges = render(example).getAllByTestId('badge')
      expect(badges).toHaveLength(1)
      const badge = badges[0] as HTMLElement
      expect(badge.getAttribute('data-severity') ?? badge.getAttribute('data-variant')).toBe(look)
      const word = badge.parentElement?.textContent?.replace(badge.textContent ?? '', '').trim()
      expect(word).toBeTruthy()
    }
  )

  it('renders the whole scale in order in the Sizes example', () => {
    const badges = render(Sizes).getAllByTestId('badge')
    expect(badges.map((badge) => badge.getAttribute('data-size'))).toEqual([...SIZES])
  })

  it('renders the value fallback text inside the value sub-element when no slot is given', () => {
    const { getByTestId } = render(Badge, { props: { label: '99' } })

    const root = getByTestId('badge')
    const valueEl = getByTestId('badge__label')

    expect(valueEl).toBeInTheDocument()
    expect(valueEl).toMatchTextContent('99')
    expect(root).toContainElement(valueEl)
  })

  it('does not render the value sub-element when value is empty (the default)', () => {
    const { getByTestId, queryByTestId } = render(Badge, { props: {} })

    // root still renders
    expect(getByTestId('badge')).toBeInTheDocument()
    // value span is guarded by v-else-if="value"; empty default => absent
    expect(queryByTestId('badge__label')).toBeNull()
  })

  it('renders default slot content and suppresses the value fallback when both are provided', () => {
    const { getByTestId, queryByTestId } = render(Badge, {
      props: { label: 'fallback-ignored' },
      slots: { default: 'slotted' }
    })

    const root = getByTestId('badge')
    expect(root).toMatchTextContent('slotted')
    // slot present => v-if branch wins, value branch not rendered
    expect(queryByTestId('badge__label')).toBeNull()
    expect(root).not.toMatchTextContent('fallback-ignored')
  })

  it('honors a consumer-supplied data-testid on the root and derives the value sub-testid from it', () => {
    const { getByTestId } = render(Badge, {
      props: { label: '7' },
      attrs: { 'data-testid': 'my-badge' }
    })

    expect(getByTestId('my-badge')).toBeInTheDocument()
    expect(getByTestId('my-badge__label')).toMatchTextContent('7')
  })

  it('reflects severity and size on data-* attributes of the root', () => {
    const { getByTestId } = render(Badge, {
      props: { label: '1', severity: 'success', size: 'large' }
    })

    const root = getByTestId('badge')
    expect(root).toHaveAttribute('data-severity', 'success')
    expect(root).toHaveAttribute('data-size', 'large')
  })

  it('applies default variant=primary and size=medium when unset, with no severity', () => {
    const { getByTestId } = render(Badge, { props: { label: '1' } })

    const root = getByTestId('badge')
    expect(root).toHaveAttribute('data-variant', 'primary')
    expect(root).not.toHaveAttribute('data-severity')
    expect(root).toHaveAttribute('data-size', 'medium')
  })

  it.each(VARIANTS)('renders data-variant=%s for each brand look', (variant) => {
    const { getByTestId } = render(Badge, { props: { label: '1', variant } })
    expect(getByTestId('badge')).toHaveAttribute('data-variant', variant)
  })

  it('lets severity win over variant when both are set', () => {
    const { getByTestId } = render(Badge, {
      props: { label: '1', variant: 'secondary', severity: 'danger' }
    })

    const root = getByTestId('badge')
    expect(root).toHaveAttribute('data-severity', 'danger')
    expect(root).not.toHaveAttribute('data-variant')
  })

  it('falls back to the variant on an invalid severity', () => {
    const { getByTestId } = render(Badge, {
      // @ts-expect-error exercising the runtime guard on an out-of-range severity
      props: { label: '1', severity: 'primary' }
    })

    const root = getByTestId('badge')
    expect(root).not.toHaveAttribute('data-severity')
    expect(root).toHaveAttribute('data-variant', 'primary')
  })

  it.each(SEVERITIES)('renders data-severity=%s for each valid severity', (severity) => {
    const { getByTestId } = render(Badge, { props: { label: '1', severity } })
    expect(getByTestId('badge')).toHaveAttribute('data-severity', severity)
  })

  it.each(SIZES)('renders data-size=%s for each valid size', (size) => {
    const { getByTestId } = render(Badge, { props: { label: '1', size } })
    expect(getByTestId('badge')).toHaveAttribute('data-size', size)
  })

  it('sizes the large badge on the rem scale, so it grows with the text', () => {
    const { getByTestId } = render(Badge, { props: { label: '1', size: 'large' } })
    expect(getByTestId('badge').classList.contains('data-[size=large]:h-7.5')).toBe(true)
  })

  it('has no accessibility violations for the default value render', async () => {
    const { container } = render(Badge, { props: { label: '99' } })
    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations for a slotted badge', async () => {
    const { container } = render(Badge, {
      props: { severity: 'danger' },
      slots: { default: '3' }
    })
    await expectNoA11yViolations(container)
  })

  it('renders the composed Default story fixture', () => {
    const { getByTestId } = render(Default)
    const root = getByTestId('badge')
    expect(root).toMatchTextContent('99')
    expect(root).toHaveAttribute('data-variant', 'primary')
    expect(root).toHaveAttribute('data-size', 'medium')
  })
})
