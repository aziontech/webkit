<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleAccounts } from '../blocks/create-hub.sample'
  import CreateHub, { type CreateHubAccount } from '../blocks/create-hub.vue'

  const router = useRouter()
  const accounts = ref<CreateHubAccount[]>([])

  const onAddAccount = () => {
    toast.info('GitHub did not open.', {
      description: 'Adding a second account is not part of this demo.'
    })
  }

  const onUpload = (files: File[]) => {
    const count = files.length === 1 ? '1 file' : `${files.length} files`
    toast.info(`${count} picked.`, {
      description: 'Uploading a project is not part of this demo. Import a repository instead.'
    })
  }
</script>

<template>
  <CreateHub
    class="*:max-h-(--demo-viewport-height)"
    home-href="/console"
    :accounts="accounts"
    @back="router.push('/console')"
    @connect="accounts = sampleAccounts"
    @add-account="onAddAccount"
    @import="(_event, repository) => router.push(`/console/create/import/${repository.name}`)"
    @upload="(_event, files) => onUpload(files)"
  />
</template>
