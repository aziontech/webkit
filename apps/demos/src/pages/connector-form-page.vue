<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import ConnectorForm, {
    type ViewConnectorsFormValues
  } from '../blocks/view-connectors-connector-form.vue'
  import { useSettledLeave } from '../lib/leave'
  import { buckets } from '../lib/object-storage'
  import { eventsOf } from '../lib/observe'
  import { connectorFormValues, findConnector, saveConnector } from '../lib/products'
  import NotFoundPage from './not-found-page.vue'

  const route = useRoute()
  const { leave, leaveLater } = useSettledLeave()
  const creating = computed(() => route.name === 'connector-create')
  const id = computed(() => String(route.params.id ?? ''))
  const values = computed(() => (creating.value ? undefined : connectorFormValues(id.value)))
  const missing = computed(() => !creating.value && !findConnector(id.value))
  const saving = ref(false)
  const bucketNames = computed(() => buckets.value.map((bucket) => bucket.name))

  const onSubmit = (_event: Event, submitted: ViewConnectorsFormValues) => {
    const created = creating.value
    const target = id.value
    const leaveForm = leaveLater()
    saving.value = true
    setTimeout(() => {
      const saved = saveConnector(created ? null : target, submitted)
      toast.success(created ? `${submitted.name} created.` : `${submitted.name} saved.`, {
        closable: true
      })
      if (created) leaveForm(`/console/connectors/${saved}`)
      saving.value = false
    }, 600)
  }
</script>

<template>
  <NotFoundPage v-if="missing" />
  <ConnectorForm
    v-else
    :key="creating ? 'new' : id"
    :mode="creating ? 'create' : 'edit'"
    :connector="values"
    :connector-id="creating ? '' : id"
    :buckets="bucketNames"
    :events-href="eventsOf('connector', values?.name ?? id)"
    :saving="saving"
    @submit="onSubmit"
    @cancel="leave('/console/connectors')"
  />
</template>
