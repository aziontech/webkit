<script setup lang="ts">
  import { sampleRevocationListPem } from '../sample'
  import ViewRevocationLists from '../view-revocation-lists.vue'
</script>

<template>
  <ViewRevocationLists
    replace-key="7120334"
    :default-pem="sampleRevocationListPem"
  />
</template>
