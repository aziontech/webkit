<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import ResourceBuildPage from '../parts/resource-build-page.vue'

  const emit = defineEmits<{
    /** Deploy was pressed in the page header. */
    deploy: [event: MouseEvent]
    /** Disconnect was pressed on the connected repository. */
    disconnect: [event: MouseEvent]
  }>()

  const saving = ref(false)
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  const save = () => {
    saving.value = true
    saveTimer = setTimeout(() => {
      saving.value = false
    }, 800)
  }
  onScopeDispose(() => clearTimeout(saveTimer))
</script>

<template>
  <ResourceBuildPage
    connected
    :saving="saving"
    @save="save"
    @deploy="(event) => emit('deploy', event)"
    @disconnect="(event) => emit('disconnect', event)"
  />
</template>
