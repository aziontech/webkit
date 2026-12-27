<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import ColorSwatchPicker, {
    type ColorSwatchPickerOption
  } from '@aziontech/ui/color-swatch-picker'
  import CopyText from '@aziontech/ui/copy-text'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import InputGroup from '@aziontech/ui/input-group'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { GENERAL_COPY, type GeneralCopy } from './settings-general.general-copy'
  import type { GeneralSettings, GeneralSettingsErrors } from './settings-general.vue'

  const props = withDefaults(
    defineProps<{
      /** Locks the group's fields while the settings save. */
      saving: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<GeneralCopy>
    }>(),
    { labels: () => ({}) }
  )
  const form = defineModel<GeneralSettings>('form', { required: true })
  const errors = defineModel<GeneralSettingsErrors>('errors', { required: true })

  const copy = computed<GeneralCopy>(() => ({ ...GENERAL_COPY, ...props.labels }))
  const accents = computed<ColorSwatchPickerOption[]>(() => [
    { value: 'orange', label: copy.value.accentOrange, color: 'var(--chart-series-4)' },
    { value: 'lime', label: copy.value.accentLime, color: 'var(--chart-series-7)' },
    { value: 'teal', label: copy.value.accentTeal, color: 'var(--chart-series-2)' },
    { value: 'blue', label: copy.value.accentBlue, color: 'var(--chart-series-1)' },
    { value: 'violet', label: copy.value.accentViolet, color: 'var(--chart-series-3)' },
    { value: 'fuchsia', label: copy.value.accentFuchsia, color: 'var(--chart-series-8)' }
  ])
</script>

<template>
  <SettingsGroup
    :label="copy.organization"
    :hint="copy.organizationHint"
    anchor="organization"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.organizationName"
            required
            :description="copy.organizationNameDescription"
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <Input
                id="general-organizationName"
                v-model="form.organizationName"
                size="large"
                class="w-full"
                :aria-label="copy.organizationName"
                autocomplete="organization"
                required
                :invalid="!!errors.organizationName"
                :aria-describedby="
                  errors.organizationName ? 'general-organizationName-error' : undefined
                "
                :disabled="saving"
                @update:model-value="errors.organizationName = ''"
              />
              <FieldError
                v-if="errors.organizationName"
                id="general-organizationName-error"
                >{{ errors.organizationName }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            v-if="form.organizationId"
            :title="copy.organizationId"
            :description="copy.organizationIdDescription"
          >
            <CopyText
              :value="form.organizationId"
              :aria-label="copy.copyOrganizationId"
              data-testid="settings-general__organization-id"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.website"
            :description="copy.websiteDescription"
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <InputGroup
                dir="ltr"
                size="large"
                class="w-full"
                :invalid="!!errors.website"
                :disabled="saving"
              >
                <InputGroup.Addon>{{ copy.websiteProtocol }}</InputGroup.Addon>
                <InputGroup.Input
                  id="general-website"
                  v-model="form.website"
                  :aria-label="copy.website"
                  autocomplete="off"
                  inputmode="url"
                  :aria-describedby="errors.website ? 'general-website-error' : undefined"
                  @update:model-value="errors.website = ''"
                />
              </InputGroup>
              <FieldError
                v-if="errors.website"
                id="general-website-error"
                >{{ errors.website }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            :title="copy.accentColor"
            :description="copy.accentColorDescription"
          >
            <template #title>
              {{ copy.accentColor }}
              <Tag
                :label="copy.upgradeToPro"
                variant="accent"
                size="small"
              />
            </template>
            <ColorSwatchPicker
              v-model="form.accentColor"
              name="accentColor"
              :options="accents"
              :aria-label="copy.accentColor"
              :disabled="saving"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
