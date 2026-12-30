<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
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
  import { eventsOf } from '../lib/observe'
  import { account } from '../lib/store'

  const route = useRoute()
  const path = ref('')
  const selectedKeys = ref<string[]>([])
  const creatingFolder = ref(false)
  const transfers = ref<FileBrowserTransfer[]>([])
  const transferOperation = ref<FileBrowserTransferOperation>('upload')
  const { loading, run: refresh } = useMockRequest(600)

  const bucket = computed(() => findBucket(route.params.bucket))
  const entries = computed(() => bucket.value?.folders[path.value] ?? [])
  const destinations = computed(() => Object.keys(bucket.value?.folders ?? {}).filter(Boolean))

  watch(
    () => route.params.bucket,
    () => {
      path.value = ''
      selectedKeys.value = []
      finishTransfers([...applyTransfer.keys()])
      transfers.value = []
    }
  )

  const breadcrumb = computed(() => [
    { label: 'Object Storage', href: '/console/object-storage' },
    { label: bucket.value?.name ?? 'Not found' }
  ])

  const applyTransfer = new Map<string, () => void>()

  const finishTransfers = (ids: string[]) => {
    const finished = new Set(
      transfers.value
        .filter((item) => ids.includes(item.id) && item.status === 'running')
        .map((item) => item.id)
    )
    for (const id of finished) applyTransfer.get(id)?.()
    transfers.value = transfers.value.map((item) =>
      finished.has(item.id) ? { ...item, status: 'success', progress: 100 } : item
    )
  }

  const startTransfers = (
    operation: FileBrowserTransferOperation,
    items: { name: string; size?: number; apply: () => void }[],
    target: string,
    delay: number
  ) => {
    finishTransfers([...applyTransfer.keys()])
    applyTransfer.clear()
    transferOperation.value = operation
    transfers.value = items.map(({ name, size, apply }, index): FileBrowserTransfer => {
      const id = `${operation}-${Date.now()}-${index}`
      applyTransfer.set(id, apply)
      return { id, name, size, status: 'running', progress: 40, target }
    })
    const ids = [...applyTransfer.keys()]
    setTimeout(() => finishTransfers(ids), delay)
  }

  const onUpload = (_event: Event, { files, path: target }: FileBrowserUpload) => {
    const current = bucket.value
    if (!current) return
    startTransfers(
      'upload',
      files.map((file) => ({
        name: file.name,
        size: file.size,
        apply: () => addFile(current, target, file, account.name)
      })),
      target,
      1200
    )
  }

  const onCreateFolder = (_event: Event, { name, path: parent }: FileBrowserNewFolder) => {
    const current = bucket.value
    if (!current) return
    creatingFolder.value = true
    setTimeout(() => {
      addEntry(current, parent, { name: `${name}/`, kind: 'folder' })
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
    const current = bucket.value
    if (!current) return
    const from = path.value
    startTransfers(
      'move',
      moved.map((entry) => ({
        name: entry.name,
        size: entry.bytes,
        apply: () => {
          removeEntry(current, from, entry.name)
          addEntry(current, destination, entry)
          selectedKeys.value = selectedKeys.value.filter((key) => key !== entry.name)
        }
      })),
      destination,
      900
    )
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
    setTimeout(() => finishTransfers(ids), 900)
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <ViewFileBrowser
    v-if="bucket"
    v-model:path="path"
    v-model:selected-keys="selectedKeys"
    :storage-name="bucket.name"
    :events-href="eventsOf('bucket', bucket.name)"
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
