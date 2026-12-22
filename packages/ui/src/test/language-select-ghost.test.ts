import './reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import LanguageSelect from '../components/input/language-select/language-select.vue'

const mount = (props: Record<string, unknown>) => {
  const view = render(LanguageSelect, { props: { variant: 'ghost', ...props } })
  const width = (id: string) => view.getByTestId(id).getBoundingClientRect().width
  return { ...view, width }
}

describe('ghost LanguageSelect trigger', () => {
  it('shows the placeholder while no language is picked', () => {
    const { width, getByTestId, queryByTestId } = mount({ modelValue: '' })
    expect(queryByTestId('language-select__code')).toBeNull()
    expect(getByTestId('language-select__trigger__value').textContent).toBe('Language')
    expect(width('language-select__trigger__value')).toBeGreaterThan(20)
  })

  it('shows the tag of a language that is not in the list', () => {
    const { width, getByTestId } = mount({ modelValue: 'fr-CA', options: [{ value: 'en' }] })
    expect(getByTestId('language-select__code').textContent).toBe('FR-CA')
    expect(width('language-select__trigger__value')).toBeLessThan(2)
  })

  it('hides the full name beside the code of a picked language', () => {
    const { width } = mount({ modelValue: 'en', options: [{ value: 'en' }] })
    expect(width('language-select__code')).toBeGreaterThan(5)
    expect(width('language-select__trigger__value')).toBeLessThan(2)
  })
})
