<script setup lang="ts">
  import { RouterView, useRoute } from 'vue-router'

  import { sampleNavigation } from '../../blocks/shell-site.sample'
  import ShellSite from '../../blocks/shell-site.vue'

  const route = useRoute()

  const navigation = {
    ...sampleNavigation,
    home: '/site',
    links: [
      { label: 'Pricing', href: '/site/pricing' },
      { label: 'Blog', href: '/site/blog' }
    ],
    contact: { label: 'Contact', href: '/site/contact' }
  }
</script>

<template>
  <ShellSite
    :navigation="navigation"
    :nav-overlay="route.name === 'site-azion-home'"
  >
    <RouterView />
  </ShellSite>
</template>
