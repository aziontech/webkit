<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { computed, onScopeDispose, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'

  import StateErrorPage from '../blocks/state-error-page.vue'
  import ViewFileBrowser, {
    type FileBrowserEntry,
    type FileBrowserMove,
    type FileBrowserNewFolder,
    type FileBrowserTransfer,
    type FileBrowserTransferOperation,
    type FileBrowserUpload
  } from '../blocks/view-file-browser.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { addEntry, addFile, downloadEntry, findBucket, removeEntry } from '../lib/object-storage'
  import { account } from '../lib/store'

  const route = useRoute()
  const path = ref('')
  const selectedKeys = ref<string[]>([])
  const creatingFolder = ref(false)
  const transfers = ref<FileBrowserTransfer[]>([])
  const transferOperation = ref<FileBrowserTransferOperation>('upload')
  const { loading, run: refresh } = useMockRequest(600)
  const timers = new Set<ReturnType<typeof setTimeout>>()

  const later = (run: () => void, delay: number) => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, delay)
    timers.add(timer)
  }
  onScopeDispose(() => timers.forEach(clearTimeout))

  const bucket = computed(() => findBucket(route.params.bucket))
  const entries = computed(() => bucket.value?.folders[path.value] ?? [])
  const destinations = computed(() => Object.keys(bucket.value?.folders ?? {}).filter(Boolean))

  watch(
    () => route.params.bucket,
    () => {
      path.value = ''
      selectedKeys.value = []
      transfers.value = []
    }
  )

  const breadcrumb = computed(() => [
    { label: 'Object Storage', href: '/console/object-storage' },
    { label: bucket.value?.name ?? 'Not found' }
  ])

  const finishTransfers = (ids: string[]) => {
    transfers.value = transfers.value.map((item) =>
      ids.includes(item.id) && item.status !== 'canceled'
        ? { ...item, status: 'success', progress: 100 }
        : item
    )
  }

  const settled = (id: string) =>
    transfers.value.find((item) => item.id === id)?.status === 'success'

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
    later(() => {
      finishTransfers(started.map((item) => item.id))
      const current = bucket.value
      if (!current) return
      files.forEach((file, index) => {
        if (settled(started[index]?.id ?? '')) addFile(current, target, file, account.name)
      })
    }, 1200)
  }

  const onCreateFolder = (_event: Event, { name, path: parent }: FileBrowserNewFolder) => {
    creatingFolder.value = true
    later(() => {
      if (bucket.value) addEntry(bucket.value, parent, { name: `${name}/`, kind: 'folder' })
      creatingFolder.value = false
      toast.success(`Folder ${name} created.`, { closable: true })
    }, 600)
  }

  const onDelete = (_event: Event, entry: FileBrowserEntry) => {
    if (!bucket.value) return
    removeEntry(bucket.value, path.value, entry.name)
    selectedKeys.value = selectedKeys.value.filter((key) => key !== entry.name)
    toast.success(`${entry.name} deleted.`, { closable: true })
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
    later(() => {
      const current = bucket.value
      if (current)
        for (const entry of moved) {
          removeEntry(current, from, entry.name)
          addEntry(current, destination, entry)
        }
      selectedKeys.value = []
      finishTransfers(started.map((item) => item.id))
    }, 900)
  }

  const onCancelTransfer = (_event: MouseEvent, id?: string) => {
    transfers.value = transfers.value.map((item) =>
      (!id || item.id === id) && item.status !== 'success' ? { ...item, status: 'canceled' } : item
    )
  }

  const onRetryTransfer = (_event: MouseEvent, id?: string) => {
    const ids = transfers.value.filter((item) => !id || item.id === id).map((item) => item.id)
    transfers.value = transfers.value.map((item) =>
      ids.includes(item.id) && item.status !== 'success'
        ? { ...item, status: 'running', progress: 40 }
        : item
    )
    later(() => finishTransfers(ids), 900)
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <ViewFileBrowser
    v-if="bucket"
    v-model:path="path"
    v-model:selected-keys="selectedKeys"
    :storage-name="bucket.name"
    :entries="entries"
    :destinations="destinations"
    :loading="loading"
    :transfers="transfers"
    :transfer-operation="transferOperation"
    :creating-folder="creatingFolder"
    movable
    @refresh="refresh()"
    @retry="refresh()"
    @upload="onUpload"
    @create-folder="onCreateFolder"
    @delete="onDelete"
    @move="onMove"
    @cancel-transfer="onCancelTransfer"
    @retry-transfer="onRetryTransfer"
    @close-transfer="transfers = []"
    @download="
      (_event, entry) => toast.success(`${downloadEntry(entry)} downloaded.`, { closable: true })
    "
  />
  <StateErrorPage
    v-else
    :code="404"
    error-code="BUCKET_NOT_FOUND"
    :labels="{ heading: () => 'Bucket not found' }"
    :title="`No bucket matches ${String(route.params.bucket)}`"
    description="It may have been deleted, or the link may be out of date."
  >
    <template #actions>
      <Button
        label="Back to Object Storage"
        variant="secondary"
        size="medium"
        icon="az az-arrow-left"
        href="/console/object-storage"
      />
    </template>
  </StateErrorPage>
</template>
