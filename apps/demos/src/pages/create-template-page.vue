<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import CreateDeployTemplate from '../blocks/create-deploy-template.vue'
  import DeployForm, {
    type DeployFormSubmission
  } from '../blocks/create-deploy-template-deploy-form.vue'
  import { findRepository, findTemplate, repositoryToDeploy, templateToDeploy } from '../lib/create'
  import { useDemoState } from '../lib/demo-state'
  import { deployRun } from '../lib/deploy-run'
  import { createResource } from '../lib/store'

  const route = useRoute()
  const router = useRouter()
  const { state } = useDemoState()
  const connected = ref(false)
  const loading = computed(() => state.value === 'loading')

  const imported = computed(() => findRepository(route.params.repository))
  const template = computed(() => {
    if (imported.value) return repositoryToDeploy(imported.value)
    const found = findTemplate(route.params.slug)
    return found ? templateToDeploy(found) : undefined
  })
  const repoName = computed(() => imported.value?.name ?? String(route.params.slug ?? ''))
  const crumb = computed(() => (imported.value ? 'Import from Git' : ''))

  const toHub = () => router.push('/console/create')

  const onDeploy = (_event: Event, values: DeployFormSubmission) => {
    const resource = createResource({
      name: values.repoName,
      domain: `${values.repoName}.example.com`,
      dnssec: false
    })
    deployRun.start({ id: resource.id, name: resource.name, domain: resource.domain })
    router.push(`/console/resources/${resource.id}/deploy`)
  }
</script>

<template>
  <DeployForm
    v-if="connected || loading"
    class="max-h-(--demo-viewport-height)"
    :template="template"
    :crumb="crumb"
    default-scope="jane-doe"
    :default-repo-name="repoName"
    :loading="loading"
    @deploy="onDeploy"
    @back="toHub"
    @browse="toHub"
  />
  <CreateDeployTemplate
    v-else
    class="max-h-(--demo-viewport-height)"
    home-href="/console"
    :template="template"
    :crumb="crumb"
    @back="toHub"
    @browse="toHub"
    @connect="connected = true"
    @skip-git="router.push('/console/resources/new')"
  />
</template>
