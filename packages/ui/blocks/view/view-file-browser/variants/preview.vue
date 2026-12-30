<script setup lang="ts">
  import { computed, onScopeDispose, ref } from 'vue'

  import { sampleDestinations, sampleFolders, sampleStorageName } from '../sample'
  import ViewFileBrowser, { type FileBrowserEntry } from '../view-file-browser.vue'

  const path = ref('')
  const folders = ref<Record<string, FileBrowserEntry[]>>({ ...sampleFolders })
  const entries = computed(() => folders.value[path.value] ?? [])
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: Event, removed: FileBrowserEntry) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      folders.value[path.value] = entries.value.filter((entry) => entry.name !== removed.name)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))

  const eventsHref = `/real-time-events?${new URLSearchParams({ bucket: sampleStorageName, period: '15m' })}`
</script>

<template>
  <ViewFileBrowser
    v-model:path="path"
    :storage-name="sampleStorageName"
    :events-href="eventsHref"
    :entries="entries"
    :destinations="sampleDestinations"
    :deleting="deleting"
    @delete="onDelete"
  />
</template>
