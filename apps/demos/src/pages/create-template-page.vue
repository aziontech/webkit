<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import CreateDeployTemplate from '../blocks/create-deploy-template.vue'
  import DeployForm from '../blocks/create-deploy-template-deploy-form.vue'
  import { findRepository, findTemplate, repositoryToDeploy, templateToDeploy } from '../lib/create'

  const route = useRoute()
  const router = useRouter()
  const connected = ref(false)

  const imported = computed(() => findRepository(route.params.repository))
  const template = computed(() => {
    if (imported.value) return repositoryToDeploy(imported.value)
    const found = findTemplate(route.params.slug)
    return found ? templateToDeploy(found) : undefined
  })
  const repoName = computed(() => imported.value?.name ?? String(route.params.slug ?? ''))
  const crumb = computed(() => (imported.value ? 'Import from Git' : ''))

  const toHub = () => router.push('/app/create')
</script>

<template>
  <DeployForm
    v-if="connected"
    class="max-h-(--demo-viewport-height)"
    :template="template"
    :crumb="crumb"
    default-scope="jane-doe"
    :default-repo-name="repoName"
  />
  <CreateDeployTemplate
    v-else
    class="max-h-(--demo-viewport-height)"
    :template="template"
    :crumb="crumb"
    @back="toHub"
    @browse="toHub"
    @connect="connected = true"
    @skip-git="router.push('/app/resources/new')"
  />
</template>
