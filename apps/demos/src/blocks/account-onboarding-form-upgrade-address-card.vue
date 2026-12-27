<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import { computed } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { cityOptions, countryOptions, stateOptions } from './account-onboarding-form.onboarding-form-data'
  import type { OnboardingFormAddress } from './account-onboarding-form.vue'

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<OnboardingFormCopy>
      /** The page passed an account whose address the fields can take. */
      accountInformation: boolean
    }>(),
    { labels: () => ({}) }
  )

  const address = defineModel<OnboardingFormAddress & { useAccountInformation: boolean }>(
    'address',
    {
      required: true
    }
  )

  const copy = computed<OnboardingFormCopy>(() => ({ ...ONBOARDING_FORM_COPY, ...props.labels }))
</script>

<template>
  <Card
    :title="copy.addressTitle"
    :padded="false"
  >
    <template #default>
      <fieldset
        class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 px-(--spacing-md) py-(--spacing-lg)"
      >
        <legend class="sr-only">{{ copy.addressTitle }}</legend>

        <Field
          v-if="accountInformation"
          orientation="horizontal"
        >
          <Checkbox
            v-model="address.useAccountInformation"
            name="useAccountInformation"
          />
          <Field.Content>
            <Field.Label>{{ copy.useAccountInformation }}</Field.Label>
            <Field.Description>{{ copy.useAccountInformationHint }}</Field.Description>
          </Field.Content>
        </Field>

        <div class="grid grid-cols-1 gap-(--spacing-lg) sm:grid-cols-2">
          <Field>
            <Field.Label>{{ copy.country }}</Field.Label>
            <Select
              :options="countryOptions"
              v-model="address.country"
              :placeholder="copy.selectOption"
              size="large"
            >
              <Select.Trigger />
              <Select.Content />
            </Select>
          </Field>
          <Field>
            <Field.Label>{{ copy.postalCode }}</Field.Label>
            <Input
              v-model="address.postalCode"
              name="postalCode"
              size="large"
              autocomplete="postal-code"
            />
          </Field>
          <Field>
            <Field.Label>{{ copy.state }}</Field.Label>
            <Select
              :options="stateOptions"
              v-model="address.state"
              :placeholder="copy.selectOption"
              size="large"
            >
              <Select.Trigger />
              <Select.Content />
            </Select>
          </Field>
          <Field>
            <Field.Label>{{ copy.city }}</Field.Label>
            <Select
              :options="cityOptions"
              v-model="address.city"
              :placeholder="copy.selectOption"
              size="large"
            >
              <Select.Trigger />
              <Select.Content />
            </Select>
          </Field>
        </div>

        <Field>
          <Field.Label>{{ copy.addressLine1 }}</Field.Label>
          <Input
            v-model="address.line1"
            name="addressLine1"
            size="large"
            autocomplete="address-line1"
          />
        </Field>
        <Field>
          <Field.Label>{{ copy.addressLine2 }}</Field.Label>
          <Input
            v-model="address.line2"
            name="addressLine2"
            size="large"
            autocomplete="address-line2"
          />
          <Field.Description>{{ copy.addressLine2Hint }}</Field.Description>
        </Field>
      </fieldset>
    </template>
  </Card>
</template>
