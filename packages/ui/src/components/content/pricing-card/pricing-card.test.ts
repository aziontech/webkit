import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'

import ActionsMiddle from '../../../../examples/pricing-card/actions-middle.vue'
import Aligned from '../../../../examples/pricing-card/aligned.vue'
import Animated from '../../../../examples/pricing-card/animated.vue'
import Default from '../../../../examples/pricing-card/default.vue'
import Ghost from '../../../../examples/pricing-card/ghost.vue'
import Slots from '../../../../examples/pricing-card/slots.vue'
import WithTag from '../../../../examples/pricing-card/with-tag.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import PricingCard from './pricing-card.vue'

const ACTIONS_POSITIONS = ['bottom', 'middle'] as const
const CARD_STYLES = ['contained', 'ghost'] as const

const ROOT = 'pricing-card'

describe('PricingCard', () => {
  it('renders the article root with the fallback data-testid', () => {
    const { getByTestId } = render(PricingCard, { props: {} })

    const root = getByTestId(ROOT)
    expect(root).toBeInTheDocument()
    expect(root.tagName).toBe('ARTICLE')
  })

  it('renders title inside the title sub-element', () => {
    const { getByTestId } = render(PricingCard, { props: { title: 'Enterprise' } })

    const title = getByTestId(`${ROOT}__title`)
    expect(title).toMatchTextContent('Enterprise')
    expect(getByTestId(`${ROOT}__header`)).toContainElement(title)
  })

  it('hides the plan label when the price already names the plan, keeping the heading', () => {
    const free = render(PricingCard, {
      props: { title: 'Free', value: ' free ', showPrefix: false, showSuffix: false }
    })
    const hidden = free.getByTestId(`${ROOT}__title`)
    expect(hidden).toHaveAttribute('data-in-price')
    expect(hidden.classList.contains('data-[in-price]:sr-only')).toBe(true)
    expect(free.getByRole('heading', { level: 3, name: 'Free' })).toBe(hidden)
    free.unmount()

    const pro = render(PricingCard, { props: { title: 'Pro', value: '20' } })
    expect(pro.getByTestId(`${ROOT}__title`).hasAttribute('data-in-price')).toBe(false)
  })

  it('has no built-in plan name: the heading is empty until title is set', () => {
    const { getByTestId } = render(PricingCard, { props: {} })
    expect(getByTestId(`${ROOT}__title`).textContent?.trim()).toBe('')
  })

  it("has no description band at all — the caveat is the card's only prose region", () => {
    // The Figma component carries ONE prose region, below the amount. A second band
    // above it duplicated the job, so it is gone: passing the old prop renders nothing
    // and adds no element, in either composition.
    const { queryByTestId } = render(PricingCard, {
      props: { equalHeight: true, actionsPosition: 'middle' },
      attrs: { description: 'Best for growing teams.' }
    })
    expect(queryByTestId(`${ROOT}__description`)).toBeNull()
    expect(queryByTestId(`${ROOT}__pricing-details`)).not.toBeNull()
  })

  it('hides the tag by default (showTag false)', () => {
    const { queryByTestId } = render(PricingCard, { props: {} })
    expect(queryByTestId(`${ROOT}__tag`)).toBeNull()
  })

  it('shows the tag with tagLabel when showTag is true', () => {
    const { getByTestId } = render(PricingCard, {
      props: { showTag: true, tagLabel: 'Best value' }
    })
    expect(getByTestId(`${ROOT}__tag`)).toMatchTextContent('Best value')
  })

  it('shows pricing-details when showPricingDetails is true and text is non-empty', () => {
    const { getByTestId } = render(PricingCard, {
      props: { showPricingDetails: true, pricingDetails: 'Billed annually.' }
    })
    expect(getByTestId(`${ROOT}__pricing-details`)).toMatchTextContent('Billed annually.')
  })

  it('hides pricing-details when the text is empty even if showPricingDetails is true', () => {
    const { queryByTestId } = render(PricingCard, {
      props: { showPricingDetails: true, pricingDetails: '' }
    })
    expect(queryByTestId(`${ROOT}__pricing-details`)).toBeNull()
  })

  it('hides pricing-details when showPricingDetails is false even if text is present', () => {
    const { queryByTestId } = render(PricingCard, {
      props: { showPricingDetails: false, pricingDetails: 'Billed annually.' }
    })
    expect(queryByTestId(`${ROOT}__pricing-details`)).toBeNull()
  })

  it('passes value/prefix/suffix through to the composed CurrencyAmount sub-testids', () => {
    const { getByTestId } = render(PricingCard, {
      props: { value: '49', prefix: '€', suffix: 'per year' }
    })

    const currency = getByTestId(`${ROOT}__currency`)
    expect(getByTestId(`${ROOT}`)).toContainElement(currency)
    expect(getByTestId(`${ROOT}__currency__value`)).toMatchTextContent('49')
    expect(getByTestId(`${ROOT}__currency__prefix`)).toMatchTextContent('€')
    expect(getByTestId(`${ROOT}__currency__suffix`)).toMatchTextContent('per year')
  })

  it('renders the default action button with actionLabel when the actions slot is empty', () => {
    const { getByTestId } = render(PricingCard, { props: { actionLabel: 'Choose plan' } })

    const actions = getByTestId(`${ROOT}__actions`)
    const action = getByTestId(`${ROOT}__action`)
    expect(actions).toContainElement(action)
    expect(action).toMatchTextContent('Choose plan')
  })

  it('suppresses the default action button when actionLabel is empty', () => {
    const { getByTestId, queryByTestId } = render(PricingCard, { props: { actionLabel: '' } })

    // actions container still renders (it holds the slot), but the default button is guarded by v-if="actionLabel"
    expect(getByTestId(`${ROOT}__actions`)).toBeInTheDocument()
    expect(queryByTestId(`${ROOT}__action`)).toBeNull()
  })

  it('renders default slot content inside the slot region', () => {
    const { getByTestId } = render(PricingCard, {
      props: {},
      slots: { default: '<p data-testid="plan-feature-list">Feature copy</p>' }
    })

    const slot = getByTestId(`${ROOT}__slot`)
    expect(slot).toMatchTextContent('Feature copy')
    expect(slot).toContainElement(getByTestId('plan-feature-list'))
  })

  it('overrides the default action button when the actions slot is filled', () => {
    const { getByTestId, queryByTestId } = render(PricingCard, {
      props: { actionLabel: 'Should be replaced' },
      slots: { actions: '<button data-testid="custom-cta">Get started</button>' }
    })

    const actions = getByTestId(`${ROOT}__actions`)
    expect(actions).toContainElement(getByTestId('custom-cta'))
    // named-slot content replaces the fallback default button entirely
    expect(queryByTestId(`${ROOT}__action`)).toBeNull()
    expect(actions).not.toMatchTextContent('Should be replaced')
  })

  it('renders currency, pricing, actions and slot regions for both slot positions', () => {
    for (const actionsPosition of ACTIONS_POSITIONS) {
      const { getByTestId, unmount } = render(PricingCard, {
        props: { actionsPosition, pricingDetails: 'x', showPricingDetails: true }
      })

      expect(getByTestId(ROOT)).toBeInTheDocument()
      expect(getByTestId(`${ROOT}__currency`)).toBeInTheDocument()
      expect(getByTestId(`${ROOT}__pricing`)).toBeInTheDocument()
      expect(getByTestId(`${ROOT}__pricing-details`)).toBeInTheDocument()
      expect(getByTestId(`${ROOT}__actions`)).toBeInTheDocument()
      unmount()
    }
  })

  it('honors a consumer-supplied data-testid on the root and derives every sub-testid from it', () => {
    const { getByTestId } = render(PricingCard, {
      props: { title: 'Pro', showTag: true, tagLabel: 'Popular', pricingDetails: 'details' },
      attrs: { 'data-testid': 'my-card' }
    })

    expect(getByTestId('my-card')).toBeInTheDocument()
    expect(getByTestId('my-card__title')).toMatchTextContent('Pro')
    expect(getByTestId('my-card__tag')).toMatchTextContent('Popular')
    expect(getByTestId('my-card__currency')).toBeInTheDocument()
    expect(getByTestId('my-card__pricing-details')).toMatchTextContent('details')
    expect(getByTestId('my-card__action')).toBeInTheDocument()
  })

  it.each(ACTIONS_POSITIONS)(
    'renders actionsPosition=%s without dropping the root',
    (actionsPosition) => {
      const { getByTestId } = render(PricingCard, { props: { actionsPosition } })
      expect(getByTestId(ROOT)).toBeInTheDocument()
    }
  )

  it.each(CARD_STYLES)('renders variant=%s without dropping the root', (cardStyle) => {
    const { getByTestId } = render(PricingCard, { props: { variant: cardStyle } })
    expect(getByTestId(ROOT)).toBeInTheDocument()
  })

  it('has no accessibility violations for the default (bottom, contained) render', async () => {
    const { container } = render(PricingCard, {
      props: {
        title: 'Pro',
        pricingDetails: 'Billed annually.'
      }
    })
    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations for the middle slot position with a filled slot', async () => {
    const { container } = render(PricingCard, {
      props: {
        title: 'Pro',
        actionsPosition: 'middle',
        showTag: true
      },
      slots: { default: '<ul><li>Feature one</li><li>Feature two</li></ul>' }
    })
    await expectNoA11yViolations(container)
  })

  it('does not render the caveat band when equalHeight is off and the copy is empty', () => {
    const { queryByTestId } = render(PricingCard, { props: {} })
    // pricingDetails '' -> no band, so a lone card is sized by what it actually says.
    expect(queryByTestId(`${ROOT}__pricing-details`)).toBeNull()
  })

  it('renders the caveat band under equalHeight even with no copy to put in it', () => {
    // This is the whole mechanism: a tier with no caveat still has to occupy the lines
    // its siblings do, or the row does not line up. Without the empty band there is
    // nothing for the reservation to apply to.
    const { getByTestId } = render(PricingCard, { props: { equalHeight: true } })

    expect(getByTestId(`${ROOT}__pricing-details`).textContent?.trim()).toBe('')
    expect(getByTestId(ROOT).getAttribute('data-equal-height')).toBe('true')
  })

  it('leaves data-equal-height off by default, so the reservation is opt-in', () => {
    const { getByTestId } = render(PricingCard, { props: {} })
    expect(getByTestId(ROOT).getAttribute('data-equal-height')).toBeNull()
  })

  it('keeps the pricing-details band empty when showPricingDetails is off', () => {
    // The band is reserved (equalHeight) but the copy is suppressed — the row still lines
    // up and the caveat is genuinely not stated.
    const { getByTestId } = render(PricingCard, {
      props: { equalHeight: true, pricingDetails: 'Billed annually.', showPricingDetails: false }
    })
    expect(getByTestId(`${ROOT}__pricing-details`).textContent?.trim()).toBe('')
  })

  it('renders the composed Default story fixture (bottom slot, contained surface)', () => {
    const { getByTestId } = render(Default)

    const root = getByTestId(ROOT)
    expect(root).toBeInTheDocument()
    expect(getByTestId(`${ROOT}__title`)).toMatchTextContent('Pro')
    expect(getByTestId(`${ROOT}__currency__value`)).toMatchTextContent('20')
    expect(getByTestId(`${ROOT}__action`)).toMatchTextContent('Start with Pro')
  })

  it('leaves no empty band under the action when the default slot is empty', () => {
    const { queryByTestId } = render(PricingCard, { props: { actionsPosition: 'bottom' } })

    expect(queryByTestId(`${ROOT}__slot`)).toBeNull()
  })

  it('reserves the middle slot band only in an equal-height row', () => {
    const lone = render(PricingCard, { props: { actionsPosition: 'middle' } })
    expect(lone.getByTestId(`${ROOT}__slot`).classList.contains('min-h-40')).toBe(false)
    lone.unmount()
  })

  it.each([
    [false, 'bottom', 'outline'],
    [false, 'middle', 'secondary'],
    [true, 'bottom', 'primary'],
    [true, 'middle', 'primary']
  ] as const)(
    'with showTag %s at %s, the default action is %s',
    (showTag, actionsPosition, variant) => {
      const { getByTestId } = render(PricingCard, { props: { showTag, actionsPosition } })

      expect(getByTestId(`${ROOT}__action`).getAttribute('data-variant')).toBe(variant)
    }
  )

  it('leaves data-animated off by default', () => {
    const { getByTestId } = render(PricingCard, { props: {} })
    expect(getByTestId(ROOT).getAttribute('data-animated')).toBeNull()
  })

  it('swaps to the new price when animated and the price changes', async () => {
    const { getByTestId, rerender } = render(PricingCard, {
      props: { animated: true, value: '20', suffix: '/ month' }
    })
    expect(getByTestId(ROOT).getAttribute('data-animated')).toBe('true')
    expect(getByTestId(`${ROOT}__currency__value`)).toMatchTextContent('20')

    await rerender({ animated: true, value: '200', suffix: '/ year' })

    await waitFor(() => {
      expect(getByTestId(`${ROOT}__currency__value`)).toMatchTextContent('200')
      expect(getByTestId(`${ROOT}__currency__suffix`)).toMatchTextContent('/ year')
    })
  })

  it('has no accessibility violations when animated', async () => {
    const { container } = render(PricingCard, { props: { title: 'Pro', animated: true } })
    await expectNoA11yViolations(container)
  })

  it('reads its default tag, period and action from the locale catalog (A7-R7-10)', () => {
    const en = render(PricingCard, { props: { showTag: true } })
    expect(en.getByTestId(`${ROOT}__tag`)).toMatchTextContent('Popular')
    expect(en.getByTestId(`${ROOT}__currency__suffix`)).toMatchTextContent('/ month')
    expect(en.getByRole('button', { name: 'Label' })).toBeTruthy()
    en.unmount()

    for (const [locale, suffix, action] of [
      ['es', '/ mes', 'Etiqueta'],
      ['pt-BR', '/ mês', 'Rótulo']
    ]) {
      const view = render(ConfigProvider, {
        props: { locale, catalogs: LOCALES },
        slots: { default: () => h(PricingCard, { showTag: true }) }
      })
      expect(view.getByTestId(`${ROOT}__tag`)).toMatchTextContent('Popular')
      expect(view.getByTestId(`${ROOT}__currency__suffix`)).toMatchTextContent(suffix)
      expect(view.getByRole('button', { name: action })).toBeTruthy()
      view.unmount()
    }
  })

  it('keeps an explicit empty action label as no button, and explicit text over the catalog', () => {
    const view = render(ConfigProvider, {
      props: { locale: 'es', catalogs: LOCALES },
      slots: {
        default: () =>
          h(PricingCard, { actionLabel: '', suffix: '/ year', tagLabel: 'New', showTag: true })
      }
    })
    expect(view.queryByTestId(`${ROOT}__action`)).toBeNull()
    expect(view.getByTestId(`${ROOT}__currency__suffix`)).toMatchTextContent('/ year')
    expect(view.getByTestId(`${ROOT}__tag`)).toMatchTextContent('New')
  })
  it('lists the plan features with PlanFeatureList in the slots example', async () => {
    const view = render(Slots)
    const list = view.getByRole('list', { name: 'Pro plan features' })
    expect(list.closest('[data-slot="plan-feature-list"]')).not.toBeNull()
    expect(view.getAllByTestId('plan-feature-list__item')).toHaveLength(4)
    await expectNoA11yViolations(view.container)
  })

  it.each([
    ['Default', Default, 'contained', 'bottom', 'outline'],
    ['Ghost', Ghost, 'ghost', 'bottom', 'outline'],
    ['ActionsMiddle', ActionsMiddle, 'contained', 'middle', 'secondary'],
    ['WithTag', WithTag, 'contained', 'bottom', 'primary']
  ])(
    'renders the %s example as a %s card with %s actions and a %s default action',
    async (_, example, variant, actionsPosition, action) => {
      const { getAllByTestId, getByTestId, container } = render(example)
      const cards = getAllByTestId(ROOT)
      expect(cards).toHaveLength(1)
      expect(cards[0]).toHaveAttribute('data-variant', variant)
      expect(cards[0]).toHaveAttribute('data-actions-position', actionsPosition)
      expect(getByTestId(`${ROOT}__action`)).toHaveAttribute('data-variant', action)
      await expectNoA11yViolations(container)
    }
  )

  it('shows the highlight tag in the WithTag example', () => {
    const { getByTestId } = render(WithTag)
    expect(getByTestId(`${ROOT}__tag`)).toMatchTextContent('Popular')
  })

  it('lines up three equal-height tiers in the Aligned example', () => {
    const cards = render(Aligned).getAllByTestId(ROOT)
    expect(cards).toHaveLength(3)
    expect(cards.every((card) => card.getAttribute('data-equal-height') === 'true')).toBe(true)
  })

  it('animates the price in the Animated example', () => {
    const { getByTestId } = render(Animated)
    expect(getByTestId(ROOT)).toHaveAttribute('data-animated', 'true')
  })
})
