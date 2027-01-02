<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import RadioGroup from '@aziontech/ui/radio-group'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { optionLabel } from './edit-resource.option-label'
  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { deployableMtlsModes } from './edit-resource.resource-options'
  import { useDeployableSettingsContext } from './edit-resource.use-deployable-settings'

  export interface DeployableMtlsGroupProps {
    /** The trusted CA certificates of the account. */
    trustedCas: SelectOptionItem[]
    /** The certificate revocation lists of the account. */
    revocationLists: SelectOptionItem[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployableMtlsGroupProps>(), {
    labels: () => ({})
  })

  const { form, saving, armed, missing } = useDeployableSettingsContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const mtlsModeOptions = computed(() => deployableMtlsModes(copy.value))

  const certificateName = (value: string) => (value ? optionLabel(props.trustedCas)(value) : '')
  const crlLabel = (values: string[]) => values.map(optionLabel(props.revocationLists)).join(', ')
</script>

<template>
  <SettingsGroup
    :label="copy.mtlsTitle"
    :hint="copy.deployableMtlsDescription"
    anchor="mutual-authentication"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.mtlsTitle"
            :description="copy.deployableMtlsDescription"
            variant="compact"
          >
            <Switch
              v-model="form.mtls.enabled"
              :aria-label="copy.mtlsTitle"
              :readonly="saving"
              :disabled="!form.protocols.useHttps"
            />
          </SettingsRow>
          <SettingsRow
            v-if="armed"
            key="mtls-mode"
            :title="copy.mtlsModeTitle"
            :description="copy.deployableMtlsModeDescription"
            variant="stacked"
          >
            <RadioGroup
              v-model="form.mtls.mode"
              variant="card"
              name="mtls-mode"
              :aria-label="copy.mtlsModeAria"
              :readonly="saving"
            >
              <RadioGroup.Item
                v-for="option in mtlsModeOptions"
                :key="option.value"
                :value="option.value"
                :description="option.description"
                >{{ option.label }}</RadioGroup.Item
              >
            </RadioGroup>
          </SettingsRow>
          <SettingsRow
            v-if="armed"
            key="mtls-certificate"
            :title="copy.trustedCaTitle"
            required
            :description="copy.deployableTrustedCaDescription"
          >
            <Select
              :options="trustedCas"
              v-model="form.mtls.certificate"
              size="large"
              class="w-full"
              :placeholder="copy.deployableTrustedCaPlaceholder"
              :readonly="saving"
              required
              :invalid="missing.includes('certificate')"
              :display-value="certificateName"
            >
              <Select.Trigger
                class="w-full"
                :aria-label="copy.trustedCaTitle"
                :aria-describedby="
                  missing.includes('certificate') ? 'mtls-certificate-message' : undefined
                "
              />
              <Select.Content />
            </Select>
            <FieldError
              v-if="missing.includes('certificate')"
              id="mtls-certificate-message"
              >{{ copy.deployableTrustedCaRequired }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            v-if="armed"
            key="mtls-crl"
            :title="copy.deployableCrlTitle"
            :description="copy.deployableCrlDescription"
          >
            <MultiSelect
              :options="revocationLists"
              v-model="form.mtls.crl"
              size="large"
              class="w-full"
              :placeholder="copy.deployableCrlPlaceholder"
              :readonly="saving"
              :display-value="crlLabel"
            >
              <MultiSelect.Trigger :aria-label="copy.deployableCrlTitle" />
              <MultiSelect.Content />
            </MultiSelect>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
