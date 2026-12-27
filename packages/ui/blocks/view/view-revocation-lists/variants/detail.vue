<script setup lang="ts">
  import RevocationListDetail from '../parts/revocation-list-detail.vue'
  import { sampleReferenceTime, sampleRevocationListDetail } from '../sample'

  const now = new Date(sampleReferenceTime)
</script>

<template>
  <RevocationListDetail
    :list="sampleRevocationListDetail"
    :now="now"
  />
</template>
