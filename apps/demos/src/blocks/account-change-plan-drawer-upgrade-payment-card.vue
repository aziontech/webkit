<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import PaymentBrand, { type PaymentBrandId } from '@aziontech/ui/payment-brand'
  import PaymentCardForm, {
    type PaymentCardFormSummary,
    type PaymentCardFormValue
  } from '@aziontech/ui/payment-card-form'
  import { computed, useTemplateRef } from 'vue'

  import type { CardFormIds } from './account-change-plan-drawer.change-plan-card'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'

  export interface UpgradePaymentCardProps {
    /** The ids of the change button and the terms checkbox, unique per drawer. */
    ids: CardFormIds
    /** A new card is being typed. */
    editing: boolean
    /** Last four digits of the card on file; empty when there is none. */
    cardOnFile: string
    /** Brand of the card on file. */
    cardBrand: PaymentBrandId
    /** The card was declined. */
    declined: boolean
    /** The upgrade request is in flight. */
    submitting: boolean
    /** The name of the plan the account is on, named when the card is declined. */
    currentPlanName: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradePaymentCardProps>(), {
    labels: () => ({})
  })

  const card = defineModel<PaymentCardFormValue>('form', { required: true })

  const emit = defineEmits<{
    start: []
    cancel: []
    update: []
    'card-change': [summary: PaymentCardFormSummary]
  }>()

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const cardFormEl = useTemplateRef<InstanceType<typeof PaymentCardForm>>('cardFormEl')

  defineExpose({
    /** Checks the card fields, shows each message and focuses the first invalid field. */
    validate: (): boolean => cardFormEl.value?.validate() ?? false,
    /** Clears the messages of the card fields. */
    reset: (): void => cardFormEl.value?.reset(),
    /** Moves focus to the card number. */
    focus: (): void => cardFormEl.value?.focus()
  })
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
          class="flex bar-lg flex-wrap items-center gap-(--spacing-md) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) px-(--spacing-sm)"
        >
          <PaymentBrand
            v-if="cardOnFile"
            :brand="cardBrand"
          />
          <p class="min-w-0 flex-1 text-label-md text-(--text-default)">
            {{ cardOnFile ? copy.endingIn(cardOnFile) : copy.noCard }}
          </p>
          <Button
            :id="ids.change"
            :label="cardOnFile ? copy.change : copy.addCard"
            variant="outline"
            size="small"
            :disabled="submitting"
            @click="emit('start')"
          />
        </div>
        <template v-else>
          <Alert
            v-if="declined"
            severity="danger"
            size="small"
            :label="copy.declinedAlert(currentPlanName)"
          />
          <PaymentCardForm
            ref="cardFormEl"
            v-model="card"
            :legend="copy.paymentMethod"
            :disabled="submitting"
            size="large"
            @card-change="(summary: PaymentCardFormSummary) => emit('card-change', summary)"
          />
          <Alert
            severity="info"
            size="small"
            :label="copy.pciNotice"
          />
          <div class="flex flex-col gap-(--spacing-sm) @md:flex-row @md:justify-end">
            <div class="w-full @md:w-fit">
              <Button
                class="w-full"
                type="button"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                :disabled="submitting"
                @click="emit('cancel')"
              />
            </div>
            <div class="w-full @md:w-fit">
              <Button
                class="w-full"
                type="button"
                :label="copy.update"
                variant="primary"
                size="medium"
                :disabled="submitting"
                @click="emit('update')"
              />
            </div>
          </div>
        </template>
      </div>
    </template>
  </Card>
</template>
