import type { ZoneRecord } from './create-page.parse-zone-file'

export const sampleZoneRecords: ZoneRecord[] = [
  { name: '@', type: 'A', value: '192.0.2.10', ttl: 3600 },
  { name: 'www', type: 'CNAME', value: 'example.com.', ttl: 3600 },
  { name: 'api', type: 'A', value: '198.51.100.24', ttl: 300 },
  { name: '@', type: 'MX', value: '10 mail.example.com.', ttl: 3600 },
  { name: '@', type: 'TXT', value: '"v=spf1 include:_spf.example.com ~all"', ttl: 3600 }
]

export const sampleZoneValues = {
  name: 'example.com',
  domain: 'example.com',
  records: sampleZoneRecords
}

export const sampleZoneFile = 'example.com.zone'

export const sampleAccount = 'name@example.com'

export const sampleOwner = { name: 'Jane Doe', email: 'jane.doe@example.com' }

export const sampleOrganizations: string[] = ['Acme Inc.', 'Acme Labs']
