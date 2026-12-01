<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import { provide } from 'vue'

  import { PAGE_MESSAGES, pageMessages } from '../lib/i18n'
  import { settings } from '../lib/settings'

  const props = withDefaults(defineProps<{ active?: boolean }>(), { active: true })

  defineSlots<{ default(): unknown }>()

  provide(
    PAGE_MESSAGES,
    pageMessages(() => props.active)
  )
</script>

<template>
  <ConfigProvider
    :locale="active ? 'en' : ''"
    :dir="settings.dir"
    class="contents"
    :data-docs-english-only="active || null"
  >
    <slot />
  </ConfigProvider>
</template>
