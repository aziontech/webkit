<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import ResourceBuildPage from '../parts/resource-build-page.vue'
  import { buildRepository, buildToken, sampleResource } from '../sample'

  const emit = defineEmits<{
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
</script>

<template>
  <ResourceBuildPage
    :name="sampleResource.name"
    :framework="sampleResource.framework"
    :repository="buildRepository"
    :token="buildToken"
    :connected="connected"
    :saving="saving"
    :disconnecting="disconnecting"
    providers-href="https://example.com/settings/integrations"
    @save="save"
    @deploy="(event) => emit('deploy', event)"
    @connect="onConnect"
    @disconnect="onDisconnect"
  />
</template>
