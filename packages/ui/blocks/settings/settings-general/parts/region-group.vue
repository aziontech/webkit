<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import LanguageSelect from '@aziontech/ui/language-select'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'

  import type { GeneralSettings } from '../settings-general.vue'

  defineProps<{ saving: boolean }>()
  const form = defineModel<GeneralSettings>('form', { required: true })

  const timezones: SelectOptionItem[] = [
    { label: 'Coordinated Universal Time (UTC)', value: 'UTC' },
    { label: 'Pacific Time (Los Angeles)', value: 'America/Los_Angeles' },
    { label: 'Central Time (Chicago)', value: 'America/Chicago' },
    { label: 'Eastern Time (New York)', value: 'America/New_York' },
    { label: 'Brasília Time (São Paulo)', value: 'America/Sao_Paulo' },
    { label: 'Greenwich Mean Time (London)', value: 'Europe/London' },
    { label: 'Central European Time (Berlin)', value: 'Europe/Berlin' },
    { label: 'India Standard Time (Kolkata)', value: 'Asia/Kolkata' },
    { label: 'Singapore Time (Singapore)', value: 'Asia/Singapore' },
    { label: 'Japan Standard Time (Tokyo)', value: 'Asia/Tokyo' },
    { label: 'Australian Eastern Time (Sydney)', value: 'Australia/Sydney' }
  ]
  const dateFormats: SelectOptionItem[] = [
    { label: 'MM/DD/YYYY (12/31/2026)', value: 'month-day-year' },
    { label: 'DD/MM/YYYY (31/12/2026)', value: 'day-month-year' },
    { label: 'YYYY-MM-DD (2026-12-31)', value: 'year-month-day' }
  ]
  const weekStarts: SelectOptionItem[] = [
    { label: 'Sunday', value: 'sunday' },
    { label: 'Monday', value: 'monday' },
    { label: 'Saturday', value: 'saturday' }
  ]
  const labelOf = (list: SelectOptionItem[]) => (value: string) =>
    list.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <SettingsGroup
    label="Language and region"
    hint="How the console reads and writes times and dates for this organization."
    anchor="language-and-region"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Language"
            description="The language of the console interface."
          >
            <LanguageSelect
              id="general-language"
              v-model="form.language"
              size="large"
              class="w-full"
              aria-label="Language"
              :disabled="saving"
            />
          </SettingsRow>
          <SettingsRow
            title="Time zone"
            description="Times in lists, logs and charts are shown in this zone."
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
                aria-label="Time zone"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            title="Date format"
            description="How dates are written across the console."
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
                aria-label="Date format"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            title="Week starts on"
            description="The first day of the week in calendars and date pickers."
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
                aria-label="Week starts on"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
