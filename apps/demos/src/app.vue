<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ShortcutsDialog from '@aziontech/ui/shortcuts-dialog'
  import { Toaster } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import DemoBar from './components/demo-bar.vue'
  import { announcement } from './lib/pages'
  import { catalogs, settings } from './lib/settings'

  const route = useRoute()
  const focused = computed(() => route.meta.shell === 'focused')
</script>

<template>
  <ConfigProvider
    :locale="settings.locale"
    :catalogs="catalogs"
    :dir="settings.dir"
    :keyboard-shortcuts="settings.shortcuts"
    class="min-h-dvh"
  >
    <RouterView />
    <ShortcutsDialog v-if="focused" />
    <DemoBar />
    <div class="relative overflow-hidden">
      <p
        class="sr-only"
        aria-live="polite"
      >
        {{ announcement }}
      </p>
    </div>
    <Toaster position="bottom-end" />
  </ConfigProvider>
</template>
