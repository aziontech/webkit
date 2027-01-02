<script setup lang="ts">
  import { sampleReferenceTime, sampleRevocationListPem, sampleRevocationLists } from '../sample'
  import ViewRevocationLists from '../view-revocation-lists.vue'

  const now = new Date(sampleReferenceTime)
</script>

<template>
  <ViewRevocationLists
    :revocation-lists="sampleRevocationLists"
    :now="now"
    :create-open="true"
    :default-pem="sampleRevocationListPem"
    save-error="The revocation list could not be saved. Try again in a few minutes."
  />
</template>
