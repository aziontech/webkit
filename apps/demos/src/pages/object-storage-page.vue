<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import type { StorageBucket } from '../blocks/view-file-browser.buckets'
  import BucketList from '../blocks/view-file-browser-bucket-list.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { bucketRows, createBucket, nextBucketName, removeBucket } from '../lib/object-storage'
  import { eventsOf } from '../lib/observe'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(600)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const deleting = ref(false)
  const rows = computed(() =>
    ['loading', 'empty', 'error'].includes(state.value) ? [] : bucketRows()
  )

  const onCreate = () => {
    const name = nextBucketName()
    createBucket(name)
    if (state.value) clear()
    toast.success(`Bucket ${name} created.`, { closable: true })
  }

  const onOpen = (_event: Event, bucket: StorageBucket) => {
    void router.push(`/console/object-storage/${encodeURIComponent(bucket.name)}`)
  }

  const onDelete = (_event: MouseEvent, bucket: StorageBucket) => {
    deleting.value = true
    setTimeout(() => {
      removeBucket(bucket.name)
      deleting.value = false
      toast.success(`Bucket ${bucket.name} deleted.`, { closable: true })
    }, 600)
  }
</script>

<template>
  <BucketList
    :buckets="rows"
    :events-href="(bucket) => eventsOf('bucket', bucket.name)"
    :loading="loading"
    :error="error"
    :deleting="deleting"
    buckets-href="/console/object-storage"
    @create="onCreate"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @open="onOpen"
    @delete="onDelete"
  />
</template>
