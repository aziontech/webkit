<script setup lang="ts">
  import { ref } from 'vue'

  import PageContact from '../../blocks/page-contact.vue'

  const SEND_MS = 600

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
    :loading="loading"
    :submitted="submitted"
    @submit="send"
  />
</template>
