<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import ThemeSwitcher from '@aziontech/ui/theme-switcher'
  import { computed } from 'vue'

  import { useInteractive } from '../composables/use-interactive'
  import { messages } from '../lib/i18n'
  import { settings, type ThemeSetting } from '../lib/settings'
  import DirectionToggle from './direction-toggle.vue'

  const t = messages
  const interactive = useInteractive()
  const theme = computed<ThemeSetting>({
    get: () => (interactive.value ? settings.theme : 'system'),
    set: (value) => {
      settings.theme = value
    }
  })
</script>

<template>
  <div class="hidden shrink-0 sm:block">
    <DirectionToggle />
  </div>
  <div class="hidden shrink-0 sm:block">
    <ThemeSwitcher
      v-model="theme"
      :aria-label="t.theme"
    />
  </div>
  <IconButton
    icon="az az-github"
    variant="outline"
    size="medium"
    :aria-label="`${t.github} ${t.newTab}`"
    href="https://github.com/aziontech/webkit"
    target="_blank"
    class="hidden shrink-0 sm:inline-flex"
  />
</template>
