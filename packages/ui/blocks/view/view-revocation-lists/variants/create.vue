<script setup lang="ts">
  import { sampleRevocationListPem } from '../sample'
  import ViewRevocationLists from '../view-revocation-lists.vue'
</script>

<template>
  <ViewRevocationLists
    :create-open="true"
    :default-pem="sampleRevocationListPem"
  />
</template>
