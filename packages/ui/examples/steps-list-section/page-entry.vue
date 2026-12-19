<script setup lang="ts">
  import SitePage, { type SitePageSection } from '@aziontech/ui/site-page'

  import entry from './site-careers.json'

  const sections: SitePageSection[] = [entry]
</script>

<template>
  <SitePage :sections="sections" />
</template>
