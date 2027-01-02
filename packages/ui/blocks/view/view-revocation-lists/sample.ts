import type {
  RevocationList,
  RevocationListDetail,
  RevocationListValues,
  RevokedCertificate
} from './view-revocation-lists.vue'

export const sampleReferenceTime = Date.UTC(2026, 10, 10, 12)

const at = (month: number, day: number, hour = 12) => new Date(Date.UTC(2026, month, day, hour))

const devicesList: RevocationList = {
  id: '7120351',
  name: 'devices-crl',
  issuer: 'Acme Devices CA',
  lastUpdate: at(10, 3),
  nextUpdate: at(10, 15),
  revokedCount: 24,
  usedBy: [{ id: '1020790', name: 'iot-gateway' }],
  modifiedAt: at(10, 3, 9),
  modifiedBy: 'Sam Lee'
}

export const sampleRevocationLists: RevocationList[] = [
  {
    id: '7120334',
    name: 'partners-crl',
    issuer: 'Acme Partners CA',
    lastUpdate: at(9, 25),
    nextUpdate: at(10, 24),
    revokedCount: 2,
    usedBy: [
      { id: '1020655', name: 'acme-store' },
      { id: '1020712', name: 'partner-api' }
    ],
    modifiedAt: at(9, 25, 14),
    modifiedBy: 'Jane Doe'
  },
  devicesList,
  {
    id: '7120368',
    name: 'contractors-crl',
    issuer: 'Acme Contractors CA',
    lastUpdate: at(9, 1),
    nextUpdate: at(10, 1),
    revokedCount: 14,
    usedBy: [{ id: '1020804', name: 'contractor-portal' }],
    modifiedAt: at(9, 1, 16),
    modifiedBy: 'Priya Patel'
  },
  {
    id: '7120372',
    name: 'legacy-vpn-crl',
    issuer: 'Acme Legacy CA',
    lastUpdate: at(9, 28),
    nextUpdate: new Date(Date.UTC(2027, 0, 27, 12)),
    revokedCount: 2341,
    usedBy: [],
    modifiedAt: at(9, 28, 11),
    modifiedBy: 'John Smith'
  },
  {
    id: '7120389',
    name: 'staging-clients-crl',
    issuer: 'Acme Staging CA',
    lastUpdate: at(10, 9),
    nextUpdate: at(10, 23),
    revokedCount: 0,
    usedBy: [{ id: '1020833', name: 'acme-store-staging' }],
    modifiedAt: at(10, 9, 10),
    modifiedBy: 'Alex Morgan'
  }
]

const REASON_CYCLE = [1, 4, 5, 4, 3, 0, 9, 4]

const revoked = (index: number): RevokedCertificate => ({
  serialNumber: `4F1A${(0x9c20 + index * 37).toString(16).toUpperCase()}E7D2${String(index).padStart(4, '0')}`,
  revokedAt: new Date(Date.UTC(2026, 9, 2 + index, 8 + (index % 9), (index * 7) % 60)),
  reason: index === 6 ? null : (REASON_CYCLE[index % REASON_CYCLE.length] ?? null)
})

export const sampleRevocationListDetail: RevocationListDetail = {
  ...devicesList,
  number: '2F',
  revoked: Array.from({ length: 24 }, (_, index) => revoked(index)).reverse()
}

export const sampleRowFrom = (
  values: RevocationListValues,
  modifiedAt: number,
  id: string,
  base?: RevocationList
): RevocationList => ({
  id: base?.id ?? id,
  name: values.name,
  issuer: values.issuer,
  lastUpdate: values.lastUpdate,
  nextUpdate: values.nextUpdate,
  revokedCount: values.revokedCount,
  usedBy: base?.usedBy ?? [],
  modifiedAt: new Date(modifiedAt),
  modifiedBy: 'Jane Doe'
})

export const sampleRevocationListPem = `-----BEGIN X509 CRL-----
MIIBHzCBxgIBATAKBggqhkjOPQQDAjAbMRkwFwYDVQQDDBBBY21lIFBhcnRuZXJz
IENBFw0yNjExMDgxMjAwMDBaFw0yNjEyMDgxMjAwMDBaMGkwIQICEAAXDTI2MTAx
NDA5MzAwMFowDDAKBgNVHRUEAwoBATAhAgIQARcNMjYxMDIxMTUxNTAwWjAMMAoG
A1UdFQQDCgEEMCECAhACFw0yNjExMDMwODAwMDBaMAwwCgYDVR0VBAMKAQWgDzAN
MAsGA1UdFAQEAgIQATAKBggqhkjOPQQDAgNIADBFAiEA/vkwshAFy5d3PA0g4faW
dlGE2TaMaUhKXWbW/vHouNsCIFKhhct+hPC8ydMkodlwmed0MkXK/WWu0kGhsTYK
sGD2
-----END X509 CRL-----`
