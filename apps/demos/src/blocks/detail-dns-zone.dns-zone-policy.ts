import type { DnsZoneCopy } from './detail-dns-zone.dns-zone-copy'

export const dnsZonePolicyTypes = (copy: DnsZoneCopy) => [
  { value: 'simple', label: copy.policySimple },
  { value: 'weighted', label: copy.policyWeighted }
]

export const dnsZonePolicyLabel = (copy: DnsZoneCopy, value: string) =>
  dnsZonePolicyTypes(copy).find((policy) => policy.value === value)?.label ?? ''
