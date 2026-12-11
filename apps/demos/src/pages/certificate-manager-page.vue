<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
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

  const router = useRouter()
  const now = new Date(sampleReferenceTime)

  const downloadPem = (list: RevocationList) =>
    toast.success(`${downloadRevocationList(list)} was downloaded.`, { closable: true })

  const loading = ref(false)
  const saving = ref(false)
  const deleting = ref(false)

  const after = (busy: typeof saving, done: () => void) => {
    busy.value = true
    setTimeout(() => {
      done()
      busy.value = false
    }, 600)
  }

  const refresh = () => {
    if (loading.value) return
    after(loading, () => {})
  }

  const onCreate = (_event: Event, values: RevocationListValues) =>
    after(saving, () => {
      createRevocationList(values)
      toast.success(`${values.name} was created.`, { closable: true })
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
      toast.success(`${list.name} was deleted.`, { closable: true })
    })

  const onRowAction = (
    _event: Event,
    { value, list }: { value: DropdownMenuItemValue; list: RevocationList }
  ) => {
    if (value === 'view') void router.push(`/app/certificate-revocation-lists/${list.id}`)
    if (value === 'download') downloadPem(list)
  }
</script>

<template>
  <ViewRevocationLists
    :revocation-lists="revocationLists"
    :now="now"
    :loading="loading"
    :saving="saving"
    :deleting="deleting"
    @create="onCreate"
    @replace="onReplace"
    @delete="onDelete"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
  />
</template>
