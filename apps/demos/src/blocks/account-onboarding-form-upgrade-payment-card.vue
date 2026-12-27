<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import PaymentBrand, { type PaymentBrandId } from '@aziontech/ui/payment-brand'
  import PaymentCardForm, {
    type PaymentCardFormSummary,
    type PaymentCardFormValue
  } from '@aziontech/ui/payment-card-form'
  import { computed, nextTick, ref, useId, useTemplateRef } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { blankCard } from './account-onboarding-form.onboarding-form-data'

  /** The card on file and the card being typed. */
  export interface OnboardingFormCard {
    /** Last four digits of the card on file; empty when there is none. */
    last4: string
    /** Brand of the card on file. */
    brand: PaymentBrandId
    /** The new card as typed: number and code in digits, expiry as MM/YY, country as an ISO code. */
    value: PaymentCardFormValue
    /** The new card kept with Update or Upgrade, or null for the card on file. */
    kept: PaymentCardFormValue | null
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

  const changeId = useId()
  const focusChange = () => nextTick(() => document.getElementById(changeId)?.focus())

  const startEditing = () => {
    card.value.value = blankCard()
    summary.value = null
    editing.value = true
    void nextTick(() => cardFormEl.value?.focus())
  }

  const cancelEditing = () => {
    card.value.value = blankCard()
    editing.value = false
    void focusChange()
  }

  const updateCard = (): boolean => {
    if (!cardFormEl.value?.validate()) return false
    card.value.kept = { ...card.value.value }
    card.value.last4 = card.value.value.number.slice(-4)
    card.value.brand = summary.value?.brand ?? 'unknown'
    editing.value = false
    return true
  }

  const onUpdate = () => {
    if (updateCard()) void focusChange()
  }

  defineExpose({
    /** Checks the card being typed and keeps it when it is valid; true when none is typed. With no card on file it opens the card form instead. */
    keep: (): boolean => {
      if (editing.value) return updateCard()
      if (card.value.last4) return true
      startEditing()
      return false
    }
  })

  const SAVED_CARD_CLASS =
    'flex bar-lg flex-wrap items-center gap-(--spacing-md) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) px-(--spacing-sm)'
</script>

<template>
  <Card
    :title="copy.paymentMethod"
    :padded="false"
  >
    <template #default>
      <div class="flex flex-col gap-(--spacing-lg) px-(--spacing-md) py-(--spacing-lg)">
        <div
          v-if="!editing"
          :class="SAVED_CARD_CLASS"
        >
          <PaymentBrand
            v-if="card.last4"
            :brand="card.brand"
          />
          <p class="min-w-0 flex-1 text-label-md text-(--text-default)">
            {{ card.last4 ? copy.endingIn(card.last4) : copy.noCard }}
          </p>
          <Button
            :id="changeId"
            :label="card.last4 ? copy.change : copy.addCard"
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
                @click="onUpdate"
              />
            </div>
          </div>
        </template>
      </div>
    </template>
  </Card>
</template>
