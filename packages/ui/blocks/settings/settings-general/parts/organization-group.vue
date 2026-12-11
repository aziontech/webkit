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

  import type { GeneralSettings, GeneralSettingsErrors } from '../settings-general.vue'

  defineProps<{ saving: boolean }>()
  const form = defineModel<GeneralSettings>('form', { required: true })
  const errors = defineModel<GeneralSettingsErrors>('errors', { required: true })

  const accents: ColorSwatchPickerOption[] = [
    { value: 'orange', label: 'Orange', color: 'var(--chart-series-4)' },
    { value: 'lime', label: 'Lime', color: 'var(--chart-series-7)' },
    { value: 'teal', label: 'Teal', color: 'var(--chart-series-2)' },
    { value: 'blue', label: 'Blue', color: 'var(--chart-series-1)' },
    { value: 'violet', label: 'Violet', color: 'var(--chart-series-3)' },
    { value: 'fuchsia', label: 'Fuchsia', color: 'var(--chart-series-8)' }
  ]
</script>

<template>
  <SettingsGroup
    label="Organization"
    hint="How this organization is identified across the console."
    anchor="organization"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Organization name"
            required
            description="Shown in the organization switcher, on invoices and in invitations."
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <Input
                id="general-organizationName"
                v-model="form.organizationName"
                size="large"
                class="w-full"
                aria-label="Organization name"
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
            title="Organization ID"
            description="Can't be changed. Use it in API calls and support tickets."
          >
            <CopyText
              :value="form.organizationId"
              aria-label="Copy organization ID"
              data-testid="settings-general__organization-id"
            />
          </SettingsRow>
          <SettingsRow
            title="Website"
            description="The public site of the organization. Optional."
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <InputGroup
                dir="ltr"
                size="large"
                class="w-full"
                :invalid="!!errors.website"
                :disabled="saving"
              >
                <InputGroup.Addon>https://</InputGroup.Addon>
                <InputGroup.Input
                  id="general-website"
                  v-model="form.website"
                  aria-label="Website"
                  autocomplete="url"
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
            title="Accent color"
            description="Marks this organization in the switcher, so it stands apart from the others you belong to."
          >
            <template #title>
              Accent color
              <Tag
                label="Upgrade to Pro"
                variant="accent"
                size="small"
              />
            </template>
            <ColorSwatchPicker
              v-model="form.accentColor"
              name="accentColor"
              :options="accents"
              aria-label="Accent color"
              :disabled="saving"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
