<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import LanguageSelect from '@aziontech/ui/language-select'
  import ThemeSwitcher from '@aziontech/ui/theme-switcher'

  import { LOCALES, messages } from '../lib/i18n'
  import { settings } from '../lib/settings'
  import DirectionToggle from './direction-toggle.vue'

  const t = messages
</script>

<template>
  <div class="hidden shrink-0 sm:block">
    <LanguageSelect
      v-model="settings.locale"
      variant="ghost"
      :options="LOCALES"
      :aria-label="t.language"
    />
  </div>
  <div class="hidden shrink-0 sm:block">
    <DirectionToggle />
  </div>
  <div class="hidden shrink-0 sm:block">
    <ThemeSwitcher
      v-model="settings.theme"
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
