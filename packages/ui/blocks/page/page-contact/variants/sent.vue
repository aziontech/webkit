<script setup lang="ts">
  import PageContact from '../page-contact.vue'
  import { sampleContactPage } from '../sample'
</script>

<template>
  <PageContact
    :page="sampleContactPage"
    submitted
  />
</template>
