<script setup lang="ts">
  import { computed, ref, useAttrs, useId, useTemplateRef, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { focusFirstInvalid } from '../../../utils/focus-invalid'
  import PaymentBrand, { type PaymentBrandId } from '../../content/payment-brand/payment-brand.vue'
  import Field from '../field/field.vue'
  import FieldDescription from '../field/field-description/field-description.vue'
  import FieldError from '../field/field-error/field-error.vue'
  import FieldLabel from '../field/field-label/field-label.vue'
  import Input from '../input/input.vue'
  import InputGroup from '../input-group/input-group.vue'
  import InputGroupAddon from '../input-group/input-group-addon/input-group-addon.vue'
  import { stripToDigits } from '../phone-input/lib/phone-mask'
  import Select from '../select/select.vue'
  import SelectContent from '../select/select-content/select-content.vue'
  import SelectItem from '../select/select-item/select-item.vue'
  import SelectTrigger from '../select/select-trigger/select-trigger.vue'
  import { usePaymentCardFormCountries } from './composables/use-payment-card-form-countries'
  import { detectBrand, formatNumber, maxNumberLength } from './lib/card-brand'
  import {
    blankCard,
    cardProblem,
    codeLengthFor,
    expectedCodeLength,
    expiryDigits,
    expiryDisplay,
    expiryModel,
    insertedExpiryDigits,
    thisMonth
  } from './lib/card-value'
  import { applyMaskedInput } from './lib/masked-input'

  defineOptions({ name: 'PaymentCardForm', inheritAttrs: false })

  /** Size token; heights match Input and Select. */
  export type PaymentCardFormSize = 'small' | 'medium' | 'large'

  /** A field of the form. */
  export type PaymentCardFormField = 'number' | 'expiry' | 'code' | 'holder' | 'country'

  /** The card as typed: digits only in number and code, MM/YY in expiry, an ISO code or empty in country. */
  export interface PaymentCardFormValue {
    /** Card number, digits only. */
    number: string
    /** Expiration date, MM/YY once a year digit is typed. */
    expiry: string
    /** Security code, digits only. */
    code: string
    /** Name on card, as typed. */
    holder: string
    /** ISO 3166-1 alpha-2 code of the country or region, or empty. */
    country: string
  }

  /** A country or region the country field offers. */
  export interface PaymentCardFormCountry {
    /** ISO 3166-1 alpha-2 code. */
    value: string
    /** Name shown in the list. */
    label: string
  }

  /** What the card-change event reports; never the number or the code. */
  export interface PaymentCardFormSummary {
    /** Network id PaymentBrand takes, unknown while none is detected. */
    brand: PaymentBrandId
    /** Last four digits of the number, empty under four digits. */
    last4: string
    /** True when every shown field passes its check. */
    complete: boolean
  }

  export interface PaymentCardFormProps {
    /** Countries and regions the country field offers, as value and label with the ISO 3166-1 alpha-2 code as the value. Empty offers every region, named in the provider's locale. */
    countryOptions?: PaymentCardFormCountry[]
    /** Shows the country or region field. Set it to false when the form collects the billing country elsewhere. */
    showCountry?: boolean
    /** Messages from outside the form, one per field (a number the payment partner declined). A message marks its field invalid and replaces the field's own message. */
    errors?: Partial<Record<PaymentCardFormField, string>>
    /** Accessible name of the fieldset, read before the first field. Empty uses the locale catalog (Card details). */
    legend?: string
    /** Size of every field: heights small=28px, medium=32px, large=40px, matching Input and Select. */
    size?: PaymentCardFormSize
    /** Disables every field, for example while the card is being saved. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<PaymentCardFormProps>(), {
    countryOptions: () => [],
    showCountry: true,
    errors: () => ({}),
    legend: '',
    size: 'medium',
    disabled: false
  })

  const emit = defineEmits<{
    'card-change': [summary: PaymentCardFormSummary]
  }>()

  const model = defineModel<PaymentCardFormValue>({ default: () => blankCard() })

  const attrs = useAttrs()
  const { t, locale } = useTranslate({ paymentCardForm: en.paymentCardForm })
  const { announce } = useAnnouncer()
  const generatedId = useId()
  const countryTriggerId = `${generatedId}-country`

  const rootEl = useTemplateRef<HTMLFieldSetElement>('rootEl')
  const numberEl = useTemplateRef<{ focus: () => void }>('numberEl')

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'payment-card-form'
  })

  const FIELDS: PaymentCardFormField[] = ['number', 'expiry', 'code', 'holder', 'country']
  const shown = ref<Record<PaymentCardFormField, boolean>>({
    number: false,
    expiry: false,
    code: false,
    holder: false,
    country: false
  })

  const card = computed(() => model.value ?? blankCard())
  const rule = computed(() => detectBrand(card.value.number))
  const brandId = computed<PaymentBrandId>(() => rule.value?.id ?? 'unknown')
  const activeFields = computed(() =>
    FIELDS.filter((field) => field !== 'country' || props.showCountry)
  )

  const problemOf = (field: PaymentCardFormField) =>
    cardProblem(field, card.value, rule.value, thisMonth())

  const messageOf = (field: PaymentCardFormField): string => {
    const outside = props.errors[field]
    if (outside) return outside
    if (!shown.value[field]) return ''
    const problem = problemOf(field)
    if (!problem) return ''
    if (problem === 'codeInvalid')
      return t('paymentCardForm.codeInvalid', { count: expectedCodeLength(rule.value) })
    return t(`paymentCardForm.${problem}`)
  }

  const messages = computed<Record<PaymentCardFormField, string>>(() => ({
    number: messageOf('number'),
    expiry: messageOf('expiry'),
    code: messageOf('code'),
    holder: messageOf('holder'),
    country: messageOf('country')
  }))

  const complete = computed(() => activeFields.value.every((field) => !problemOf(field)))
  const last4 = computed(() => (card.value.number.length >= 4 ? card.value.number.slice(-4) : ''))

  const numberDisplay = computed(() => formatNumber(card.value.number, rule.value))
  const expiryText = computed(() => expiryDisplay(stripToDigits(card.value.expiry)))
  const codeHint = computed(() =>
    rule.value?.id === 'amex' ? t('paymentCardForm.codeHintFront') : t('paymentCardForm.codeHint')
  )

  const update = (field: PaymentCardFormField, value: string) => {
    shown.value[field] = false
    model.value = { ...card.value, [field]: value }
  }

  const onNumberInput = (event: Event) => {
    const digits = applyMaskedInput(event, card.value.number, (raw) => {
      const all = stripToDigits(raw)
      const next = all.slice(0, maxNumberLength(detectBrand(all)))
      return { digits: next, display: formatNumber(next, detectBrand(next)) }
    })
    update('number', digits)
  }

  const onExpiryInput = (event: Event) => {
    const digits = applyMaskedInput(event, stripToDigits(card.value.expiry), (raw, appending) => {
      const next = appending ? insertedExpiryDigits(raw) : expiryDigits(raw)
      return { digits: next, display: expiryDisplay(next) }
    })
    update('expiry', expiryModel(digits))
  }

  const onCodeInput = (event: Event) => {
    const digits = applyMaskedInput(event, card.value.code, (raw) => {
      const next = stripToDigits(raw).slice(0, codeLengthFor(rule.value))
      return { digits: next, display: next }
    })
    update('code', digits)
  }

  const onBlur = (field: PaymentCardFormField) => {
    if (card.value[field]) shown.value[field] = true
  }

  const onCountryPick = (value: unknown) => {
    if (typeof value === 'string') update('country', value)
  }

  const { visibleCountries, countryLabel, search } = usePaymentCardFormCountries({
    options: () => props.countryOptions,
    locale,
    selected: () => card.value.country,
    locked: () => props.disabled,
    idPrefix: generatedId,
    triggerId: countryTriggerId,
    onPick: onCountryPick
  })
  const {
    open,
    query,
    activeKey,
    activeIndex,
    searchId,
    optionId,
    setOpen,
    setQuery,
    setActive,
    onTriggerKeydown,
    onContentKeydown,
    onSearchKeydown
  } = search

  watch(
    [brandId, last4, complete],
    ([brand, lastFour, done]) => emit('card-change', { brand, last4: lastFour, complete: done }),
    { immediate: true }
  )

  watch(brandId, (next, previous) => {
    if (next === previous || !rule.value) return
    announce(t('paymentCardForm.brandDetected', { brand: rule.value.name }))
  })

  defineExpose({
    /** Checks every shown field, shows each message, focuses the first invalid field and returns whether the card is valid. */
    validate: (): boolean => {
      for (const field of FIELDS) shown.value[field] = true
      const valid = activeFields.value.every((field) => !messages.value[field])
      if (!valid) void focusFirstInvalid(rootEl.value)
      return valid
    },
    /** Clears the messages and the touched state of every field. */
    reset: (): void => {
      for (const field of FIELDS) shown.value[field] = false
    },
    /** Moves focus to the card number field. */
    focus: (): void => numberEl.value?.focus()
  })

  const DIGITS_CLASS = 'rtl:[&_input]:text-end'
</script>

<template>
  <fieldset
    ref="rootEl"
    v-bind="$attrs"
    data-slot="payment-card-form"
    :data-testid="testId"
    :data-size="size"
    :data-disabled="disabled || null"
    :data-brand="brandId"
    :data-complete="complete || null"
    :disabled="disabled"
    class="m-0 min-w-0 border-0 p-0"
  >
    <legend class="sr-only">{{ legend || t('paymentCardForm.legend') }}</legend>
    <div class="@container/payment-card-form flex min-w-0 flex-col gap-(--spacing-lg)">
      <Field
        data-field="number"
        required
        :invalid="!!messages.number"
        :disabled="disabled"
      >
        <FieldLabel>{{ t('paymentCardForm.number') }}</FieldLabel>
        <InputGroup :size="size">
          <Input
            ref="numberEl"
            :model-value="numberDisplay"
            :size="size"
            :placeholder="t('paymentCardForm.numberPlaceholder')"
            autocomplete="cc-number"
            :spellcheck="false"
            inputmode="numeric"
            dir="ltr"
            class="min-w-0 flex-1 rtl:[&_input]:text-end"
            :data-testid="`${testId}__number`"
            @input="onNumberInput"
            @blur="onBlur('number')"
          />
          <InputGroupAddon
            aria-hidden="true"
            class="[&_[data-slot=payment-brand]]:border-0 [&_[data-slot=payment-brand]]:bg-transparent [[data-disabled]>&]:[&_[data-slot=payment-brand]]:text-(--text-disabled)"
          >
            <PaymentBrand
              :brand="brandId"
              size="small"
              decorative
              :data-testid="`${testId}__brand`"
            />
          </InputGroupAddon>
        </InputGroup>
        <FieldError v-if="messages.number">{{ messages.number }}</FieldError>
      </Field>
      <div class="grid grid-cols-1 gap-(--spacing-lg) @sm/payment-card-form:grid-cols-2">
        <Field
          data-field="expiry"
          required
          :invalid="!!messages.expiry"
          :disabled="disabled"
        >
          <FieldLabel>{{ t('paymentCardForm.expiry') }}</FieldLabel>
          <Input
            :model-value="expiryText"
            :size="size"
            :placeholder="t('paymentCardForm.expiryPlaceholder')"
            autocomplete="cc-exp"
            :spellcheck="false"
            inputmode="numeric"
            dir="ltr"
            :class="DIGITS_CLASS"
            :data-testid="`${testId}__expiry`"
            @input="onExpiryInput"
            @blur="onBlur('expiry')"
          />
          <FieldDescription>{{ t('paymentCardForm.expiryHint') }}</FieldDescription>
          <FieldError v-if="messages.expiry">{{ messages.expiry }}</FieldError>
        </Field>
        <Field
          data-field="code"
          required
          :invalid="!!messages.code"
          :disabled="disabled"
        >
          <FieldLabel>{{ t('paymentCardForm.code') }}</FieldLabel>
          <Input
            :model-value="card.code"
            :size="size"
            :placeholder="t('paymentCardForm.codePlaceholder')"
            autocomplete="cc-csc"
            :spellcheck="false"
            inputmode="numeric"
            dir="ltr"
            :class="DIGITS_CLASS"
            :data-testid="`${testId}__code`"
            @input="onCodeInput"
            @blur="onBlur('code')"
          />
          <FieldDescription>{{ codeHint }}</FieldDescription>
          <FieldError v-if="messages.code">{{ messages.code }}</FieldError>
        </Field>
      </div>
      <Field
        data-field="holder"
        required
        :invalid="!!messages.holder"
        :disabled="disabled"
      >
        <FieldLabel>{{ t('paymentCardForm.holder') }}</FieldLabel>
        <Input
          :model-value="card.holder"
          :size="size"
          autocomplete="cc-name"
          :dir="card.holder ? 'auto' : undefined"
          :data-testid="`${testId}__holder`"
          @update:model-value="update('holder', $event)"
          @blur="onBlur('holder')"
        />
        <FieldError v-if="messages.holder">{{ messages.holder }}</FieldError>
      </Field>
      <Field
        v-if="showCountry"
        data-field="country"
        :invalid="!!messages.country"
        :disabled="disabled"
      >
        <FieldLabel :for="countryTriggerId">{{ t('paymentCardForm.country') }}</FieldLabel>
        <Select
          :open="open"
          @update:open="setOpen"
          :model-value="card.country || undefined"
          :size="size"
          :disabled="disabled"
          :invalid="!!messages.country"
          :placeholder="t('paymentCardForm.countryPlaceholder')"
          :display-value="countryLabel"
          @update:model-value="onCountryPick"
        >
          <SelectTrigger
            :id="countryTriggerId"
            :data-testid="`${testId}__country`"
            @keydown="onTriggerKeydown"
          />
          <SelectContent
            :no-match="t('paymentCardForm.noMatch')"
            @keydown="onContentKeydown"
          >
            <template #search>
              <Input
                :id="searchId"
                :model-value="query"
                @update:model-value="setQuery"
                :placeholder="t('paymentCardForm.countrySearch')"
                :aria-label="t('paymentCardForm.countrySearch')"
                :aria-activedescendant="activeKey ? optionId(activeKey) : undefined"
                autocomplete="off"
                :data-testid="`${testId}__country-search`"
                @keydown="onSearchKeydown"
              >
                <template #leading>
                  <i class="az az-search" />
                </template>
              </Input>
            </template>
            <SelectItem
              v-for="(c, index) in visibleCountries"
              :id="optionId(c.value)"
              :key="c.value"
              :value="c.value"
              :data-active="index === activeIndex || null"
              class="data-[active]:bg-(--bg-hover)"
              @mousemove="setActive(index)"
            >
              {{ c.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <FieldError v-if="messages.country">{{ messages.country }}</FieldError>
      </Field>
    </div>
  </fieldset>
</template>
