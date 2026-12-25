<script setup lang="ts">
  import { sampleProductPage } from '../../blocks/page-product.sample'
  import PageProduct from '../../blocks/page-product.vue'
  import { withSitePaths } from '../../lib/site-links'

  const page = withSitePaths(sampleProductPage)
</script>

<template>
  <PageProduct :page="page" />
</template>
