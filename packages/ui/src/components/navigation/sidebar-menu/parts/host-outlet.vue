<script setup lang="ts">
  defineOptions({
    name: 'SidebarMenuHostOutlet',
    inheritAttrs: false
  })

  export interface SidebarMenuHostOutletProps {
    /** Element the content moves into; while it is null the content renders in place. */
    to?: HTMLElement | null
  }

  withDefaults(defineProps<SidebarMenuHostOutletProps>(), {
    to: null
  })

  defineSlots<{
    default(): unknown
  }>()
</script>

<template>
  <Teleport
    v-if="to"
    :to="to"
  >
    <slot />
  </Teleport>
  <slot v-else />
</template>
