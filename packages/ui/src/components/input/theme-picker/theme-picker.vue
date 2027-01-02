<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useFieldControl } from '../../../composables/use-field-control'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import RadioGroup from '../radio-group/radio-group.vue'
  import type { ThemeSwitcherValue } from '../theme-switcher/theme-switcher.vue'
  import ThemePickerCard from './parts/theme-picker-card.vue'

  defineOptions({
    name: 'ThemePicker',
    inheritAttrs: false
  })

  /** The theme mode, the same union ThemeSwitcher takes, so one app value binds both. */
  export type ThemePickerValue = ThemeSwitcherValue

  export interface ThemePickerProps {
    /** Form field name shared by the three radios; the chosen mode submits under it. Empty uses a generated name. */
    name?: string
    /** Disables the three cards and applies the disabled look. */
    disabled?: boolean
    /** Accessible name of the group when no Field label names it. Empty uses the locale catalog (Theme). */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<ThemePickerProps>(), {
    name: '',
    disabled: false,
    ariaLabel: ''
  })

  const model = defineModel<ThemePickerValue>({ default: 'system' })

  const attrs = useAttrs()
  const field = useFieldControl()
  const { t } = useTranslate({ themePicker: en.themePicker })

  const testId = computed(() =>
    typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : 'theme-picker'
  )
  const groupLabel = computed(() => {
    if (props.ariaLabel) return props.ariaLabel
    const named =
      (typeof attrs['aria-labelledby'] === 'string' ? attrs['aria-labelledby'] : '') ||
      field.labelledBy.value
    return named ? undefined : t('themePicker.label')
  })

  const MODES = [
    { value: 'light', key: 'themePicker.light' },
    { value: 'dark', key: 'themePicker.dark' },
    { value: 'system', key: 'themePicker.system' }
  ] as const

  const chosen = computed({
    get: () => model.value,
    set: (next: string | undefined) => {
      if (next === 'light' || next === 'dark' || next === 'system') model.value = next
    }
  })
</script>

<template>
  <RadioGroup
    v-bind="$attrs"
    v-model="chosen"
    data-slot="theme-picker"
    orientation="horizontal"
    variant="card"
    :name="name"
    :disabled="disabled"
    :aria-label="groupLabel"
    :data-testid="testId"
  >
    <ThemePickerCard
      v-for="mode in MODES"
      :key="mode.value"
      :value="mode.value"
      :label="t(mode.key)"
    />
  </RadioGroup>
</template>
