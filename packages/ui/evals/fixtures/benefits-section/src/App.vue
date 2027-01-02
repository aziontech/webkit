<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import { RouterView } from 'vue-router'

  import ShellSite from './pages/shell-site.vue'
</script>

<template>
  <ConfigProvider>
    <ShellSite>
      <RouterView />
    </ShellSite>
  </ConfigProvider>
</template>
