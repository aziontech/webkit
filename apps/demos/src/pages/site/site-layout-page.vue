<script setup lang="ts">
  import { RouterView, useRoute } from 'vue-router'

  import { sampleFooter, sampleNavigation } from '../../blocks/shell-site.sample'
  import ShellSite from '../../blocks/shell-site.vue'
  import { useInAppLinks } from '../../lib/in-app-links'
  import { withSitePaths } from '../../lib/site-links'

  const route = useRoute()

  const navigation = withSitePaths({
    ...sampleNavigation,
    links: [
      { label: 'Pricing', href: 'https://www.azion.com/en/pricing/' },
      { label: 'Blog', href: 'https://www.azion.com/en/blog/' }
    ]
  })

  const footer = withSitePaths(sampleFooter)

  useInAppLinks()
</script>

<template>
  <div class="pb-(--demo-bar-height)">
    <ShellSite
      :navigation="navigation"
      :footer="footer"
      :nav-overlay="route.name === 'site-azion-home'"
    >
      <RouterView />
    </ShellSite>
  </div>
</template>
