<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import ResourceNotFound from '../blocks/detail-resource-resource-not-found.vue'
  import { asyncSubmitServiceLabels } from '../blocks/state-async-submit.async-submit-run'
  import {
    sampleError,
    sampleFailedSteps,
    sampleRunningSteps
  } from '../blocks/state-async-submit.sample'
  import AsyncSubmit, { type AsyncSubmitStep } from '../blocks/state-async-submit.vue'
  import { useDemoState } from '../lib/demo-state'
  import { deployRun } from '../lib/deploy-run'
  import { findResource } from '../lib/store'

  const route = useRoute()
  const router = useRouter()
  const resource = computed(() => findResource(route.params.id))

  const breadcrumb = computed(() => [
    { label: 'Resources', href: '/console/resources' },
    ...(resource.value
      ? [
          { label: resource.value.name, href: `/console/resources/${resource.value.id}` },
          { label: 'Deploy' }
        ]
      : [{ label: 'Not found' }])
  ])

  const labels = computed(() =>
    asyncSubmitServiceLabels({ name: resource.value?.name ?? '', scope: 'acme' })
  )

  const { state, clear } = useDemoState()
  const status = computed(() => {
    const run = resource.value ? deployRun.statusOf(resource.value.id) : 'idle'
    return run === 'idle' && state.value === 'error' ? 'error' : run
  })

  const finishedSteps: AsyncSubmitStep[] = sampleRunningSteps.map((step) => ({
    ...step,
    status: 'success'
  }))

  const steps = computed<AsyncSubmitStep[]>(() => {
    if (status.value === 'running') return sampleRunningSteps
    if (status.value === 'error') return sampleFailedSteps
    if (status.value === 'success') return finishedSteps
    return []
  })

  const deployment = computed(() =>
    status.value === 'success' && resource.value
      ? { domain: resource.value.domain, attempts: 1 }
      : undefined
  )

  const deploy = () => {
    if (!resource.value) return
    const { id, name, domain } = resource.value
    deployRun.start({ id, name, domain, scope: 'acme' })
    if (state.value) clear()
  }

  const edit = () => {
    if (!resource.value) return
    const { id } = resource.value
    if (deployRun.statusOf(id) === 'idle') void router.push(`/console/resources/${id}/settings`)
    else deployRun.edit()
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <AsyncSubmit
    v-if="resource"
    :show-toasts="false"
    :labels="labels"
    :loading="status === 'running'"
    :error="status === 'error' ? sampleError : ''"
    :deployment="deployment"
    :steps="steps"
    @deploy="deploy"
    @redeploy="deploy"
    @edit="edit"
    @open-service="router.push(`/console/resources/${resource?.id}`)"
  />
  <ResourceNotFound
    v-else
    :name="String(route.params.id)"
    resources-href="/console/resources"
    :show-breadcrumb="false"
  />
</template>
