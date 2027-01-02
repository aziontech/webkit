<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleAccounts, sampleNow, sampleTemplates } from '../blocks/create-hub.sample'
  import CreateHub, { type CreateHubTemplate } from '../blocks/create-hub.vue'
  import {
    addGithubAccount,
    connectGithub,
    githubAccounts,
    githubScope,
    pickedFiles,
    repositoriesOf
  } from '../lib/create'
  import { useDemoState } from '../lib/demo-state'
  import { useInAppLinks } from '../lib/in-app-links'
  import { useMockRequest } from '../lib/mock-request'
  import { account } from '../lib/store'

  const router = useRouter()
  useInAppLinks()

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const accounts = computed(() => (state.value ? sampleAccounts : githubAccounts.value))
  const repositories = computed(() =>
    state.value === 'empty' || error.value ? [] : repositoriesOf(githubScope.value)
  )
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'GitHub did not answer.' : ''
  )

  const templateHref = (template: CreateHubTemplate) => `/console/create/templates/${template.slug}`

  const onRetry = () => {
    connectGithub()
    refresh(clear)
  }

  const onAddAccount = () => {
    const added = addGithubAccount()
    if (added)
      toast.success(`${added.label} connected.`, {
        description: 'Select it to see its repositories.',
        closable: true
      })
    else toast.info('Every GitHub account you have is connected.', { closable: true })
  }

  const onUpload = (files: File[]) => {
    pickedFiles.value = files
    router.push('/console/states/project-intake')
  }
</script>

<template>
  <CreateHub
    v-model:scope="githubScope"
    class="*:max-h-(--demo-viewport-height)"
    back-href="/console"
    home-href="/console"
    :accounts="accounts"
    :repositories="repositories"
    :templates="sampleTemplates"
    :now="sampleNow"
    projects-href="/console/create/import"
    :account-name="account.name"
    :loading="loading"
    :error="error"
    :template-href="templateHref"
    @account="router.push('/console/settings')"
    @connect="connectGithub"
    @retry="onRetry"
    @add-account="onAddAccount"
    @import="(_event, repository) => router.push(`/console/create/import/${repository.name}`)"
    @upload="(_event, files) => onUpload(files)"
  />
</template>
