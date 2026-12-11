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
    type FileBrowserUpload
  } from '../blocks/view-file-browser.vue'
  import { addEntry, findBucket, removeEntry } from '../lib/object-storage'

  const route = useRoute()
  const path = ref('')
  const loading = ref(false)
  let folderCount = 0

  const bucket = computed(() => findBucket(route.params.bucket))
  const entries = computed(() => bucket.value?.folders[path.value] ?? [])
  const destinations = computed(() => Object.keys(bucket.value?.folders ?? {}).filter(Boolean))

  watch(
    () => route.params.bucket,
    () => {
      path.value = ''
    }
  )

  const breadcrumb = computed(() => [
    { label: 'Object Storage', href: '/app/object-storage' },
    { label: bucket.value?.name ?? 'Not found' }
  ])

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }

  const onUpload = (_event: Event, { files, path: target }: FileBrowserUpload) => {
    if (!bucket.value) return
    for (const file of files) {
      addEntry(bucket.value, target, {
        name: file.name,
        kind: 'file',
        bytes: file.size,
        modifiedAt: new Date().toISOString(),
        editor: 'Amy Chen'
      })
    }
    toast.success(`${files.length} ${files.length === 1 ? 'file was' : 'files were'} uploaded.`, {
      closable: true
    })
  }

  const onAddFolder = () => {
    if (!bucket.value) return
    folderCount += 1
    const name = `new-folder-${folderCount}/`
    addEntry(bucket.value, path.value, { name, kind: 'folder' })
    toast.success(`The folder ${name} was added.`, { closable: true })
  }

  const onDelete = (_event: Event, entry: FileBrowserEntry) => {
    if (!bucket.value) return
    removeEntry(bucket.value, path.value, entry.name)
    toast.success(`${entry.name} was deleted.`, { closable: true })
  }

  const onMove = (_event: Event, { entries: moved, destination }: FileBrowserMove) => {
    if (!bucket.value) return
    for (const entry of moved) {
      removeEntry(bucket.value, path.value, entry.name)
      addEntry(bucket.value, destination, entry)
    }
    toast.success(`${moved.length} moved to ${destination || 'the bucket root'}.`, {
      closable: true
    })
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <ViewFileBrowser
    v-if="bucket"
    v-model:path="path"
    :storage-name="bucket.name"
    :entries="entries"
    :destinations="destinations"
    :loading="loading"
    movable
    @refresh="refresh"
    @retry="refresh"
    @upload="onUpload"
    @add-folder="onAddFolder"
    @delete="onDelete"
    @move="onMove"
    @download="(_event, entry) => toast.info(`${entry.name} was downloaded.`)"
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
        href="/app/object-storage"
      />
    </template>
  </StateErrorPage>
</template>
