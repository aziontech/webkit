<script setup lang="ts">
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { informationEmailError } from './account-billing.billing-card'
  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import type { BillingPaymentInformation } from './account-billing.vue'
  import BillingDrawer from './account-billing-billing-drawer.vue'

  export interface BillingInformationDrawerProps {
    /** What the form opens with: the payment information on the page. */
    information?: BillingPaymentInformation
    /** The save is in flight. */
    submitting: boolean
    /** Why the save failed. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BillingCopy>
  }

  const props = withDefaults(defineProps<BillingInformationDrawerProps>(), {
    information: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: BillingPaymentInformation]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const blank = (): BillingPaymentInformation => ({
    email: '',
    autoRenewal: true,
    address: '',
    taxId: ''
  })

  const form = reactive<BillingPaymentInformation>(blank())
  const emailError = ref('')

  watch(open, (now) => {
    if (!now) return
    Object.assign(form, props.information ? { ...props.information } : blank())
    emailError.value = ''
  })

  const restore = (baseline: unknown) => Object.assign(form, baseline as BillingPaymentInformation)

  const submit = (event: Event) => {
    emailError.value = informationEmailError(form, copy.value)
    if (emailError.value) {
      nextTick(() => document.getElementById('billing-information-email')?.focus())
      return
    }
    emit('submit', event, {
      email: form.email.trim(),
      autoRenewal: form.autoRenewal,
      address: form.address.trim(),
      taxId: form.taxId.trim()
    })
  }
</script>

<template>
  <BillingDrawer
    v-model:open="open"
    :title="copy.updateInformationTitle"
    :description="copy.updateInformationDescription"
    :submit-label="copy.saveChanges"
    :error-title="copy.informationNotSaved"
    :submitting="submitting"
    :error="error"
    :state="() => ({ ...form })"
    :restore="restore"
    :labels="labels"
    @submit="submit"
  >
    <SettingsGroup
      :label="copy.invoicesTitle"
      :hint="copy.invoicesGroupHint"
    >
      <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
        <Field
          required
          :invalid="!!emailError"
        >
          <Field.Label for="billing-information-email">{{ copy.billingEmail }}</Field.Label>
          <Input
            id="billing-information-email"
            v-model="form.email"
            type="email"
            size="large"
            autocomplete="email"
            dir="ltr"
            @update:model-value="emailError = ''"
          />
          <Field.Description>{{ emailError || copy.billingEmailHint }}</Field.Description>
        </Field>
        <Field orientation="horizontal">
          <Checkbox
            id="billing-information-renewal"
            v-model="form.autoRenewal"
            name="autoRenewal"
          />
          <Field.Content>
            <Field.Label for="billing-information-renewal">{{
              copy.renewAutomatically
            }}</Field.Label>
            <Field.Description>{{ copy.renewAutomaticallyDescription }}</Field.Description>
          </Field.Content>
        </Field>
      </div>
    </SettingsGroup>
    <SettingsGroup
      :label="copy.billingAddress"
      :hint="copy.billingAddressHint"
    >
      <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
        <Field>
          <Field.Label for="billing-information-address">{{ copy.address }}</Field.Label>
          <Input
            id="billing-information-address"
            v-model="form.address"
            size="large"
            autocomplete="street-address"
          />
        </Field>
        <Field>
          <Field.Label for="billing-information-tax-id">{{ copy.taxId }}</Field.Label>
          <Input
            id="billing-information-tax-id"
            v-model="form.taxId"
            size="large"
            dir="ltr"
          />
          <Field.Description>{{ copy.taxIdHint }}</Field.Description>
        </Field>
      </div>
    </SettingsGroup>
  </BillingDrawer>
</template>
