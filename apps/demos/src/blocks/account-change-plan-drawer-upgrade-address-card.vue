<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import { computed } from 'vue'

  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'
  import type { ChangePlanDrawerAddress } from './account-change-plan-drawer.vue'

  export interface UpgradeAddressCardProps {
    /** The country choices. */
    countryOptions: SelectOptionItem[]
    /** The state choices. */
    stateOptions: SelectOptionItem[]
    /** The city choices. */
    cityOptions: SelectOptionItem[]
    /** The app passed an account address the fields can take. */
    accountInformation: boolean
    /** The upgrade request is in flight. */
    submitting: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeAddressCardProps>(), {
    labels: () => ({})
  })

  const address = defineModel<ChangePlanDrawerAddress & { useAccountInformation: boolean }>(
    'address',
    { required: true }
  )

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))
</script>

<template>
  <Card
    :title="copy.addressTitle"
    :padded="false"
  >
    <template #default>
      <fieldset
        class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 px-(--spacing-md) py-(--spacing-lg)"
        :disabled="submitting"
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
        <div class="grid grid-cols-1 gap-(--spacing-lg) @md:grid-cols-2">
          <Field>
            <Field.Label>{{ copy.country }}</Field.Label>
            <Select
              :options="countryOptions"
              v-model="address.country"
              :placeholder="copy.selectPlaceholder"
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
              :placeholder="copy.selectPlaceholder"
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
              :placeholder="copy.selectPlaceholder"
              size="large"
            >
              <Select.Trigger />
              <Select.Content />
            </Select>
          </Field>
        </div>
        <Field>
          <Field.Label>{{ copy.line1 }}</Field.Label>
          <Input
            v-model="address.line1"
            name="addressLine1"
            size="large"
            autocomplete="address-line1"
          />
        </Field>
        <Field>
          <Field.Label>{{ copy.line2 }}</Field.Label>
          <Input
            v-model="address.line2"
            name="addressLine2"
            size="large"
            autocomplete="address-line2"
          />
          <Field.Description>{{ copy.line2Hint }}</Field.Description>
        </Field>
      </fieldset>
    </template>
  </Card>
</template>
