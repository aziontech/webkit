<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleContactPage } from '../../blocks/page-contact.sample'
  import PageContact from '../../blocks/page-contact.vue'
  import { withSitePaths } from '../../lib/site-links'

  const SEND_MS = 600

  const page = withSitePaths(sampleContactPage)

  const loading = ref(false)
  const submitted = ref(false)

  const send = () => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      submitted.value = true
    }, SEND_MS)
  }
</script>

<template>
  <PageContact
    :page="page"
    :loading="loading"
    :submitted="submitted"
    @submit="send"
  />
</template>
