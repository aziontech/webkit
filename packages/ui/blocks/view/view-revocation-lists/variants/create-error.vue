<script setup lang="ts">
  import { sampleRevocationListPem } from '../sample'
  import ViewRevocationLists from '../view-revocation-lists.vue'
</script>

<template>
  <ViewRevocationLists
    :create-open="true"
    :default-pem="sampleRevocationListPem"
    save-error="The revocation list could not be saved. Try again in a few minutes."
  />
</template>
