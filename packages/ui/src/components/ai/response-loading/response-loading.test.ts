import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import Bar from '../../../../examples/response-loading/bar.vue'
import Default from '../../../../examples/response-loading/default.vue'
import { announced, clearAnnouncer } from '../../../test/announcer'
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

  it('stays empty and pending until the delay passes, then announces the text once through the page region', async () => {
    clearAnnouncer()
    const { getByTestId } = render(ResponseLoading, { props: { delay: 60 } })
    const root = getByTestId('response-loading')
    expect(root).toHaveAttribute('data-pending', 'true')
    expect(root).toMatchTextContent('')
    expect(announced()).toBe('')
    await wait(120)
    expect(root).not.toHaveAttribute('data-pending')
    expect(root).toMatchTextContent('Generating a response')
    expect(announced()).toBe('Generating a response')
    expect(root.hasAttribute('role')).toBe(false)
  })

  it('shows and announces immediately with delay 0 and uses the label prop', () => {
    clearAnnouncer()
    const { getByTestId } = render(ResponseLoading, {
      props: { delay: 0, label: 'Loading list of workloads' }
    })
    expect(getByTestId('response-loading')).toMatchTextContent('Loading list of workloads')
    expect(announced()).toBe('Loading list of workloads')
  })

  it('renders a spinner for inline and a hidden thin bar for bar', () => {
    const inline = render(ResponseLoading, { props: { delay: 0 } })
    const spinner = inline.getByTestId('response-loading__spinner')
    expect(spinner).toHaveAttribute('data-slot', 'spinner')
    expect(spinner).toHaveAttribute('aria-hidden', 'true')
    expect(spinner.getAttribute('class')).toContain('motion-reduce:animate-none')
    inline.unmount()
    const bar = render(ResponseLoading, { props: { delay: 0, variant: 'bar' } })
    expect(bar.getByTestId('response-loading')).toHaveAttribute('data-variant', 'bar')
    expect(bar.getByTestId('response-loading__bar')).toHaveAttribute('aria-hidden', 'true')
    expect(bar.getByTestId('response-loading__bar')).toHaveAttribute('data-size', 'tiny')
    expect(bar.queryByTestId('response-loading__spinner')).toBeNull()
  })

  it.each([
    ['Default', Default, 'inline'],
    ['Bar', Bar, 'bar']
  ] as const)('renders the look its name says in the %s example', (_, example, variant) => {
    const view = render(example)
    expect(view.getAllByTestId('response-loading')).toHaveLength(1)
    expect(view.getByTestId('response-loading')).toHaveAttribute('data-variant', variant)
  })

  it('shimmers the loading text with a reduced-motion escape', () => {
    const { getByTestId } = render(ResponseLoading, { props: { delay: 0 } })
    const text = getByTestId('response-loading__text')
    expect(text).toHaveTextContent('Generating a response')
    expect(text.className).toContain('motion-safe:animate-shimmer')
    expect(text.className).toContain('motion-reduce:animate-none')
  })

  it('reads the text from the provider locale', () => {
    const { getByTestId } = render(
      defineComponent({
        setup: () => () =>
          h(
            ConfigProvider,
            { locale: 'pt-BR', catalogs: LOCALES },
            { default: () => h(ResponseLoading, { delay: 0 }) }
          )
      })
    )
    expect(getByTestId('response-loading')).toMatchTextContent('Gerando uma resposta')
  })

  it('has no axe violations', async () => {
    const { container } = render(ResponseLoading, { props: { delay: 0, variant: 'bar' } })
    await expectNoA11yViolations(container)
  })
})
