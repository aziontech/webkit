<script setup lang="ts">
  import { sampleHomePage } from '../../blocks/page-home.sample'
  import PageHome from '../../blocks/page-home.vue'
  import { withSitePaths } from '../../lib/site-links'

  const page = withSitePaths(sampleHomePage)
</script>

<template>
  <PageHome :page="page" />
</template>
