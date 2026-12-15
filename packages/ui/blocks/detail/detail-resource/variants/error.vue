<script setup lang="ts">
  import DetailResource from '../detail-resource.vue'
</script>

<template>
  <DetailResource
    :error="{
      status: 503,
      detail: 'Couldn\'t load the resource. Check your connection and retry.'
    }"
  />
</template>
