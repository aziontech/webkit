<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import ViewCard, { type CardViewApplication } from '../blocks/view-card.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf, metricsOf } from '../lib/observe'
  import { applications, removeApplications } from '../lib/products'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The applications could not load. The server did not answer.'
      : ''
  )
  const rows = computed(() => (state.value ? [] : applications.value))

  const onDelete = (_event: Event, removed: CardViewApplication[]) => {
    removeApplications(removed)
    toast.success(
      removed.length === 1
        ? `${removed[0]?.name} deleted.`
        : `${removed.length} applications deleted.`,
      { closable: true }
    )
  }
</script>

<template>
  <ViewCard
    :applications="rows"
    :logs-href="(application) => eventsOf('application', application.name)"
    :metrics-href="(application) => metricsOf('application', application.name)"
    :loading="loading"
    :error="error"
    :application-href="
      (application: CardViewApplication) => `/console/applications/${application.id}`
    "
    @create="router.push('/console/create')"
    @retry="refresh(clear)"
    @delete="onDelete"
  />
</template>
