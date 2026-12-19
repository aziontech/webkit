import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import Critical from '../../../../examples/severity-tag/critical.vue'
import Default from '../../../../examples/severity-tag/default.vue'
import High from '../../../../examples/severity-tag/high.vue'
import Low from '../../../../examples/severity-tag/low.vue'
import Medium from '../../../../examples/severity-tag/medium.vue'
import Sizes from '../../../../examples/severity-tag/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import SeverityTag from './severity-tag.vue'

const LEVELS = [
  ['critical', 'Critical'],
  ['high', 'High'],
  ['medium', 'Medium'],
  ['low', 'Low'],
  ['info', 'Info']
] as const

const SIZES = ['small', 'medium'] as const

describe('SeverityTag', () => {
  it('renders with the fallback data-testid and the default level and size', () => {
    const { getByTestId } = render(SeverityTag)

    const root = getByTestId('severity-tag')
    expect(root).toHaveAttribute('data-severity', 'info')
    expect(root).toHaveAttribute('data-size', 'medium')
    expect(getByTestId('severity-tag__label')).toMatchTextContent('Info')
  })

  it('lets a consumer data-testid win and derives the sub-element ids from it', () => {
    const { getByTestId, queryByTestId } = render(SeverityTag, {
      attrs: { 'data-testid': 'alert-severity' }
    })

    expect(getByTestId('alert-severity')).toBeInTheDocument()
    expect(getByTestId('alert-severity__glyph')).toBeInTheDocument()
    expect(getByTestId('alert-severity__label')).toBeInTheDocument()
    expect(queryByTestId('severity-tag')).toBeNull()
  })

  it.each(LEVELS)('mirrors level %s on data-severity and labels it %s', (level, name) => {
    const { getByTestId } = render(SeverityTag, { props: { severity: level } })

    expect(getByTestId('severity-tag')).toHaveAttribute('data-severity', level)
    expect(getByTestId('severity-tag__label')).toMatchTextContent(name)
  })

  it.each(SIZES)('mirrors size %s on data-size', (size) => {
    const { getByTestId } = render(SeverityTag, { props: { size } })

    expect(getByTestId('severity-tag')).toHaveAttribute('data-size', size)
  })

  it('shows the label prop instead of the severity name', () => {
    const { getByTestId } = render(SeverityTag, { props: { severity: 'high', label: 'Alta' } })

    const label = getByTestId('severity-tag__label')
    expect(label).toMatchTextContent('Alta')
    expect(label).not.toMatchTextContent('High')
  })

  it('renders the default slot in place of the label', () => {
    const { getByTestId } = render(SeverityTag, {
      props: { severity: 'critical', label: 'ignored' },
      slots: { default: 'Sev 1' }
    })

    const root = getByTestId('severity-tag')
    expect(root).toMatchTextContent('Sev 1')
    expect(root).not.toMatchTextContent('ignored')
    expect(root).not.toMatchTextContent('Critical')
  })

  it('reads the default level name from the active locale catalog', () => {
    const Host = defineComponent({
      setup: () => () =>
        h(
          ConfigProvider,
          { locale: 'pt-BR', catalogs: LOCALES },
          { default: () => h(SeverityTag, { severity: 'low' }) }
        )
    })
    const { getByTestId } = render(Host)
    expect(getByTestId('severity-tag__label')).toMatchTextContent('Baixa')
  })

  it('hides the four-bar glyph from assistive technology', () => {
    const { getByTestId } = render(SeverityTag, { props: { severity: 'medium' } })

    const glyph = getByTestId('severity-tag__glyph')
    expect(glyph).toHaveAttribute('aria-hidden', 'true')
    expect(glyph.children).toHaveLength(4)
  })

  it('is not focusable', () => {
    const { getByTestId } = render(SeverityTag)

    expect(getByTestId('severity-tag')).not.toHaveAttribute('tabindex')
  })

  it('has no axe violations on the default render', async () => {
    const { container } = render(SeverityTag)
    await expectNoA11yViolations(container)
  })

  it.each(LEVELS)('has no axe violations at level %s', async (level) => {
    const { container } = render(SeverityTag, { props: { severity: level } })
    await expectNoA11yViolations(container)
  })

  it.each([
    ['Default', Default, 'info'],
    ['Critical', Critical, 'critical'],
    ['High', High, 'high'],
    ['Medium', Medium, 'medium'],
    ['Low', Low, 'low']
  ])('renders exactly the level its name says in the %s example', async (_, example, level) => {
    const { getAllByTestId, container } = render(example)
    const tags = getAllByTestId('severity-tag')
    expect(tags).toHaveLength(1)
    expect(tags[0]).toHaveAttribute('data-severity', level)
    await expectNoA11yViolations(container)
  })

  it('renders the whole scale, small then medium, at one level in the Sizes example', () => {
    const tags = render(Sizes).getAllByTestId('severity-tag')
    expect(tags.map((tag) => tag.dataset.size)).toEqual(['small', 'medium'])
    expect(new Set(tags.map((tag) => tag.dataset.severity)).size).toBe(1)
  })
})
