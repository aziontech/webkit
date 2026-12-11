<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import { sampleRecords, sampleZone } from '../blocks/detail-dns-zone.sample'
  import DetailDnsZone, {
    type DnsZoneDetailRecord,
    type DnsZoneDetailSettings,
    type DnsZoneDetailTab,
    type DnsZoneDetailZone
  } from '../blocks/detail-dns-zone.vue'

  const route = useRoute()
  const name = computed(() => String(route.params.zone ?? '') || sampleZone.name)

  const saved = ref<DnsZoneDetailSettings | null>(null)
  const zone = computed<DnsZoneDetailZone>(() => ({
    ...sampleZone,
    name: name.value,
    ...saved.value
  }))
  const records = ref<DnsZoneDetailRecord[]>(sampleRecords.map((record) => ({ ...record })))
  const tab = ref<DnsZoneDetailTab>(route.query.tab === 'records' ? 'records' : 'main-settings')
  const loading = ref(false)
  const saving = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onSubmit = (_event: Event, values: DnsZoneDetailSettings) => {
    if (saving.value) return
    saving.value = true
    setTimeout(() => {
      saved.value = values
      saving.value = false
      toast.success(`${values.name} saved.`, { closable: true })
    }, 900)
  }

  const onRowAction = (
    _event: Event,
    { value, record }: { value: DropdownMenuItemValue; record: DnsZoneDetailRecord }
  ) => {
    if (value === 'edit') toast.info(`Editing ${record.name} is not part of this mock.`)
    if (value === 'delete') {
      records.value = records.value.filter((item) => item.id !== record.id)
      toast.success(`Record ${record.name} deleted.`, { closable: true })
    }
  }
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <h1 class="sr-only">{{ zone.name }}</h1>
    <DetailDnsZone
      v-model:tab="tab"
      :zone="zone"
      :records="records"
      :loading="loading"
      :saving="saving"
      @submit="onSubmit"
      @discard="toast.info('Changes discarded.')"
      @create="toast.info('Creating a record is not part of this mock.')"
      @import="toast.info('Importing a zone file is not part of this mock.')"
      @refresh="refresh"
      @retry="refresh"
      @row-action="onRowAction"
    />
  </div>
</template>
