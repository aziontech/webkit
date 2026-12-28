<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    sampleScopes,
    sampleSettings,
    sampleVariables
  } from '../blocks/create-deploy-template.sample'
  import CreateDeployTemplate from '../blocks/create-deploy-template.vue'
  import DeployForm, {
    type DeployFormSubmission
  } from '../blocks/create-deploy-template-deploy-form.vue'
  import {
    connectGithub,
    findRepository,
    findTemplate,
    githubAccounts,
    githubScope,
    repositoryToDeploy,
    templateToDeploy
  } from '../lib/create'
  import { useDemoState } from '../lib/demo-state'
  import { useDeployRun } from '../lib/deploy-run'
  import { useInAppLinks } from '../lib/in-app-links'
  import { useSettledLeave } from '../lib/leave'
  import { account, createResource } from '../lib/store'
  import NotFoundPage from './not-found-page.vue'

  const route = useRoute()
  const router = useRouter()
  const { leave } = useSettledLeave()
  const { state } = useDemoState()
  const { deploy } = useDeployRun()
  const connected = computed(() => githubAccounts.value.length > 0)
  const scope = computed(() => githubScope.value || 'jane-doe')
  const loading = computed(() => state.value === 'loading')

  const imported = computed(() => findRepository(route.params.repository))
  const template = computed(() => {
    if (imported.value) return repositoryToDeploy(imported.value, scope.value)
    const found = findTemplate(route.params.slug)
    return found ? templateToDeploy(found) : undefined
  })
  const repoName = computed(() => imported.value?.name ?? String(route.params.slug ?? ''))
  const crumb = computed(() => (imported.value ? 'Import from Git' : ''))
  const crumbHref = computed(() =>
    imported.value ? '/console/create' : '/console/marketplace/templates'
  )

  useInAppLinks()

  const toSettings = () => router.push('/console/settings')

  const toHub = () => router.push('/console/create')

  const onDeploy = (_event: Event, values: DeployFormSubmission) => {
    const resource = createResource({
      name: values.repoName,
      domain: `${values.repoName}.example.com`,
      dnssec: false
    })
    deploy({
      id: resource.id,
      name: resource.name,
      domain: resource.domain,
      scope: 'acme'
    })
    void leave(`/console/resources/${resource.id}/deploy`)
  }
</script>

<template>
  <NotFoundPage v-if="!template" />
  <DeployForm
    v-else-if="connected || loading"
    class="max-h-(--demo-viewport-height)"
    :template="template"
    :crumb="crumb"
    :crumb-href="crumbHref"
    home-href="/console"
    :account="account.name"
    :scopes="sampleScopes"
    :default-scope="scope"
    :settings="loading ? [] : sampleSettings"
    :variables="loading ? [] : sampleVariables"
    :default-repo-name="repoName"
    :loading="loading"
    @deploy="onDeploy"
    @account="toSettings"
    @back="leave('/console/create')"
    @browse="toHub"
  />
  <CreateDeployTemplate
    v-else
    class="max-h-(--demo-viewport-height)"
    home-href="/console"
    providers-href="/console/settings"
    :account="account.name"
    :template="template"
    :crumb="crumb"
    :crumb-href="crumbHref"
    @back="toHub"
    @browse="toHub"
    @account="toSettings"
    @connect="connectGithub"
    @skip-git="router.push('/console/resources/new')"
  />
</template>
