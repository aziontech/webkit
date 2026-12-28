<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import { RouterView } from 'vue-router'

  import { navigation } from './navigation'
  import ShellConsole from './pages/shell-console.vue'
</script>

<template>
  <ConfigProvider>
    <ShellConsole
      :navigation="navigation"
      :account="{ name: 'Acme', email: 'jane@example.com' }"
      agent-href=""
    >
      <RouterView />
    </ShellConsole>
  </ConfigProvider>
</template>
