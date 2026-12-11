<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import Select from '@aziontech/ui/select'
  import { computed } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { blankCard } from './account-onboarding-form.onboarding-form-data'
  import { countryOptions } from './account-onboarding-form.sample'

  /** The card on file and the card being typed. */
  export interface OnboardingFormCard {
    /** Last four digits of the card on file. */
    last4: string
    /** Name on the new card. */
    holder: string
    /** Country of the new card. */
    country: string | undefined
    /** Number of the new card. */
    number: string
    /** Expiry of the new card. */
    expiry: string
    /** Security code of the new card. */
    code: string
  }

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<OnboardingFormCopy>
    }>(),
    { labels: () => ({}) }
  )

  const card = defineModel<OnboardingFormCard>('card', { required: true })
  const editing = defineModel<boolean>('editing', { required: true })

  const copy = computed<OnboardingFormCopy>(() => ({ ...ONBOARDING_FORM_COPY, ...props.labels }))

  const startEditing = () => {
    Object.assign(card.value, blankCard)
    editing.value = true
  }

  const updateCard = () => {
    const digits = card.value.number.replace(/\D/g, '')
    if (digits.length >= 4) card.value.last4 = digits.slice(-4)
    editing.value = false
  }

  const SAVED_CARD_CLASS =
    'flex min-h-14 flex-wrap items-center gap-(--spacing-md) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) px-(--spacing-sm) py-(--spacing-xs)'
</script>

<template>
  <Card
    :title="copy.paymentMethod"
    :padded="false"
  >
    <template #default>
      <div class="flex flex-col gap-(--spacing-lg) px-(--spacing-lg) py-(--spacing-lg)">
        <div
          v-if="!editing"
          :class="SAVED_CARD_CLASS"
        >
          <PaymentBrand brand="visa" />
          <p class="min-w-0 flex-1 text-label-md text-(--text-default)">
            {{ copy.endingIn(card.last4) }}
          </p>
          <Button
            :label="copy.change"
            variant="outline"
            size="small"
            @click="startEditing"
          />
        </div>

        <template v-else>
          <fieldset class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0">
            <legend class="sr-only">{{ copy.paymentMethod }}</legend>

            <Field>
              <Field.Label>{{ copy.holder }}</Field.Label>
              <Input
                v-model="card.holder"
                name="cardholderName"
                size="large"
                :placeholder="copy.holderPlaceholder"
                autocomplete="cc-name"
              />
            </Field>

            <Field>
              <Field.Label>{{ copy.cardCountry }}</Field.Label>
              <Select
                :options="countryOptions"
                v-model="card.country"
                :placeholder="copy.selectOption"
                size="large"
              >
                <Select.Trigger />
                <Select.Content />
              </Select>
            </Field>

            <Field>
              <Field.Label>{{ copy.cardNumber }}</Field.Label>
              <Input
                v-model="card.number"
                name="cardNumber"
                size="large"
                placeholder="1234 5678 9012 3456"
                autocomplete="cc-number"
                inputmode="numeric"
              />
            </Field>

            <div class="grid grid-cols-1 gap-(--spacing-lg) sm:grid-cols-2">
              <Field>
                <Field.Label>{{ copy.expiry }}</Field.Label>
                <Input
                  v-model="card.expiry"
                  name="cardExpiry"
                  size="large"
                  :placeholder="copy.expiryPlaceholder"
                  autocomplete="cc-exp"
                  inputmode="numeric"
                />
                <Field.Description>{{ copy.expiryHint }}</Field.Description>
              </Field>
              <Field>
                <Field.Label>{{ copy.code }}</Field.Label>
                <Input
                  v-model="card.code"
                  name="cardSecurityCode"
                  size="large"
                  placeholder="123"
                  autocomplete="cc-csc"
                  inputmode="numeric"
                />
                <Field.Description>{{ copy.codeHint }}</Field.Description>
              </Field>
            </div>

            <Alert
              severity="info"
              size="small"
              :label="copy.pciNotice"
            />
          </fieldset>

          <div class="flex flex-col gap-(--spacing-sm) sm:flex-row sm:justify-end">
            <div class="w-full sm:w-fit">
              <Button
                class="w-full"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                @click="editing = false"
              />
            </div>
            <div class="w-full sm:w-fit">
              <Button
                class="w-full"
                :label="copy.update"
                variant="primary"
                size="medium"
                @click="updateCard"
              />
            </div>
          </div>
        </template>
      </div>
    </template>
  </Card>
</template>
