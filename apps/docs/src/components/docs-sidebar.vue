<script setup lang="ts">
  import Sidebar from '@aziontech/ui/sidebar-root'

  import SideNav from './side-nav.vue'

  defineProps<{ label: string }>()
</script>

<template>
  <Sidebar
    :aria-label="label"
    class="w-full"
  >
    <SideNav prerendered />
  </Sidebar>
</template>
