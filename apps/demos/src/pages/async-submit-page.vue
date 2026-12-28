<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import ResourceNotFound from '../blocks/detail-resource-resource-not-found.vue'
  import {
    sampleError,
    sampleFailedSteps,
    sampleRunningSteps
  } from '../blocks/state-async-submit.sample'
  import AsyncSubmit, { type AsyncSubmitStep } from '../blocks/state-async-submit.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useDeployRun } from '../lib/deploy-run'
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

  const service = computed(() => ({ name: resource.value?.name ?? '', scope: 'acme' }))

  const { deploy: startDeploy, runOf } = useDeployRun()
  const run = computed(() => (resource.value ? runOf(resource.value.id) : undefined))

  const { state, clear } = useDemoState()
  const status = computed(() => run.value?.status ?? (state.value === 'error' ? 'failed' : 'idle'))

  const finishedSteps: AsyncSubmitStep[] = sampleRunningSteps.map((step) => ({
    ...step,
    status: 'success'
  }))

  const steps = computed<AsyncSubmitStep[]>(() => {
    if (status.value === 'running') return sampleRunningSteps
    if (status.value === 'failed') return sampleFailedSteps
    if (status.value === 'succeeded') return finishedSteps
    return []
  })

  const deployment = computed(() =>
    run.value?.status === 'succeeded' && resource.value
      ? { domain: resource.value.domain, attempts: run.value.attempt }
      : undefined
  )

  const deploy = () => {
    if (!resource.value) return
    const { id, name, domain } = resource.value
    startDeploy({ id, name, domain, scope: 'acme' })
    if (state.value) clear()
  }

  const edit = () => {
    if (!resource.value) return
    if (run.value) toast.dismiss(run.value.id)
    void router.push(`/console/resources/${resource.value.id}/settings`)
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <AsyncSubmit
    v-if="resource"
    :show-toasts="false"
    :service="service"
    :loading="status === 'running'"
    :error="status === 'failed' ? sampleError : ''"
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
