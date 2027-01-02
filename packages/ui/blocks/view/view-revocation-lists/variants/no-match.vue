<script setup lang="ts">
  import { sampleReferenceTime, sampleRevocationLists } from '../sample'
  import ViewRevocationLists from '../view-revocation-lists.vue'

  const now = new Date(sampleReferenceTime)
</script>

<template>
  <ViewRevocationLists
    :revocation-lists="sampleRevocationLists"
    :now="now"
    default-text="vendors"
  />
</template>
