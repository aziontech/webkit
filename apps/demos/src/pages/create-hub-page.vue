<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleAccounts } from '../blocks/create-hub.sample'
  import CreateHub, { type CreateHubTemplate } from '../blocks/create-hub.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useInAppLinks } from '../lib/in-app-links'
  import { useMockRequest } from '../lib/mock-request'

  const router = useRouter()
  useInAppLinks()

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const connected = ref(false)
  const accounts = computed(() => (connected.value || state.value ? sampleAccounts : []))
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'GitHub did not answer.' : ''
  )

  const templateHref = (template: CreateHubTemplate) => `/console/create/templates/${template.slug}`

  const onRetry = () => {
    connected.value = true
    refresh(clear)
  }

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
    back-href="/console"
    home-href="/console"
    :accounts="accounts"
    :repositories="state === 'empty' ? [] : undefined"
    :loading="loading"
    :error="error"
    :template-href="templateHref"
    @connect="connected = true"
    @retry="onRetry"
    @add-account="onAddAccount"
    @import="(_event, repository) => router.push(`/console/create/import/${repository.name}`)"
    @upload="(_event, files) => onUpload(files)"
  />
</template>
