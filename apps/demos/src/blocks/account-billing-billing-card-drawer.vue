<script setup lang="ts">
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { nextTick, reactive, watch } from 'vue'

  import {
    billingCardErrors,
    type BillingCardField,
    billingCardFields,
    blankBillingCard
  } from './account-billing.billing-card'
  import type { BillingCardValues } from './account-billing.vue'
  import BillingDrawer from './account-billing-billing-drawer.vue'

  export interface BillingCardDrawerProps {
    /** The save is in flight. */
    submitting: boolean
    /** Why the save failed. */
    error: string
  }

  defineProps<BillingCardDrawerProps>()

  const emit = defineEmits<{
    submit: [event: Event, values: BillingCardValues]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const form = reactive<BillingCardValues>(blankBillingCard())
  const errors = reactive<Record<BillingCardField, string>>({
    holder: '',
    number: '',
    expiry: '',
    code: ''
  })
  const fieldId = (field: BillingCardField) => `billing-card-${field}`

  watch(open, (now) => {
    if (!now) return
    Object.assign(form, blankBillingCard())
    Object.assign(errors, { holder: '', number: '', expiry: '', code: '' })
  })

  const restore = (baseline: unknown) => Object.assign(form, baseline as BillingCardValues)

  const submit = (event: Event) => {
    Object.assign(errors, billingCardErrors(form))
    const firstInvalid = billingCardFields.find((field) => errors[field])
    if (firstInvalid) {
      nextTick(() => document.getElementById(fieldId(firstInvalid))?.focus())
      return
    }
    emit('submit', event, { ...form })
  }
</script>

<template>
  <BillingDrawer
    v-model:open="open"
    title="Add payment method"
    description="A card invoices can be charged to. Its number is checked before it is saved."
    submit-label="Add payment method"
    error-title="The card wasn't added."
    :submitting="submitting"
    :error="error"
    :state="() => ({ ...form })"
    :restore="restore"
    @submit="submit"
  >
    <SettingsGroup
      label="Card"
      hint="As printed on the card."
    >
      <div class="@container flex w-full min-w-0 flex-col gap-(--spacing-lg)">
        <Field
          required
          :invalid="!!errors.holder"
        >
          <Field.Label :for="fieldId('holder')">Name on card</Field.Label>
          <Input
            :id="fieldId('holder')"
            v-model="form.holder"
            size="large"
            autocomplete="cc-name"
            @update:model-value="errors.holder = ''"
          />
          <Field.Error v-if="errors.holder">{{ errors.holder }}</Field.Error>
        </Field>
        <Field
          required
          :invalid="!!errors.number"
        >
          <Field.Label :for="fieldId('number')">Card number</Field.Label>
          <Input
            :id="fieldId('number')"
            v-model="form.number"
            size="large"
            autocomplete="cc-number"
            inputmode="numeric"
            dir="ltr"
            @update:model-value="errors.number = ''"
          />
          <Field.Error v-if="errors.number">{{ errors.number }}</Field.Error>
        </Field>
        <div class="grid grid-cols-1 gap-(--spacing-lg) @md:grid-cols-2">
          <Field
            required
            :invalid="!!errors.expiry"
          >
            <Field.Label :for="fieldId('expiry')">Expiration date</Field.Label>
            <Input
              :id="fieldId('expiry')"
              v-model="form.expiry"
              size="large"
              placeholder="MM/YY"
              autocomplete="cc-exp"
              inputmode="numeric"
              dir="ltr"
              @update:model-value="errors.expiry = ''"
            />
            <Field.Description>{{
              errors.expiry || 'Month and year, as MM/YY.'
            }}</Field.Description>
          </Field>
          <Field
            required
            :invalid="!!errors.code"
          >
            <Field.Label :for="fieldId('code')">Security code</Field.Label>
            <Input
              :id="fieldId('code')"
              v-model="form.code"
              size="large"
              autocomplete="cc-csc"
              inputmode="numeric"
              dir="ltr"
              @update:model-value="errors.code = ''"
            />
            <Field.Description>{{
              errors.code || 'The 3 or 4 digits on the back of the card.'
            }}</Field.Description>
          </Field>
        </div>
      </div>
    </SettingsGroup>
    <SettingsGroup
      label="Charges"
      hint="Which card the next invoice goes to."
    >
      <Field orientation="horizontal">
        <Checkbox
          id="billing-card-default"
          v-model="form.default"
          name="default"
        />
        <Field.Content>
          <Field.Label for="billing-card-default">Make this the default card</Field.Label>
          <Field.Description>The next invoice is charged to it.</Field.Description>
        </Field.Content>
      </Field>
    </SettingsGroup>
  </BillingDrawer>
</template>
