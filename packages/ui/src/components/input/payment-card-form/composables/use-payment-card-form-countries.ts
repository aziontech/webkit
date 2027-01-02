import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import {
  useSelectSearch,
  type UseSelectSearchReturn
} from '../../../../composables/use-select-search'
import { defaultCountries } from '../../phone-input/lib/country-data'

export interface PaymentCardFormCountryOption {
  value: string
  label: string
}

export interface UsePaymentCardFormCountriesOptions {
  options: MaybeRefOrGetter<PaymentCardFormCountryOption[]>
  locale: MaybeRefOrGetter<string>
  selected: MaybeRefOrGetter<string>
  locked: MaybeRefOrGetter<boolean>
  idPrefix: string
  triggerId: string
  onPick: (value: string) => void
}

export interface UsePaymentCardFormCountriesReturn {
  countries: ComputedRef<PaymentCardFormCountryOption[]>
  visibleCountries: ComputedRef<PaymentCardFormCountryOption[]>
  countryLabel: (value: unknown) => string
  search: UseSelectSearchReturn
}

const regionNames = (locale: string) => {
  try {
    return new Intl.DisplayNames([locale], { type: 'region' })
  } catch {
    return undefined
  }
}

export function usePaymentCardFormCountries(
  options: UsePaymentCardFormCountriesOptions
): UsePaymentCardFormCountriesReturn {
  const countries = computed<PaymentCardFormCountryOption[]>(() => {
    const given = toValue(options.options)
    if (given.length) return given
    const locale = toValue(options.locale)
    const names = regionNames(locale)
    const collator = new Intl.Collator(locale)
    return defaultCountries
      .map((c) => ({ value: c.code, label: names?.of(c.code) ?? c.label }))
      .sort((a, b) => collator.compare(a.label, b.label))
  })

  const search = useSelectSearch({
    items: () => countries.value.map((c) => ({ key: c.value, text: c.label, keywords: [c.value] })),
    selectedKeys: () => {
      const selected = toValue(options.selected)
      return selected ? [selected] : []
    },
    idPrefix: options.idPrefix,
    triggerId: options.triggerId,
    locked: () => toValue(options.locked),
    onPick: options.onPick,
    revealSelected: 'start'
  })

  const visibleCountries = computed(() => {
    const keys = new Set(search.filtered.value.map((item) => item.key))
    return countries.value.filter((c) => keys.has(c.value))
  })

  const countryLabel = (value: unknown) =>
    countries.value.find((c) => c.value === value)?.label ?? ''

  return { countries, visibleCountries, countryLabel, search }
}
