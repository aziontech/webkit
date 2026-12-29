<script setup lang="ts">
  import DetailVersion from '../detail-version.vue'
  import { useSampleVersion } from '../sample-requests'

  const { page, removeItem } = useSampleVersion()
</script>

<template>
  <DetailVersion
    v-bind="page"
    @item-remove="removeItem"
  />
</template>
