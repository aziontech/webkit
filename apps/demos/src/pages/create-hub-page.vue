<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleAccounts } from '../blocks/create-hub.sample'
  import CreateHub, { type CreateHubAccount } from '../blocks/create-hub.vue'

  const router = useRouter()
  const accounts = ref<CreateHubAccount[]>([])
</script>

<template>
  <CreateHub
    class="*:max-h-(--demo-viewport-height)"
    :accounts="accounts"
    @connect="accounts = sampleAccounts"
    @import="(_event, repository) => router.push(`/app/create/import/${repository.name}`)"
  />
</template>
