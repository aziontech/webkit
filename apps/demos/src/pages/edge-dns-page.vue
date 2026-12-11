<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { sampleRecords, sampleZone } from '../blocks/detail-dns-zone.sample'
  import DetailDnsZone, {
    type DnsZoneDetailRecord,
    type DnsZoneDetailSettings,
    type DnsZoneDetailTab,
    type DnsZoneDetailZone
  } from '../blocks/detail-dns-zone.vue'

  const zone = ref<DnsZoneDetailZone>({ ...sampleZone })
  const records = ref<DnsZoneDetailRecord[]>(sampleRecords.map((record) => ({ ...record })))
  const tab = ref<DnsZoneDetailTab>('main-settings')
  const saving = ref(false)
  const loading = ref(false)

  const onSubmit = (_event: Event, values: DnsZoneDetailSettings) => {
    saving.value = true
    setTimeout(() => {
      zone.value = { ...zone.value, ...values }
      saving.value = false
      toast.success(`${values.name} was saved.`, { closable: true })
    }, 600)
  }

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }

  const onRowAction = (
    _event: Event,
    { value, record }: { value: unknown; record: DnsZoneDetailRecord }
  ) => {
    if (value === 'delete') {
      records.value = records.value.filter((item) => item.id !== record.id)
      toast.success(`The ${record.type} record ${record.name} was deleted.`, { closable: true })
    }
    if (value === 'edit') toast.info(`Editing ${record.name} is not part of this mock.`)
  }
</script>

<template>
  <DetailDnsZone
    v-model:tab="tab"
    :zone="zone"
    :records="records"
    :saving="saving"
    :loading="loading"
    importable
    @submit="onSubmit"
    @refresh="refresh"
    @retry="refresh"
    @create="toast.info('Adding a record is not part of this mock.')"
    @import="toast.info('Importing a zone file is not part of this mock.')"
    @row-action="onRowAction"
  />
</template>
