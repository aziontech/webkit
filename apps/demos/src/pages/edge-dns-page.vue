<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import AddRecordDrawer, {
    type AddRecordValues
  } from '../blocks/create-drawer-add-record-drawer.vue'
  import { sampleZoneFile } from '../blocks/detail-dns-zone.sample'
  import DetailDnsZone, {
    type DnsZoneDetailRecord,
    type DnsZoneDetailSettings,
    type DnsZoneDetailTab
  } from '../blocks/detail-dns-zone.vue'
  import ImportZoneFileDrawer from '../blocks/detail-dns-zone-import-zone-file-drawer.vue'
  import {
    deleteDnsRecord,
    dnsRecordForm,
    dnsRecords,
    dnsZone,
    saveDnsRecord,
    saveDnsZone
  } from '../lib/dns-zone'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf } from '../lib/observe'

  const tab = ref<DnsZoneDetailTab>('main-settings')
  const { loading: saving, run: runSave } = useMockRequest(600)
  const { loading, run: refresh } = useMockRequest(600)

  const onSubmit = (_event: Event, values: DnsZoneDetailSettings) =>
    runSave(() => {
      saveDnsZone(values)
      toast.success(`${values.name} saved.`, { closable: true })
    })

  const importOpen = ref(false)

  const recordOpen = ref(false)
  const editingRecord = ref<DnsZoneDetailRecord | null>(null)
  const { loading: savingRecord, run: runSaveRecord } = useMockRequest(700)

  const openRecord = (record: DnsZoneDetailRecord | null) => {
    editingRecord.value = record
    recordOpen.value = true
  }

  const onRecordSubmit = (_event: Event, values: AddRecordValues) =>
    runSaveRecord(() => {
      const editing = editingRecord.value
      saveDnsRecord(editing?.id, values)
      recordOpen.value = false
      toast.success(`${values.type} record ${values.name} ${editing ? 'saved' : 'added'}.`, {
        closable: true
      })
    })

  const deleteOpen = ref(false)
  const deletingRecord = ref<DnsZoneDetailRecord | null>(null)
  const { loading: deleting, run: runDelete } = useMockRequest(600)

  const confirmDelete = () =>
    runDelete(() => {
      const record = deletingRecord.value
      deleteOpen.value = false
      if (!record) return
      deleteDnsRecord(record.id)
      toast.success(`${record.type} record ${record.name} deleted.`, { closable: true })
    })

  const onRowAction = (
    _event: Event,
    { value, record }: { value: unknown; record: DnsZoneDetailRecord }
  ) => {
    if (value === 'edit') openRecord(record)
    if (value === 'delete') {
      deletingRecord.value = record
      deleteOpen.value = true
    }
  }
</script>

<template>
  <DetailDnsZone
    v-model:tab="tab"
    :zone="dnsZone"
    :events-href="eventsOf('zone', dnsZone.domain)"
    :records="dnsRecords"
    :saving="saving"
    :loading="loading"
    importable
    @submit="onSubmit"
    @create="openRecord(null)"
    @import="importOpen = true"
    @refresh="refresh()"
    @retry="refresh()"
    @row-action="onRowAction"
  />

  <AddRecordDrawer
    v-model:open="recordOpen"
    :zone="dnsZone.domain"
    :record="editingRecord ? dnsRecordForm(editingRecord) : null"
    :trigger="false"
    :loading="savingRecord"
    @submit="onRecordSubmit"
  />

  <ImportZoneFileDrawer
    v-model:open="importOpen"
    v-model:records="dnsRecords"
    :default-text="sampleZoneFile"
  />

  <ConfirmDialog
    v-model:open="deleteOpen"
    title="Delete record"
    confirm-label="Delete record"
    cancel-label="Cancel"
    :loading="deleting"
    @confirm="confirmDelete"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        severity="warning"
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ dnsZone.name }} stops answering {{ deletingRecord?.type }} queries for
        {{ deletingRecord?.name }}.
      </p>
    </div>
  </ConfirmDialog>
</template>
