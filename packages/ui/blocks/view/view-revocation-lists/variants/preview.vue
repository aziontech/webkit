<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { sampleReferenceTime, sampleRevocationLists, sampleRowFrom } from '../sample'
  import ViewRevocationLists, {
    type RevocationList,
    type RevocationListValues
  } from '../view-revocation-lists.vue'

  const now = new Date(sampleReferenceTime)
  const lists = ref<RevocationList[]>(sampleRevocationLists)
  const saving = ref(false)
  const deleting = ref(false)
  let nextId = 7_120_400
  let timer: ReturnType<typeof setTimeout> | undefined

  const later = (run: () => void) => {
    clearTimeout(timer)
    timer = setTimeout(run, 700)
  }

  const onCreate = (_event: Event, values: RevocationListValues) => {
    saving.value = true
    later(() => {
      nextId += 1
      const created = sampleRowFrom(values, sampleReferenceTime, String(nextId))
      lists.value = [...lists.value, created]
      saving.value = false
    })
  }

  const onReplace = (
    _event: Event,
    { list, values }: { list: RevocationList; values: RevocationListValues }
  ) => {
    saving.value = true
    later(() => {
      lists.value = lists.value.map((row) =>
        row.id === list.id ? sampleRowFrom(values, sampleReferenceTime, row.id, row) : row
      )
      saving.value = false
    })
  }

  const onDelete = (_event: Event, removed: RevocationList) => {
    deleting.value = true
    later(() => {
      lists.value = lists.value.filter((list) => list.id !== removed.id)
      deleting.value = false
    })
  }

  onScopeDispose(() => clearTimeout(timer))

  const eventsHref = (list: { name: string }) =>
    `/real-time-events?${new URLSearchParams({ revocationList: list.name, period: '15m' })}`
</script>

<template>
  <ViewRevocationLists
    :revocation-lists="lists"
    :events-href="eventsHref"
    :now="now"
    :saving="saving"
    :deleting="deleting"
    @create="onCreate"
    @replace="onReplace"
    @delete="onDelete"
  />
</template>
