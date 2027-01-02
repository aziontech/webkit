<script setup lang="ts">
  import PageHome from '../../blocks/page-home.vue'
  import { azionHomePage } from '../../lib/azion-home'
  import { withSitePaths } from '../../lib/site-links'

  const page = withSitePaths(azionHomePage)
</script>

<template>
  <PageHome :page="page" />
</template>
