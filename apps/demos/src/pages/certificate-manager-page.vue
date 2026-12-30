<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleReferenceTime } from '../blocks/view-revocation-lists.sample'
  import ViewRevocationLists, {
    type RevocationList,
    type RevocationListValues
  } from '../blocks/view-revocation-lists.vue'
  import {
    createRevocationList,
    deleteRevocationList,
    downloadRevocationList,
    replaceRevocationList,
    revocationLists
  } from '../lib/certificates'
  import { useDemoState } from '../lib/demo-state'
  import { eventsOf } from '../lib/observe'

  const router = useRouter()
  const now = new Date(sampleReferenceTime)

  const downloadPem = (list: RevocationList) =>
    toast.success(`${downloadRevocationList(list)} downloaded.`, { closable: true })

  const { state, clear } = useDemoState()
  const refreshing = ref(false)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const listed = computed(() =>
    ['loading', 'empty', 'error'].includes(state.value) ? [] : revocationLists.value
  )
  const saving = ref(false)
  const deleting = ref(false)

  const after = (busy: typeof saving, done: () => void) => {
    busy.value = true
    setTimeout(() => {
      done()
      busy.value = false
    }, 600)
  }

  const refresh = (done = () => {}) => {
    if (loading.value) return
    after(refreshing, done)
  }

  const onCreate = (_event: Event, values: RevocationListValues) =>
    after(saving, () => {
      createRevocationList(values)
      if (state.value) clear()
      toast.success(`${values.name} created.`, { closable: true })
    })

  const onReplace = (
    _event: Event,
    { list, values }: { list: RevocationList; values: RevocationListValues }
  ) =>
    after(saving, () => {
      replaceRevocationList(list.id, values)
      toast.success(`${list.name} was replaced.`, { closable: true })
    })

  const onDelete = (_event: Event, list: RevocationList) =>
    after(deleting, () => {
      deleteRevocationList(list.id)
      toast.success(`${list.name} deleted.`, { closable: true })
    })

  const onRowAction = (
    _event: Event,
    { value, list }: { value: DropdownMenuItemValue; list: RevocationList }
  ) => {
    if (value === 'view') void router.push(`/console/certificate-revocation-lists/${list.id}`)
    if (value === 'download') downloadPem(list)
  }
</script>

<template>
  <ViewRevocationLists
    :revocation-lists="listed"
    :events-href="(list) => eventsOf('revocationList', list.name)"
    :now="now"
    :loading="loading"
    :error="error"
    :saving="saving"
    :deleting="deleting"
    @create="onCreate"
    @replace="onReplace"
    @delete="onDelete"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @row-action="onRowAction"
  />
</template>
