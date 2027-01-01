<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { toast } from '@aziontech/ui/toast'
  import { onScopeDispose, ref } from 'vue'

  import ApplicationBuildPage from '../parts/application-build-page.vue'
  import { RESOURCE_COPY as copy } from '../resource-copy'
  import {
    buildApplication,
    buildApplicationDeployments,
    buildApplicationVersions,
    buildToken
  } from '../sample'

  const emit = defineEmits<{
    /** An item of the … menu on the tabs line was picked, `copy-url`, `logs` or `metrics`. */
    'application-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    /** New version was pressed on the Versions tab. */
    'add-version': [event: MouseEvent]
  }>()

  const RUN_TOAST = 'application-build-deploy'
  const tab = ref('overview')
  const saving = ref(false)
  const deploying = ref(false)
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  let runTimer: ReturnType<typeof setTimeout> | undefined

  const onSave = () => {
    saving.value = true
    saveTimer = setTimeout(() => {
      saving.value = false
      toast.success(copy.buildSettingsSaved)
    }, 800)
  }

  const onDeploy = (source: string) => {
    deploying.value = true
    toast.loading(copy.deployingToast(buildApplication.name), {
      id: RUN_TOAST,
      description: copy.deployingToastDescription
    })
    clearTimeout(runTimer)
    runTimer = setTimeout(() => {
      deploying.value = false
      toast.success(copy.liveToast(buildApplication.name), {
        id: RUN_TOAST,
        description: copy.liveToastBuilt(source),
        duration: 0,
        closable: true,
        actions: [
          { label: copy.edit, onClick: () => (tab.value = 'build') },
          { label: copy.redeploy, onClick: () => onDeploy(source) }
        ]
      })
    }, 1500)
  }

  onScopeDispose(() => {
    clearTimeout(saveTimer)
    clearTimeout(runTimer)
    toast.dismiss(RUN_TOAST)
  })

  const logsHref = `/real-time-events?${new URLSearchParams({ application: buildApplication.name, period: '15m' })}`
  const metricsHref = `/real-time-metrics?${new URLSearchParams({ product: 'applications', application: buildApplication.name })}`
</script>

<template>
  <ApplicationBuildPage
    :application="buildApplication"
    :logs-href="logsHref"
    :metrics-href="metricsHref"
    :versions="buildApplicationVersions"
    :deployments="buildApplicationDeployments"
    :token="buildToken"
    v-model:tab="tab"
    :saving="saving"
    :deploying="deploying"
    @save="onSave"
    @deploy="(_event, source) => onDeploy(source)"
    @application-action="(event, value) => emit('application-action', event, value)"
    @add-version="(event) => emit('add-version', event)"
  />
</template>
