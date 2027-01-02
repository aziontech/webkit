<script setup lang="ts">
  import ThemeSwitcher, { type ThemeSwitcherValue } from '@aziontech/ui/theme-switcher'
  import { computed } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    { labels: () => ({}) }
  )

  const theme = defineModel<ThemeSwitcherValue>({ default: 'system' })

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))
</script>

<template>
  <div
    data-slot="theme-row"
    class="flex h-(--height-row-md) min-h-(--height-row-md) items-center gap-(--spacing-xs) px-(--spacing-sm)"
  >
    <span class="flex-1 truncate text-start text-label-sm text-(--text-default)">
      {{ copy.theme }}
    </span>
    <ThemeSwitcher
      v-model="theme"
      size="small"
      :aria-label="copy.theme"
      @keydown.left.right.up.down.home.end.enter.space.stop
    />
  </div>
</template>
