<script setup lang="ts">
  import { sampleReferenceTime, sampleRevocationListPem, sampleRevocationLists } from '../sample'
  import ViewRevocationLists from '../view-revocation-lists.vue'

  const now = new Date(sampleReferenceTime)
</script>

<template>
  <ViewRevocationLists
    :revocation-lists="sampleRevocationLists"
    :now="now"
    replace-key="7120334"
    :default-pem="sampleRevocationListPem"
  />
</template>
