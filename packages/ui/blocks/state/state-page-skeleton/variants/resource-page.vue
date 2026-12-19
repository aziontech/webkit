<script setup lang="ts">
  import { PAGE_SKELETON_COPY } from '../page-skeleton-copy'
  import ResourcePageSkeleton from '../parts/resource-page-skeleton.vue'
</script>

<template>
  <ResourcePageSkeleton :label="PAGE_SKELETON_COPY.loadingResource" />
</template>
