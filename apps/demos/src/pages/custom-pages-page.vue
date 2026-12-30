<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import ViewCustomPages, { type ViewCustomPagesRecord } from '../blocks/view-custom-pages.vue'
  import { uniqueCopyName } from '../lib/copy-name'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf } from '../lib/observe'
  import {
    customPageFormValues,
    customPages,
    findCustomPage,
    removeCustomPage,
    saveCustomPage
  } from '../lib/products'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The custom pages could not load. The server did not answer.'
      : ''
  )
  const rows = computed(() => (state.value ? [] : customPages.value))
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const clone = (customPage: ViewCustomPagesRecord) => {
    const values = customPageFormValues(customPage.id)
    if (!values) return
    const name = uniqueCopyName(
      customPage.name,
      customPages.value.map((row) => row.name)
    )
    const id = saveCustomPage(null, { ...values, name, active: false })
    toast.success(`${findCustomPage(id)?.name} was created from ${customPage.name}.`, {
      closable: true
    })
  }

  const onRowAction = (
    _event: Event,
    { value, customPage }: { value: unknown; customPage: ViewCustomPagesRecord }
  ) => {
    if (value === 'edit') router.push(`/console/custom-pages/${customPage.id}`)
    if (value === 'duplicate') clone(customPage)
  }

  const onDelete = (_event: Event, customPage: ViewCustomPagesRecord) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      removeCustomPage(customPage.id)
      deleting.value = false
      toast.success(`${customPage.name} deleted.`, { closable: true })
    }, 600)
  }
</script>

<template>
  <ViewCustomPages
    :custom-pages="rows"
    :events-href="(customPage) => eventsOf('customPage', customPage.name)"
    :loading="loading"
    :error="error"
    :deleting="deleting"
    @create="router.push('/console/custom-pages/new')"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
