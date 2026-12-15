<script setup lang="ts">
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import PaymentCardForm from '@aziontech/ui/payment-card-form'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed, reactive, useId, useTemplateRef, watch } from 'vue'

  import { blankBillingCard } from './account-billing.billing-card'
  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import type { BillingCardValues } from './account-billing.vue'
  import BillingDrawer from './account-billing-billing-drawer.vue'

  export interface BillingCardDrawerProps {
    /** The save is in flight. */
    submitting: boolean
    /** Why the save failed. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BillingCopy>
  }

  const props = withDefaults(defineProps<BillingCardDrawerProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    submit: [event: Event, values: BillingCardValues]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const form = reactive<BillingCardValues>(blankBillingCard())
  const defaultId = useId()
  const cardEl = useTemplateRef<InstanceType<typeof PaymentCardForm>>('cardEl')

  const card = computed({
    get: () => ({
      number: form.number,
      expiry: form.expiry,
      code: form.code,
      holder: form.holder,
      country: form.country
    }),
    set: (next) => Object.assign(form, next)
  })

  watch(open, (now) => {
    if (!now) return
    Object.assign(form, blankBillingCard())
    cardEl.value?.reset()
  })

  const restore = (baseline: unknown) => Object.assign(form, baseline as BillingCardValues)

  const submit = (event: Event) => {
    if (!cardEl.value?.validate()) return
    emit('submit', event, { ...form })
  }
</script>

<template>
  <BillingDrawer
    v-model:open="open"
    :title="copy.addPaymentMethod"
    :description="copy.addPaymentMethodDescription"
    :submit-label="copy.addPaymentMethod"
    :error-title="copy.cardNotAdded"
    :submitting="submitting"
    :error="error"
    :state="() => ({ ...form })"
    :restore="restore"
    :labels="labels"
    @submit="submit"
  >
    <SettingsGroup
      :label="copy.cardGroup"
      :hint="copy.cardGroupHint"
    >
      <PaymentCardForm
        ref="cardEl"
        v-model="card"
        :legend="copy.cardGroup"
        :show-country="false"
        :disabled="submitting"
        size="large"
        class="w-full"
      />
    </SettingsGroup>
    <SettingsGroup
      :label="copy.chargesGroup"
      :hint="copy.chargesGroupHint"
    >
      <Field orientation="horizontal">
        <Checkbox
          :id="defaultId"
          v-model="form.default"
          name="default"
        />
        <Field.Content>
          <Field.Label :for="defaultId">{{ copy.makeDefault }}</Field.Label>
          <Field.Description>{{ copy.makeDefaultDescription }}</Field.Description>
        </Field.Content>
      </Field>
    </SettingsGroup>
  </BillingDrawer>
</template>
