<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import ResourceBuildPage from '../parts/resource-build-page.vue'
  import { buildRepository, buildToken, sampleResource } from '../sample'

  const emit = defineEmits<{
    /** Deploy was pressed in the page header. */
    deploy: [event: MouseEvent]
    /** Continue with GitHub was pressed on the connect card. */
    connect: [event: MouseEvent]
    /** Disconnect was pressed on the connected repository. */
    disconnect: [event: MouseEvent]
  }>()

  const connected = ref(false)
  const saving = ref(false)
  let saveTimer: ReturnType<typeof setTimeout> | undefined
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
    connected.value = false
    emit('disconnect', event)
  }
  onScopeDispose(() => clearTimeout(saveTimer))
</script>

<template>
  <ResourceBuildPage
    :name="sampleResource.name"
    :framework="sampleResource.framework"
    :repository="buildRepository"
    :token="buildToken"
    :connected="connected"
    :saving="saving"
    providers-href="https://example.com/settings/integrations"
    @save="save"
    @deploy="(event) => emit('deploy', event)"
    @connect="onConnect"
    @disconnect="onDisconnect"
  />
</template>
