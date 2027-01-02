<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { sampleNow, samplePlaceholders, sampleResponses } from '../sample'
  import SettingsCannedResponses, {
    type CannedResponsesResponse
  } from '../settings-canned-responses.vue'

  const responses = ref<CannedResponsesResponse[]>(sampleResponses)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onRemove = (_event: Event, removed: CannedResponsesResponse) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      responses.value = responses.value.filter((response) => response.id !== removed.id)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <SettingsCannedResponses
    :responses="responses"
    :placeholders="samplePlaceholders"
    :now="sampleNow"
    :deleting="deleting"
    @remove="onRemove"
  />
</template>
