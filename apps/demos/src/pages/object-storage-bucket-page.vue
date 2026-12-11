<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'

  import { sampleFolders, sampleStorageName } from '../blocks/view-file-browser.sample'
  import ViewFileBrowser, {
    type FileBrowserEntry,
    type FileBrowserMove,
    type FileBrowserNewFolder,
    type FileBrowserTransfer,
    type FileBrowserTransferOperation,
    type FileBrowserUpload
  } from '../blocks/view-file-browser.vue'
  import { account } from '../lib/navigation'

  const route = useRoute()
  const bucket = computed(() => String(route.params.bucket ?? '') || sampleStorageName)

  const folders = ref<Record<string, FileBrowserEntry[]>>(
    Object.fromEntries(
      Object.entries(sampleFolders).map(([key, entries]) => [
        key,
        entries.map((entry) => ({ ...entry }))
      ])
    )
  )
  const path = ref('')
  const selectedKeys = ref<string[]>([])
  const loading = ref(false)
  const creatingFolder = ref(false)
  const transfers = ref<FileBrowserTransfer[]>([])
  const transferOperation = ref<FileBrowserTransferOperation>('upload')
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  watch(bucket, () => {
    path.value = ''
    selectedKeys.value = []
    transfers.value = []
  })

  const entries = computed(() => folders.value[path.value] ?? [])
  const destinations = computed(() => Object.keys(folders.value).filter(Boolean))

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const fileEntry = (file: File): FileBrowserEntry => ({
    name: file.name,
    kind: 'file',
    bytes: file.size,
    modifiedAt: new Date().toISOString(),
    editor: account.name
  })

  const addEntries = (folder: string, added: FileBrowserEntry[]) => {
    const names = new Set(added.map((entry) => entry.name))
    folders.value = {
      ...folders.value,
      [folder]: [
        ...(folders.value[folder] ?? []).filter((entry) => !names.has(entry.name)),
        ...added
      ]
    }
  }

  const removeEntries = (folder: string, removed: FileBrowserEntry[]) => {
    const names = new Set(removed.map((entry) => entry.name))
    folders.value = {
      ...folders.value,
      [folder]: (folders.value[folder] ?? []).filter((entry) => !names.has(entry.name))
    }
  }

  const finishTransfers = (ids: string[]) => {
    transfers.value = transfers.value.map((item) =>
      ids.includes(item.id) && item.status !== 'canceled'
        ? { ...item, status: 'success', progress: 100 }
        : item
    )
  }

  const onOpen = (_event: Event, entry: FileBrowserEntry) => {
    if (entry.kind === 'file') toast.info('Previewing files is not part of this mock.')
  }

  const onDelete = (_event: Event, entry: FileBrowserEntry) => {
    removeEntries(path.value, [entry])
    selectedKeys.value = selectedKeys.value.filter((key) => key !== entry.name)
    toast.success(`${entry.name} deleted.`, { closable: true })
  }

  const onUpload = (_event: Event, { files, path: target }: FileBrowserUpload) => {
    const started = files.map((file, index): FileBrowserTransfer => ({
      id: `upload-${Date.now()}-${index}`,
      name: file.name,
      size: file.size,
      status: 'running',
      progress: 40,
      target
    }))
    transferOperation.value = 'upload'
    transfers.value = started
    setTimeout(() => {
      finishTransfers(started.map((item) => item.id))
      addEntries(target, files.map(fileEntry))
    }, 1200)
  }

  const onCreateFolder = (_event: Event, { name, path: parent }: FileBrowserNewFolder) => {
    creatingFolder.value = true
    setTimeout(() => {
      addEntries(parent, [{ name: `${name}/`, kind: 'folder' }])
      folders.value = { ...folders.value, [`${parent}${name}/`]: [] }
      creatingFolder.value = false
      toast.success(`Folder ${name} created.`, { closable: true })
    }, 600)
  }

  const onMove = (_event: Event, { entries: moved, destination }: FileBrowserMove) => {
    const from = path.value
    const started = moved.map((entry, index): FileBrowserTransfer => ({
      id: `move-${Date.now()}-${index}`,
      name: entry.name,
      size: entry.bytes,
      status: 'running',
      progress: 40,
      target: destination
    }))
    transferOperation.value = 'move'
    transfers.value = started
    setTimeout(() => {
      removeEntries(from, moved)
      addEntries(destination, moved)
      selectedKeys.value = []
      finishTransfers(started.map((item) => item.id))
    }, 900)
  }

  const onCancelTransfer = (_event: MouseEvent, id?: string) => {
    transfers.value = transfers.value.map((item) =>
      !id || item.id === id
        ? item.status === 'success'
          ? item
          : { ...item, status: 'canceled' }
        : item
    )
  }

  const onRetryTransfer = (_event: MouseEvent, id?: string) => {
    const ids = transfers.value.filter((item) => !id || item.id === id).map((item) => item.id)
    transfers.value = transfers.value.map((item) =>
      ids.includes(item.id) && item.status !== 'success'
        ? { ...item, status: 'running', progress: 40 }
        : item
    )
    setTimeout(() => finishTransfers(ids), 900)
  }
</script>

<template>
  <ViewFileBrowser
    v-model:path="path"
    v-model:selected-keys="selectedKeys"
    :storage-name="bucket"
    :entries="entries"
    :destinations="destinations"
    :loading="loading"
    :transfers="transfers"
    :transfer-operation="transferOperation"
    :creating-folder="creatingFolder"
    movable
    @open="onOpen"
    @download="(_event, entry) => toast.info(`Downloading ${entry.name} is not part of this mock.`)"
    @delete="onDelete"
    @upload="onUpload"
    @create-folder="onCreateFolder"
    @move="onMove"
    @refresh="refresh"
    @retry="refresh"
    @cancel-transfer="onCancelTransfer"
    @retry-transfer="onRetryTransfer"
    @close-transfer="transfers = []"
  />
</template>
