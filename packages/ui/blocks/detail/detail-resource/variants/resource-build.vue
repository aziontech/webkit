<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { onScopeDispose, ref } from 'vue'

  import ResourceBuildPage from '../parts/resource-build-page.vue'
  import { buildRepository, buildToken, sampleResource } from '../sample'

  const emit = defineEmits<{
    /** An item of the … menu on the tabs line was picked, `copy-url`, `logs` or `metrics`. */
    'resource-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    /** Deploy was pressed in the page header. */
    deploy: [event: MouseEvent]
    /** Continue with GitHub was pressed on the connect card. */
    connect: [event: MouseEvent]
    /** The disconnect was confirmed in its dialog. */
    disconnect: [event: MouseEvent]
  }>()

  const connected = ref(false)
  const saving = ref(false)
  const disconnecting = ref(false)
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  let disconnectTimer: ReturnType<typeof setTimeout> | undefined
  const save = () => {
    saving.value = true
    saveTimer = setTimeout(() => {
      saving.value = false
    }, 800)
  }
  const onConnect = (event: MouseEvent) => {
    connected.value = true
    emit('connect', event)
  }
  const onDisconnect = (event: MouseEvent) => {
    emit('disconnect', event)
    disconnecting.value = true
    disconnectTimer = setTimeout(() => {
      connected.value = false
      disconnecting.value = false
    }, 700)
  }
  onScopeDispose(() => {
    clearTimeout(saveTimer)
    clearTimeout(disconnectTimer)
  })

  const logsHref = `/real-time-events?${new URLSearchParams({ workload: sampleResource.name, period: '15m' })}`
  const metricsHref = `/real-time-metrics?${new URLSearchParams({ product: 'applications', workload: sampleResource.name })}`
</script>

<template>
  <ResourceBuildPage
    :name="sampleResource.name"
    :domain="sampleResource.domain"
    :logs-href="logsHref"
    :metrics-href="metricsHref"
    :framework="sampleResource.framework"
    :repository="buildRepository"
    :token="buildToken"
    :connected="connected"
    :saving="saving"
    :disconnecting="disconnecting"
    providers-href="https://example.com/settings/integrations"
    @resource-action="(event, value) => emit('resource-action', event, value)"
    @save="save"
    @deploy="(event) => emit('deploy', event)"
    @connect="onConnect"
    @disconnect="onDisconnect"
  />
</template>
