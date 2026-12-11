<script setup lang="ts">
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { nextTick, reactive, ref, watch } from 'vue'

  import { informationEmailError } from './account-billing.billing-card'
  import type { BillingPaymentInformation } from './account-billing.vue'
  import BillingDrawer from './account-billing-billing-drawer.vue'

  export interface BillingInformationDrawerProps {
    /** What the form opens with: the payment information on the page. */
    information?: BillingPaymentInformation
    /** The save is in flight. */
    submitting: boolean
    /** Why the save failed. */
    error: string
  }

  const props = withDefaults(defineProps<BillingInformationDrawerProps>(), {
    information: undefined
  })

  const emit = defineEmits<{
    submit: [event: Event, values: BillingPaymentInformation]
  }>()

  const open = defineModel<boolean>('open', { required: true })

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
    emailError.value = informationEmailError(form)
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
    title="Update payment information"
    description="Where invoices are sent, the address printed on them, and whether the plan renews."
    submit-label="Save changes"
    error-title="The payment information wasn't saved."
    :submitting="submitting"
    :error="error"
    :state="() => ({ ...form })"
    :restore="restore"
    @submit="submit"
  >
    <SettingsGroup
      label="Invoices"
      hint="Who receives each invoice and what happens when the plan period ends."
    >
      <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
        <Field
          required
          :invalid="!!emailError"
        >
          <Field.Label for="billing-information-email">Billing email</Field.Label>
          <Input
            id="billing-information-email"
            v-model="form.email"
            type="email"
            size="large"
            autocomplete="email"
            dir="ltr"
            @update:model-value="emailError = ''"
          />
          <Field.Description>{{
            emailError || 'Invoices and payment receipts go to this address.'
          }}</Field.Description>
        </Field>
        <Field orientation="horizontal">
          <Checkbox
            id="billing-information-renewal"
            v-model="form.autoRenewal"
            name="autoRenewal"
          />
          <Field.Content>
            <Field.Label for="billing-information-renewal"
              >Renew the plan automatically</Field.Label
            >
            <Field.Description
              >When off, the plan ends at the close of the current period.</Field.Description
            >
          </Field.Content>
        </Field>
      </div>
    </SettingsGroup>
    <SettingsGroup
      label="Billing address"
      hint="Printed on every invoice."
    >
      <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
        <Field>
          <Field.Label for="billing-information-address">Address</Field.Label>
          <Input
            id="billing-information-address"
            v-model="form.address"
            size="large"
            autocomplete="street-address"
          />
        </Field>
        <Field>
          <Field.Label for="billing-information-tax-id">Tax ID</Field.Label>
          <Input
            id="billing-information-tax-id"
            v-model="form.taxId"
            size="large"
            dir="ltr"
          />
          <Field.Description>Leave it empty if the account has none.</Field.Description>
        </Field>
      </div>
    </SettingsGroup>
  </BillingDrawer>
</template>
