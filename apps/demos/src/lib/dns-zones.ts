import { ref } from 'vue'

export type DnsZoneStatus = 'Active' | 'Inactive'

export interface DnsZoneRecord {
  id: string
  name: string
  domain: string
  records: number
  dnssec: boolean
  status: DnsZoneStatus
  owner: string
  modifiedAt: Date
}

const REFERENCE = Date.now()
const HOUR = 3_600_000
const DAY = 24 * HOUR

const seed: DnsZoneRecord[] = [
  {
    id: '41208',
    name: 'main-zone',
    domain: 'example.com',
    records: 12,
    dnssec: true,
    status: 'Active',
    owner: 'Jane Doe',
    modifiedAt: new Date(REFERENCE - 2 * HOUR)
  },
  {
    id: '41211',
    name: 'api-zone',
    domain: 'api.example.com',
    records: 6,
    dnssec: true,
    status: 'Active',
    owner: 'Alex Morgan',
    modifiedAt: new Date(REFERENCE - 9 * HOUR)
  },
  {
    id: '41217',
    name: 'acme-store',
    domain: 'example.org',
    records: 18,
    dnssec: false,
    status: 'Active',
    owner: 'Priya Patel',
    modifiedAt: new Date(REFERENCE - 2 * DAY)
  },
  {
    id: '41224',
    name: 'docs-site',
    domain: 'docs.example.com',
    records: 4,
    dnssec: false,
    status: 'Active',
    owner: 'Sam Lee',
    modifiedAt: new Date(REFERENCE - 5 * DAY)
  },
  {
    id: '41230',
    name: 'staging',
    domain: 'staging.example.net',
    records: 9,
    dnssec: false,
    status: 'Inactive',
    owner: 'John Smith',
    modifiedAt: new Date(REFERENCE - 12 * DAY)
  },
  {
    id: '41236',
    name: 'mail-zone',
    domain: 'mail.example.com',
    records: 7,
    dnssec: true,
    status: 'Active',
    owner: 'Taylor Reed',
    modifiedAt: new Date(REFERENCE - 21 * DAY)
  },
  {
    id: '41241',
    name: 'legacy-zone',
    domain: 'example.net',
    records: 3,
    dnssec: false,
    status: 'Inactive',
    owner: 'Jordan Kim',
    modifiedAt: new Date(REFERENCE - 64 * DAY)
  }
]

export const dnsZones = ref<DnsZoneRecord[]>(seed)

export function removeDnsZone(id: string) {
  dnsZones.value = dnsZones.value.filter((item) => item.id !== id)
}
