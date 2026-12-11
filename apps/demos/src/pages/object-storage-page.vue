<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import ViewFileBrowser, { type FileBrowserEntry } from '../blocks/view-file-browser.vue'
  import { bucketEntries, buckets, createBucket, removeBucket } from '../lib/object-storage'

  const router = useRouter()
  const path = ref('')
  const loading = ref(false)
  const entries = computed(() => (buckets.value.length ? bucketEntries() : []))

  watch(path, (next) => {
    const bucket = next.split('/')[0]
    if (bucket) void router.push(`/app/object-storage/${bucket}`)
  })

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }

  const onAddBucket = () => {
    const name = `bucket-${buckets.value.length + 1}`
    createBucket(name)
    toast.success(`The bucket ${name} was created.`, { closable: true })
  }

  const onDelete = (_event: Event, entry: FileBrowserEntry) => {
    const name = entry.name.replace(/\/$/, '')
    removeBucket(name)
    toast.success(`The bucket ${name} was deleted.`, { closable: true })
  }
</script>

<template>
  <ViewFileBrowser
    v-model:path="path"
    storage-name="Object Storage"
    :entries="entries"
    :loading="loading"
    :labels="{ addFolder: 'Add bucket' }"
    @refresh="refresh"
    @retry="refresh"
    @add-folder="onAddBucket"
    @upload="toast.info('Open a bucket to upload files into it.')"
    @delete="onDelete"
  />
</template>
