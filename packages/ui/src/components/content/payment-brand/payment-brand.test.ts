import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import Brands from '../../../../examples/payment-brand/brands.vue'
import Default from '../../../../examples/payment-brand/default.vue'
import Sizes from '../../../../examples/payment-brand/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import PaymentBrand from './payment-brand.vue'

afterEach(() => cleanup())

const root = (): HTMLElement =>
  document.body.querySelector<HTMLElement>('[data-testid="payment-brand"]')!

describe('PaymentBrand', () => {
  it('names the plate after the brand', () => {
    const view = render(PaymentBrand, { props: { brand: 'visa' } })
    const img = view.getByRole('img', { name: 'Visa' })
    expect(img).toHaveAttribute('data-brand', 'visa')
    expect(img).toHaveAttribute('data-glyph', 'mark')
    expect(img).toHaveAttribute('data-size', 'medium')
    expect(img.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it.each([
    ['American Express', 'amex', 'American Express'],
    ['american_express', 'amex', 'American Express'],
    ['diners_club', 'diners', 'Diners Club'],
    ['Master Card', 'mastercard', 'Mastercard'],
    ['JCB', 'jcb', 'JCB'],
    ['Discover', 'discover', 'Discover'],
    ['elo', 'elo', 'Elo'],
    ['Hipercard', 'hipercard', 'Hipercard'],
    ['union_pay', 'unionpay', 'UnionPay'],
    ['constructor', 'unknown', 'Card']
  ])('normalizes %s to %s', (brand, id, name) => {
    const view = render(PaymentBrand, { props: { brand } })
    expect(view.getByRole('img', { name })).toHaveAttribute('data-brand', id)
  })

  it('draws the Mastercard circles as equals, never a solid knob beside a faded one', () => {
    const view = render(PaymentBrand, { props: { brand: 'mastercard' } })
    const circles = [...view.getByTestId('payment-brand').querySelectorAll('circle')]
    expect(circles).toHaveLength(2)
    expect(new Set(circles.map((circle) => circle.getAttribute('fill-opacity'))).size).toBe(1)
  })

  it('draws the generic glyph for a brand without a mark and keeps its name', () => {
    const view = render(PaymentBrand, { props: { brand: 'maestro' } })
    const img = view.getByRole('img', { name: 'Card' })
    expect(img).toHaveAttribute('data-glyph', 'generic')
  })

  it.each(['discover', 'elo', 'hipercard', 'unionpay'])('draws the %s mark in tokens', (brand) => {
    render(PaymentBrand, { props: { brand } })
    expect(root()).toHaveAttribute('data-glyph', 'mark')
    const fills = [...root().querySelectorAll('[fill]')].map((n) => n.getAttribute('fill'))
    expect(fills.every((f) => f === 'currentColor' || f === 'none')).toBe(true)
  })

  it('takes an aria-label and a size', () => {
    const view = render(PaymentBrand, {
      props: { brand: 'visa', ariaLabel: 'Visa card', size: 'small' }
    })
    expect(view.getByRole('img', { name: 'Visa card' })).toHaveAttribute('data-size', 'small')
  })

  it('is not named by the removed label prop', () => {
    const view = render(PaymentBrand, {
      props: { brand: 'visa', label: 'Old name' } as never
    })
    expect(view.queryByRole('img', { name: 'Old name' })).toBeNull()
  })

  it('hides a decorative plate from assistive technology', () => {
    render(PaymentBrand, { props: { brand: 'visa', decorative: true } })
    expect(root()).toHaveAttribute('aria-hidden', 'true')
    expect(root()).not.toHaveAttribute('role')
    expect(root()).not.toHaveAttribute('aria-label')
  })

  it('draws no hard-coded colour', () => {
    render(Brands)
    const html = document.body.innerHTML
    expect(html).not.toMatch(/#[0-9a-f]{3,8}\b/i)
  })

  it('reads the unknown name from the locale catalog', () => {
    const Host = defineComponent({
      render: () =>
        h(
          ConfigProvider,
          { locale: 'pt-BR', catalogs: LOCALES },
          { default: () => h(PaymentBrand, { brand: '' }) }
        )
    })
    const view = render(Host)
    expect(view.getByRole('img', { name: 'Cartão' })).toBeTruthy()
  })

  it('keeps the mark unmirrored under rtl', () => {
    const view = render({
      render: () => h('div', { dir: 'rtl' }, [h(PaymentBrand, { brand: 'mastercard' })])
    })
    expect(view.getByRole('img', { name: 'Mastercard' }).querySelector('svg')).not.toHaveClass(
      '-scale-x-100'
    )
  })

  it('honors a consumer data-testid', () => {
    const view = render(PaymentBrand, { attrs: { 'data-testid': 'card-plate' } })
    expect(view.getByTestId('card-plate')).toBeTruthy()
  })

  it('has no axe violations', async () => {
    const { container } = render(Default)
    await expectNoA11yViolations(container)
    cleanup()
    const brands = render(Brands)
    await expectNoA11yViolations(brands.container)
  })

  it('draws the plate with a card corner, not the rounder control radius', () => {
    const { getByTestId } = render(PaymentBrand, { props: { brand: 'mastercard', size: 'small' } })
    const plate = getByTestId('payment-brand')
    expect(plate.classList.contains('rounded-(--radius-sm)')).toBe(true)
    expect(plate.classList.contains('rounded-(--shape-control)')).toBe(false)
  })

  it('renders the whole scale, small then medium, on one brand in the Sizes example', () => {
    const plates = render(Sizes).getAllByTestId('payment-brand')
    expect(plates.map((plate) => plate.dataset.size)).toEqual(['small', 'medium'])
    expect(new Set(plates.map((plate) => plate.dataset.brand))).toEqual(new Set(['mastercard']))
  })

  it('renders every drawn mark and the generic glyph at one size in the Brands example', () => {
    const plates = render(Brands).getAllByTestId('payment-brand')
    expect(plates).toHaveLength(10)
    expect(new Set(plates.map((plate) => plate.dataset.size))).toEqual(new Set(['medium']))
    expect(plates.filter((plate) => plate.dataset.glyph === 'generic')).toHaveLength(1)
  })
})
