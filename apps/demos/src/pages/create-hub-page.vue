<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import CreateHub, { type CreateHubTemplate } from '../blocks/create-hub.vue'
  import { useInAppLinks } from '../lib/in-app-links'
  import { account } from '../lib/navigation'

  const router = useRouter()
  const loading = ref(false)
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  useInAppLinks()

  const templateHref = (template: CreateHubTemplate) => `/app/create/templates/${template.slug}`

  const onRetry = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(retryTimer)
    retryTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onUpload = (_event: Event, files: File[]) =>
    toast.info(
      `Uploading ${files.length === 1 ? '1 file' : `${files.length} files`} is not part of this mock.`
    )
</script>

<template>
  <CreateHub
    :loading="loading"
    :account-name="account.name"
    :account-src="account.src"
    back-href="/app/home"
    home-href="/app/home"
    :template-href="templateHref"
    @connect="router.push('/app/marketplace/templates')"
    @import="router.push('/app/create/import')"
    @upload="onUpload"
    @retry="onRetry"
  />
</template>
