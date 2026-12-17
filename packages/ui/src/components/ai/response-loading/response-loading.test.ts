import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import Bar from '../../../../examples/response-loading/bar.vue'
import Default from '../../../../examples/response-loading/default.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import ResponseLoading from './response-loading.vue'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('ResponseLoading', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(render(ResponseLoading).getByTestId('response-loading')).toBeTruthy()
    expect(
      render(ResponseLoading, { attrs: { 'data-testid': 'mine' } }).getByTestId('mine')
    ).toBeTruthy()
  })

  it('is a status region that stays empty until the delay passes', async () => {
    const { getByRole } = render(ResponseLoading, { props: { delay: 60 } })
    const status = getByRole('status')
    expect(status).toHaveAttribute('data-state', 'closed')
    expect(status).toMatchTextContent('')
    await wait(120)
    expect(status).toHaveAttribute('data-state', 'open')
    expect(status).toMatchTextContent('Generating a response')
  })

  it('shows immediately with delay 0 and uses the label prop', () => {
    const { getByRole } = render(ResponseLoading, {
      props: { delay: 0, label: 'Loading list of workloads' }
    })
    expect(getByRole('status')).toMatchTextContent('Loading list of workloads')
  })

  it('renders dots for inline and a hidden bar for bar', () => {
    const inline = render(ResponseLoading, { props: { delay: 0 } })
    expect(inline.getByTestId('response-loading__dots')).toHaveAttribute('aria-hidden', 'true')
    inline.unmount()
    const bar = render(ResponseLoading, { props: { delay: 0, variant: 'bar' } })
    expect(bar.getByTestId('response-loading')).toHaveAttribute('data-variant', 'bar')
    expect(bar.getByTestId('response-loading__bar')).toHaveAttribute('aria-hidden', 'true')
    expect(bar.queryByTestId('response-loading__dots')).toBeNull()
  })

  it.each([
    ['Default', Default, 'inline'],
    ['Bar', Bar, 'bar']
  ] as const)('renders the look its name says in the %s example', (_, example, variant) => {
    const view = render(example)
    expect(view.getAllByTestId('response-loading')).toHaveLength(1)
    expect(view.getByTestId('response-loading')).toHaveAttribute('data-variant', variant)
  })

  it('pairs every animated dot with a reduced-motion escape', () => {
    const { getByTestId } = render(ResponseLoading, { props: { delay: 0 } })
    for (const dot of getByTestId('response-loading__dots').children) {
      expect(dot.className).toContain('motion-reduce:animate-none')
    }
  })

  it('shimmers the loading text with a reduced-motion escape', () => {
    const { getByTestId } = render(ResponseLoading, { props: { delay: 0 } })
    const text = getByTestId('response-loading__text')
    expect(text).toHaveTextContent('Generating a response')
    expect(text.className).toContain('motion-safe:animate-shimmer')
    expect(text.className).toContain('motion-reduce:animate-none')
  })

  it('reads the text from the provider locale', () => {
    const { getByRole } = render(
      defineComponent({
        setup: () => () =>
          h(
            ConfigProvider,
            { locale: 'pt-BR', catalogs: LOCALES },
            { default: () => h(ResponseLoading, { delay: 0 }) }
          )
      })
    )
    expect(getByRole('status')).toMatchTextContent('Gerando uma resposta')
  })

  it('has no axe violations', async () => {
    const { container } = render(ResponseLoading, { props: { delay: 0, variant: 'bar' } })
    await expectNoA11yViolations(container)
  })
})
