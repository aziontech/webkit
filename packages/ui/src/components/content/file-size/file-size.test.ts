import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'

import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import FileSize from './file-size.vue'

const TEST_ID = 'file-size'

function renderInEnglish(props: Record<string, unknown>) {
  return render(ConfigProvider, {
    props: { locale: 'en-US' },
    slots: { default: () => h(FileSize, props) }
  })
}

describe('FileSize', () => {
  it('renders and exposes the fallback data-testid', () => {
    const view = render(FileSize, { props: { bytes: 512 } })
    expect(view.getByTestId(TEST_ID)).toBeTruthy()
  })

  it('lets a consumer override data-testid', () => {
    const view = render(FileSize, {
      props: { bytes: 512 },
      attrs: { 'data-testid': 'custom-testid' }
    })
    expect(view.getByTestId('custom-testid')).toBeTruthy()
    expect(view.queryByTestId(TEST_ID)).toBeNull()
  })

  it.each([
    [0, '0 B'],
    [512, '512 B'],
    [1258291, '1.2 MB'],
    [5368709120, '5 GB']
  ])('formats %d bytes as %s under en-US', (bytes, text) => {
    const view = renderInEnglish({ bytes })
    expect(view.getByTestId(TEST_ID).textContent?.trim()).toBe(text)
  })

  it('renders a data element whose value holds the exact byte count', () => {
    const view = renderInEnglish({ bytes: 1258291 })
    const root = view.getByTestId(TEST_ID)
    expect(root.tagName).toBe('DATA')
    expect(root.getAttribute('value')).toBe('1258291')
    expect(root.hasAttribute('data-unknown')).toBe(false)
    expect(root.getAttribute('data-slot')).toBe('file-size')
  })

  it.each([
    ['undefined', undefined],
    ['NaN', Number.NaN],
    ['a negative number', -1]
  ])('shows the unknown placeholder for %s', (_label, bytes) => {
    const view = renderInEnglish({ bytes })
    const root = view.getByTestId(TEST_ID)
    expect(root.tagName).toBe('SPAN')
    expect(root.hasAttribute('data-unknown')).toBe(true)
    expect(root.hasAttribute('value')).toBe(false)
    expect(root.textContent?.trim()).toBe('Unknown size')
  })

  it('sets dir=auto on the root', () => {
    const known = render(FileSize, { props: { bytes: 2048 } })
    expect(known.getByTestId(TEST_ID).getAttribute('dir')).toBe('auto')
    known.unmount()
    const unknown = render(FileSize)
    expect(unknown.getByTestId(TEST_ID).getAttribute('dir')).toBe('auto')
  })

  it('merges a consumer class onto the root', () => {
    const view = render(FileSize, { props: { bytes: 2048 }, attrs: { class: 'ms-auto' } })
    expect(view.getByTestId(TEST_ID).classList.contains('ms-auto')).toBe(true)
  })

  it('has no axe violations for a known and an unknown size', async () => {
    const known = renderInEnglish({ bytes: 1258291 })
    await expectNoA11yViolations(known.container)
    known.unmount()
    const unknown = renderInEnglish({})
    await expectNoA11yViolations(unknown.container)
  })

  it('translates the placeholder and keeps the size whole under a right-to-left page', () => {
    const view = render(ConfigProvider, {
      props: { locale: 'pt-BR', dir: 'rtl', catalogs: LOCALES },
      slots: {
        default: () => [h(FileSize, { 'data-testid': 'missing' }), h(FileSize, { bytes: 1258291 })]
      }
    })
    expect(view.getByTestId('missing').textContent?.trim()).toBe('Tamanho desconhecido')
    const known = view.getByTestId(TEST_ID)
    expect(known.closest('[dir="rtl"]')).not.toBeNull()
    expect(known.getAttribute('dir')).toBe('auto')
    expect(known.getAttribute('value')).toBe('1258291')
  })
})
