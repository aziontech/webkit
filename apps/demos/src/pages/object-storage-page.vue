<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import type { StorageBucket } from '../blocks/view-file-browser.buckets'
  import BucketList from '../blocks/view-file-browser-bucket-list.vue'
  import { bucketRows, buckets, createBucket, removeBucket } from '../lib/object-storage'

  const router = useRouter()
  const loading = ref(false)
  const deleting = ref(false)
  const rows = computed(() => (buckets.value.length ? bucketRows() : []))

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }

  const onCreate = () => {
    const name = `bucket-${buckets.value.length + 1}`
    createBucket(name)
    toast.success(`The bucket ${name} was created.`, { closable: true })
  }

  const onOpen = (_event: Event, bucket: StorageBucket) => {
    void router.push(`/app/object-storage/${encodeURIComponent(bucket.name)}`)
  }

  const onDelete = (_event: MouseEvent, bucket: StorageBucket) => {
    deleting.value = true
    setTimeout(() => {
      removeBucket(bucket.name)
      deleting.value = false
      toast.success(`The bucket ${bucket.name} was deleted.`, { closable: true })
    }, 600)
  }
</script>

<template>
  <BucketList
    :buckets="rows"
    :loading="loading"
    :deleting="deleting"
    buckets-href="/app/object-storage"
    @create="onCreate"
    @refresh="refresh"
    @retry="refresh"
    @open="onOpen"
    @delete="onDelete"
  />
</template>
