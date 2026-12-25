<script setup lang="ts">
  import RevocationListDetail from '../parts/revocation-list-detail.vue'
  import { sampleRevocationListDetail } from '../sample'

  const now = new Date(Date.UTC(2026, 10, 18, 9))
</script>

<template>
  <RevocationListDetail
    :list="sampleRevocationListDetail"
    :now="now"
  />
</template>
