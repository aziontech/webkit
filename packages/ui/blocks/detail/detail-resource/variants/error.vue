<script setup lang="ts">
  import DetailResource from '../detail-resource.vue'
</script>

<template>
  <DetailResource
    :error="{
      status: 503,
      detail: 'Check your connection and try again.'
    }"
  />
</template>
