<script setup lang="ts">
  import { RouterView } from 'vue-router'

  import { sampleNavigation } from '../../blocks/shell-site.sample'
  import ShellSite from '../../blocks/shell-site.vue'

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
  <ShellSite :navigation="navigation">
    <RouterView />
  </ShellSite>
</template>
