<script setup lang="ts">
  import ThemeSwitcher, { type ThemeSwitcherValue } from '@aziontech/ui/theme-switcher'

  export interface ThemeRowProps {
    /** The row's label, also the switcher's accessible name. */
    label?: string
  }

  withDefaults(defineProps<ThemeRowProps>(), {
    label: 'Theme'
  })

  const theme = defineModel<ThemeSwitcherValue>({ default: 'system' })
</script>

<template>
  <div
    data-slot="theme-row"
    class="flex h-8 min-h-8 items-center gap-(--spacing-xs) px-(--spacing-sm) pointer-coarse:min-h-11"
  >
    <span class="flex-1 truncate text-start text-label-sm text-(--text-default)">
      {{ label }}
    </span>
    <ThemeSwitcher
      v-model="theme"
      size="small"
      :aria-label="label"
      @keydown.left.right.up.down.home.end.enter.space.stop
    />
  </div>
</template>
