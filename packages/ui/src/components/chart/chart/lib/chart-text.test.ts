import { describe, expect, it } from 'vitest'

import { createMessageHelpers } from '../../../../composables/use-translate/use-translate'
import * as en from '../../../../locales/en'
import { es } from '../../../../locales/es'
import { ptBR } from '../../../../locales/pt-BR'
import { chartSummary } from './chart-text'

const summary = (locale: string, messages: object, series: number, labels: string[]) =>
  chartSummary(
    {
      t: createMessageHelpers(
        () => locale,
        () => messages
      ).t,
      value: String,
      label: String
    },
    labels,
    series,
    []
  )

describe('chartText', () => {
  it('counts one series and one point in the singular', () => {
    const english = { chart: en.chart }
    expect(summary('en', english, 1, ['a'])).toBe('1 series over 1 point, from a to a.')
    expect(summary('en', english, 2, ['a', 'b'])).toBe('2 series over 2 points, from a to b.')
    expect(summary('pt-BR', ptBR, 1, ['a', 'b'])).toMatch(/^1 série em 2 pontos/)
    expect(summary('pt-BR', ptBR, 2, ['a', 'b'])).toMatch(/^2 séries em 2 pontos/)
    expect(summary('es', es, 1, ['a', 'b'])).toMatch(/^1 serie en 2 puntos/)
  })
})
