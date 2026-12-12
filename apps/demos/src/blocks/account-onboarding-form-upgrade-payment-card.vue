<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import PaymentBrand, { type PaymentBrandId } from '@aziontech/ui/payment-brand'
  import PaymentCardForm, {
    type PaymentCardFormSummary,
    type PaymentCardFormValue
  } from '@aziontech/ui/payment-card-form'
  import { computed, nextTick, ref, useTemplateRef } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { blankCard } from './account-onboarding-form.onboarding-form-data'

  /** The card on file and the card being typed. */
  export interface OnboardingFormCard {
    /** Last four digits of the card on file. */
    last4: string
    /** Brand of the card on file. */
    brand: PaymentBrandId
    /** The new card as typed: number and code in digits, expiry as MM/YY, country as an ISO code. */
    value: PaymentCardFormValue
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

  const cardFormEl = useTemplateRef<InstanceType<typeof PaymentCardForm>>('cardFormEl')
  const summary = ref<PaymentCardFormSummary | null>(null)

  const startEditing = () => {
    card.value.value = blankCard()
    editing.value = true
    void nextTick(() => cardFormEl.value?.focus())
  }

  const cancelEditing = () => {
    card.value.value = blankCard()
    editing.value = false
  }

  const updateCard = () => {
    if (!cardFormEl.value?.validate()) return
    card.value.last4 = card.value.value.number.slice(-4)
    if (summary.value) card.value.brand = summary.value.brand
    editing.value = false
  }

  defineExpose({
    /** Checks the card fields while a new card is typed; true when none is typed. */
    validate: (): boolean => !editing.value || (cardFormEl.value?.validate() ?? false)
  })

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
          <PaymentBrand :brand="card.brand" />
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
          <PaymentCardForm
            ref="cardFormEl"
            v-model="card.value"
            :legend="copy.paymentMethod"
            size="large"
            @card-change="(next: PaymentCardFormSummary) => (summary = next)"
          />
          <Alert
            severity="info"
            size="small"
            :label="copy.pciNotice"
          />

          <div class="flex flex-col gap-(--spacing-sm) sm:flex-row sm:justify-end">
            <div class="w-full sm:w-fit">
              <Button
                class="w-full"
                type="button"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                @click="cancelEditing"
              />
            </div>
            <div class="w-full sm:w-fit">
              <Button
                class="w-full"
                type="button"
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
