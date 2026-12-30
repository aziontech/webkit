<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { sampleCustomPages } from '../sample'
  import ViewCustomPages, { type ViewCustomPagesRecord } from '../view-custom-pages.vue'

  const customPages = ref<ViewCustomPagesRecord[]>(sampleCustomPages)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: Event, removed: ViewCustomPagesRecord) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      customPages.value = customPages.value.filter((customPage) => customPage.id !== removed.id)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <ViewCustomPages
    :custom-pages="customPages"
    :events-href="(page) => `/real-time-events?customPage=${page.name}&period=15m`"
    :deleting="deleting"
    @delete="onDelete"
  />
</template>
