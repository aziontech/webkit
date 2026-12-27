<script setup lang="ts">
  import DetailInvocations from '../detail-invocations.vue'
  import { sampleFunction, sampleInvocations } from '../sample'
</script>

<template>
  <DetailInvocations
    :function-detail="sampleFunction"
    :invocations="sampleInvocations"
  />
</template>
