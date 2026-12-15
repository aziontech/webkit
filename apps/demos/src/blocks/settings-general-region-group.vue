<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import LanguageSelect from '@aziontech/ui/language-select'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { GENERAL_COPY, type GeneralCopy } from './settings-general.general-copy'
  import type { GeneralSettings } from './settings-general.vue'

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

  const copy = computed<GeneralCopy>(() => ({ ...GENERAL_COPY, ...props.labels }))
  const timezones = computed<SelectOptionItem[]>(() => [
    { label: copy.value.timezoneUtc, value: 'UTC' },
    { label: copy.value.timezoneLosAngeles, value: 'America/Los_Angeles' },
    { label: copy.value.timezoneChicago, value: 'America/Chicago' },
    { label: copy.value.timezoneNewYork, value: 'America/New_York' },
    { label: copy.value.timezoneSaoPaulo, value: 'America/Sao_Paulo' },
    { label: copy.value.timezoneLondon, value: 'Europe/London' },
    { label: copy.value.timezoneBerlin, value: 'Europe/Berlin' },
    { label: copy.value.timezoneKolkata, value: 'Asia/Kolkata' },
    { label: copy.value.timezoneSingapore, value: 'Asia/Singapore' },
    { label: copy.value.timezoneTokyo, value: 'Asia/Tokyo' },
    { label: copy.value.timezoneSydney, value: 'Australia/Sydney' }
  ])
  const dateFormats = computed<SelectOptionItem[]>(() => [
    { label: copy.value.dateFormatMonthDayYear, value: 'month-day-year' },
    { label: copy.value.dateFormatDayMonthYear, value: 'day-month-year' },
    { label: copy.value.dateFormatYearMonthDay, value: 'year-month-day' }
  ])
  const weekStarts = computed<SelectOptionItem[]>(() => [
    { label: copy.value.sunday, value: 'sunday' },
    { label: copy.value.monday, value: 'monday' },
    { label: copy.value.saturday, value: 'saturday' }
  ])
  const labelOf = (list: SelectOptionItem[]) => (value: string) =>
    list.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <SettingsGroup
    :label="copy.languageAndRegion"
    :hint="copy.languageAndRegionHint"
    anchor="language-and-region"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.language"
            :description="copy.languageDescription"
          >
            <LanguageSelect
              id="general-language"
              v-model="form.language"
              size="large"
              class="w-full"
              :aria-label="copy.language"
              :disabled="saving"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.timezone"
            :description="copy.timezoneDescription"
          >
            <Select
              v-model="form.timezone"
              :options="timezones"
              size="large"
              class="w-full"
              :disabled="saving"
              :display-value="labelOf(timezones)"
            >
              <Select.Trigger
                id="general-timezone"
                class="w-full"
                :aria-label="copy.timezone"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            :title="copy.dateFormat"
            :description="copy.dateFormatDescription"
          >
            <Select
              v-model="form.dateFormat"
              :options="dateFormats"
              size="large"
              class="w-full"
              :disabled="saving"
              :display-value="labelOf(dateFormats)"
            >
              <Select.Trigger
                id="general-dateFormat"
                class="w-full"
                :aria-label="copy.dateFormat"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            :title="copy.weekStart"
            :description="copy.weekStartDescription"
          >
            <Select
              v-model="form.weekStart"
              :options="weekStarts"
              size="large"
              class="w-full"
              :disabled="saving"
              :display-value="labelOf(weekStarts)"
            >
              <Select.Trigger
                id="general-weekStart"
                class="w-full"
                :aria-label="copy.weekStart"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
