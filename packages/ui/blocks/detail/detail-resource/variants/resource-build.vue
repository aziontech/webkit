<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import ResourceBuildPage from '../parts/resource-build-page.vue'

  const emit = defineEmits<{
    /** Deploy was pressed in the page header. */
    deploy: [event: MouseEvent]
    /** Continue with GitHub was pressed on the connect card. */
    connect: [event: MouseEvent]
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
    :saving="saving"
    providers-href="https://example.com/settings/integrations"
    @save="save"
    @deploy="(event) => emit('deploy', event)"
    @connect="(event) => emit('connect', event)"
  />
</template>
