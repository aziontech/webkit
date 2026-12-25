<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import { computed } from 'vue'

  import { FORM_VALIDATION_COPY, type FormValidationCopy } from '../form-validation-copy'
  import type { FormValidationService } from '../types'

  export interface ProtocolSectionProps {
    /** The save is in flight: the fields are disabled. */
    submitting?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FormValidationCopy>
  }

  const props = withDefaults(defineProps<ProtocolSectionProps>(), {
    submitting: false,
    labels: () => ({})
  })
  const copy = computed<FormValidationCopy>(() => ({ ...FORM_VALIDATION_COPY, ...props.labels }))

  /** The messages of the fields a save flagged; typing clears them. */
  const errors = defineModel<{ httpPorts: string }>('errors', { required: true })

  /** The entries of the form. */
  const form = defineModel<FormValidationService>('form', { required: true })

  const protocolUsageOptions = computed(() => [
    {
      value: 'http',
      label: copy.value.httpSupport,
      description: copy.value.httpSupportDescription
    },
    {
      value: 'https',
      label: copy.value.httpsSupport,
      description: copy.value.httpsSupportDescription
    },
    {
      value: 'http3',
      label: copy.value.http3Support,
      description: copy.value.http3SupportDescription
    }
  ])
  const httpPortOptions = computed(() => [
    { label: copy.value.defaultPort('80'), value: '80' },
    { label: '8080', value: '8080' },
    { label: '8008', value: '8008' }
  ])

  const portsLabel = (values: unknown[]) =>
    (values ?? [])
      .map(
        (value) => httpPortOptions.value.find((option) => option.value === value)?.label ?? value
      )
      .join(', ')
</script>

<template>
  <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
    <Subheader :title="copy.deliverySettings" />
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.protocolUsage"
            variant="stacked"
          >
            <div class="flex w-full min-w-0">
              <RadioGroup
                v-model="form.protocolUsage"
                variant="card"
                name="protocolUsage"
                :aria-label="copy.protocolUsage"
                :disabled="submitting"
              >
                <RadioGroup.Item
                  v-for="option in protocolUsageOptions"
                  :key="option.value"
                  :value="option.value"
                  :description="option.description"
                  >{{ option.label }}</RadioGroup.Item
                >
              </RadioGroup>
            </div>
          </SettingsRow>
          <SettingsRow
            :title="copy.httpPorts"
            required
            :description="copy.httpPortsDescription"
          >
            <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <MultiSelect
                  :options="httpPortOptions"
                  v-model="form.httpPorts"
                  size="large"
                  class="w-full"
                  :placeholder="copy.httpPortsPlaceholder"
                  required
                  :invalid="!!errors.httpPorts"
                  :display-value="portsLabel"
                  :disabled="submitting"
                  @update:model-value="errors.httpPorts = ''"
                >
                  <MultiSelect.Trigger
                    id="ev-httpPorts"
                    :aria-label="copy.httpPorts"
                    :aria-describedby="errors.httpPorts ? 'ev-httpPorts-error' : undefined"
                  />
                  <MultiSelect.Content />
                </MultiSelect>
                <FieldError
                  v-if="errors.httpPorts"
                  id="ev-httpPorts-error"
                  >{{ errors.httpPorts }}</FieldError
                >
              </div>
            </div>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </section>
</template>
