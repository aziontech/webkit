<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import type { StorageBucket } from '../lib/buckets'
  import BucketList from '../parts/bucket-list.vue'
  import { sampleBuckets } from '../sample'

  const buckets = ref<StorageBucket[]>(sampleBuckets)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: MouseEvent, removed: StorageBucket) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      buckets.value = buckets.value.filter((bucket) => bucket.name !== removed.name)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))

  const eventsHref = (bucket: { name: string }) =>
    `/real-time-events?${new URLSearchParams({ bucket: bucket.name, period: '15m' })}`
</script>

<template>
  <BucketList
    buckets-href="/object-storage"
    :buckets="buckets"
    :events-href="eventsHref"
    :deleting="deleting"
    @delete="onDelete"
  />
</template>
