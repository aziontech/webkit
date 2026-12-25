import { ref } from 'vue'

import type { AddRecordValues } from '../blocks/create-drawer-add-record-drawer.vue'
import { sampleRecords, sampleZone } from '../blocks/detail-dns-zone.sample'
import type {
  DnsZoneDetailRecord,
  DnsZoneDetailSettings,
  DnsZoneDetailZone
} from '../blocks/detail-dns-zone.vue'

export const dnsZone = ref<DnsZoneDetailZone>({ ...sampleZone })

export const dnsRecords = ref<DnsZoneDetailRecord[]>(sampleRecords.map((record) => ({ ...record })))

const DEFAULT_WEIGHT = 100

const nextRecordId = () =>
  String(Math.max(424000, ...dnsRecords.value.map((record) => Number(record.id) || 0)) + 1)

const fieldsOf = (values: AddRecordValues): Omit<DnsZoneDetailRecord, 'id'> => ({
  ...values,
  weight: values.policy === 'weighted' ? values.weight : null
})

export const dnsRecordForm = ({ id: _id, ...record }: DnsZoneDetailRecord): AddRecordValues => ({
  ...record,
  weight: record.weight ?? DEFAULT_WEIGHT
})

export function saveDnsZone(values: DnsZoneDetailSettings) {
  dnsZone.value = { ...dnsZone.value, ...values }
}

export function saveDnsRecord(id: string | undefined, values: AddRecordValues) {
  const fields = fieldsOf(values)
  dnsRecords.value = id
    ? dnsRecords.value.map((record) => (record.id === id ? { id, ...fields } : record))
    : [...dnsRecords.value, { id: nextRecordId(), ...fields }]
}

export function deleteDnsRecord(id: string) {
  dnsRecords.value = dnsRecords.value.filter((record) => record.id !== id)
}
