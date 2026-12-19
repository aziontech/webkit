<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { safeHref } from '../../../utils/safe-href'
  import NavigationMenuTrigger from './navigation-menu-trigger.vue'

  defineOptions({ name: 'NavigationMenuLink', inheritAttrs: false })

  export interface NavigationMenuLinkProps {
    /** Destination URL of the link. */
    href?: string
    /** Marks the link as the current page. */
    active?: boolean
    /** Closes the menu when the link is clicked. */
    closeOnClick?: boolean
  }

  withDefaults(defineProps<NavigationMenuLinkProps>(), {
    href: '',
    active: false,
    closeOnClick: false
  })

  defineSlots<{ default(): unknown }>()

  const attrs = useAttrs()

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'navigation-menu-link'
  )
</script>

<template>
  <NavigationMenuTrigger
    data-slot="navigation-menu-link"
    v-bind="$attrs"
    :data-testid="testId"
    :href="safeHref(href) ?? undefined"
    :active="active"
    :close-on-click="closeOnClick"
  >
    <slot />
  </NavigationMenuTrigger>
</template>
