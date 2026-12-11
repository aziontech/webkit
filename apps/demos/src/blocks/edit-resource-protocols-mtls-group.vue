<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import MultiSelect from '@aziontech/ui/multi-select'
  import RadioGroup from '@aziontech/ui/radio-group'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { sampleMtlsModes as mtlsModes, sampleRevocationLists as revocationLists } from './edit-resource.sample'
  import { useProtocolsSettingsContext } from './edit-resource.use-protocols-settings'

  export interface ProtocolsMtlsGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProtocolsMtlsGroupProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    upload: []
  }>()

  const { form, saving, errors, armed, trustedCas, pickCa: choose } = useProtocolsSettingsContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const caLabel = (value: string) =>
    trustedCas.value.find((option) => option.value === value)?.label ?? String(value)
  const listLabel = (values: unknown[] | undefined) => (values ?? []).join(', ')

  const caQuery = ref('')
  const caMatches = computed(() => {
    const needle = caQuery.value.trim().toLowerCase()
    return needle
      ? trustedCas.value.filter((option) => option.label.includes(needle))
      : trustedCas.value
  })
  const pickCa = (value: string) => {
    if (value === '__upload__') {
      emit('upload')
      return
    }
    choose(value)
  }
</script>

<template>
  <SettingsGroup
    :label="copy.mtlsTitle"
    :hint="copy.mtlsHint"
    anchor="mutual-authentication"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <TransitionGroup enter-active-class="animate-content-enter motion-reduce:animate-none">
            <SettingsRow
              key="mtls"
              :title="copy.mtlsTitle"
              :description="copy.mtlsDescription"
              variant="compact"
            >
              <Switch
                v-model="form.mtls"
                :aria-label="copy.mtlsTitle"
                :readonly="saving"
                :disabled="!form.useHttps"
              />
              <FieldDescription v-if="!form.useHttps">{{ copy.mtlsNeedsHttps }}</FieldDescription>
            </SettingsRow>
            <SettingsRow
              v-if="armed"
              key="mtlsMode"
              :title="copy.mtlsModeTitle"
              :description="copy.mtlsModeDescription"
              variant="stacked"
              :depth="1"
            >
              <RadioGroup
                v-model="form.mtlsMode"
                variant="card"
                name="protocols-mtls-mode"
                :aria-label="copy.mtlsModeAria"
                :readonly="saving"
              >
                <RadioGroup.Item
                  v-for="option in mtlsModes"
                  :key="option.value"
                  :value="option.value"
                  :description="option.description"
                  >{{ option.label }}</RadioGroup.Item
                >
              </RadioGroup>
            </SettingsRow>
            <SettingsRow
              v-if="armed"
              key="trustedCa"
              :title="copy.trustedCaTitle"
              required
              :description="copy.trustedCaDescription"
              :depth="1"
            >
              <Select
                :model-value="form.trustedCa"
                size="large"
                class="w-full"
                :placeholder="copy.trustedCaPlaceholder"
                :display-value="caLabel"
                :readonly="saving"
                required
                :invalid="errors.trustedCa?.type === 'required'"
                @update:model-value="pickCa"
                @update:open="(open) => !open && (caQuery = '')"
              >
                <Select.Trigger
                  id="protocols-trustedCa"
                  :aria-label="copy.trustedCaTitle"
                  :aria-describedby="errors.trustedCa ? 'protocols-trustedCa-message' : undefined"
                />
                <Select.Content :no-match="copy.trustedCaNoMatch(caQuery)">
                  <template #search>
                    <Input
                      v-model="caQuery"
                      size="small"
                      :placeholder="copy.searchCertificates"
                      :aria-label="copy.searchCertificates"
                    >
                      <template #leading>
                        <i
                          class="az az-search"
                          aria-hidden="true"
                        />
                      </template>
                    </Input>
                  </template>
                  <Select.Group
                    v-if="caMatches.length"
                    :label="copy.trustedCasGroup"
                  >
                    <Select.Item
                      v-for="option in caMatches"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                      <template #tag>
                        <span class="text-body-xs text-(--text-muted)">{{ option.expires }}</span>
                      </template>
                    </Select.Item>
                  </Select.Group>
                  <template #footer>
                    <Select.Item
                      value="__upload__"
                      class="w-full"
                    >
                      <span class="flex items-center gap-(--spacing-xs)">
                        <i
                          class="az az-upload"
                          aria-hidden="true"
                        />
                        {{ copy.uploadCertificate }}
                      </span>
                    </Select.Item>
                  </template>
                </Select.Content>
              </Select>
              <FieldError
                v-if="errors.trustedCa"
                id="protocols-trustedCa-message"
                >{{ errors.trustedCa.message }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              v-if="armed"
              key="crl"
              :title="copy.crlTitle"
              :description="copy.crlDescription"
              :depth="1"
            >
              <MultiSelect
                :options="revocationLists"
                v-model="form.crl"
                size="large"
                class="w-full"
                :placeholder="copy.crlPlaceholder"
                :display-value="listLabel"
                :readonly="saving"
              >
                <MultiSelect.Trigger
                  id="protocols-crl"
                  :aria-label="copy.crlTitle"
                />
                <MultiSelect.Content />
              </MultiSelect>
            </SettingsRow>
          </TransitionGroup>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
