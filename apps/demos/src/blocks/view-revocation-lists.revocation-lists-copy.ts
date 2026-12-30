export const REVOCATION_LISTS_COPY = {
  pageActions: 'Revocation list actions',
  viewInEvents: 'View in Events',
  title: 'Certificate Revocation Lists',
  description: 'Lists of revoked client certificates that workloads reject during mutual TLS.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  createRevocationList: 'Create revocation list',
  filterRevocationLists: 'Filter revocation lists',
  loadError: 'Could not load the revocation lists.',
  retry: 'Try again',
  listDestination: 'Certificate Revocation Lists',
  resourceNoun: 'revocation list',
  notInUse: 'Not in use',
  noMatchTitle: 'No matching revocation lists',
  noMatchDescription: 'No revocation list matches these filters.',
  clearFilters: 'Clear filters',

  refresh: 'Refresh',
  downloadCsv: 'Download CSV',
  preferencesTitle: 'Table preferences',

  statusCurrent: 'Current',
  statusExpiringSoon: 'Expiring soon',
  statusExpired: 'Expired',

  propertyName: 'Name',
  propertyIssuer: 'Issuer',
  propertyStatus: 'Status',
  columnName: 'Name',
  columnStatus: 'Status',
  columnIssuer: 'Issuer',
  columnRevoked: 'Revoked',
  columnUsedBy: 'Used by',
  columnNextUpdate: 'Next update',
  columnId: 'ID',

  viewDetails: 'View details',
  replace: 'Replace',
  download: 'Download',
  delete: 'Delete',

  emptyTitle: 'No revocation lists yet',
  createDescription:
    'Upload the list a certificate authority publishes, so workloads reject the client certificates it revokes.',

  workloadNoun: { one: 'workload', other: 'workloads' },
  certificateNoun: { one: 'certificate', other: 'certificates' },
  dayNoun: { one: 'day', other: 'days' },

  deleteRevocationList: 'Delete revocation list',
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteConsequenceUnused: (revoked: string) =>
    `No workload checks client certificates against it, so nothing stops rejecting the ${revoked} it revokes.`,
  deleteConsequence: (names: string, count: number, revoked: string, revokedCount = 2) =>
    `${names} ${count === 1 ? 'stops' : 'stop'} rejecting the ${revoked} it revokes, ` +
    `and ${count === 1 ? 'accepts' : 'accept'} ` +
    `${revokedCount === 1 ? 'that client certificate' : 'those client certificates'} again.`,

  issuer: 'Issuer',
  revokedCertificates: 'Revoked certificates',
  lastUpdate: 'Last update',
  nextUpdate: 'Next update',
  crlNumber: 'CRL number',
  usedBy: 'Used by',
  workloadsDestination: 'Workloads',
  noExpiry: 'No expiry',
  expiredAgo: (days: string) => `Expired ${days} ago`,
  expiresToday: 'Expires today',
  expiresIn: (days: string) => `Expires in ${days}`,

  detailFallbackTitle: 'Revocation list',
  notFoundTitle: 'Revocation list not found',
  notFoundDescription: 'It may have been deleted, or the link may be out of date.',
  issuedBy: (issuer: string) => `Issued by ${issuer}.`,
  replaceList: 'Replace list',
  expiredNotice: (date: string, issuer: string) =>
    `This list expired on ${date}. Certificates ${issuer} revoked since then are still accepted. Replace it with the latest list.`,
  expiringNotice: (issuer: string, date: string) =>
    `${issuer} publishes the next list on ${date}. Replace this one when it does, or it expires.`,
  summaryAriaLabel: 'Revocation list summary',
  revokedDescription:
    'Client certificates that workloads using this list reject during mutual TLS.',
  dangerZone: 'Danger zone',
  dangerZoneHint: 'Actions that cannot be undone.',
  deleteRowTitle: 'Delete this revocation list',
  deleteRowDescription: 'Workloads that use it stop rejecting the certificates it revokes.',

  serialNumber: 'Serial number',
  reason: 'Reason',
  columnRevokedAt: 'Revoked',
  filterRevokedCertificates: 'Filter revoked certificates',
  revokedEmptyTitle: 'No revoked certificates',
  revokedEmptyDescription:
    'The certificate authority has revoked no certificate on this list. Every certificate it issued is still accepted.',
  copySerialNumber: (serial: string) => `Copy serial number ${serial}`,
  noMatchingCertificatesTitle: 'No matching certificates',
  noMatchingCertificatesDescription: 'No revoked certificate matches these filters.',
  reasons: {
    0: 'Unspecified',
    1: 'Key compromise',
    2: 'CA compromise',
    3: 'Affiliation changed',
    4: 'Superseded',
    5: 'Cessation of operation',
    6: 'Certificate hold',
    8: 'Removed from list',
    9: 'Privilege withdrawn',
    10: 'Attribute authority compromise'
  } as Record<number, string>,
  reasonNone: 'No reason given',
  reasonCode: (code: number) => `Reason code ${code}`,

  replaceTitle: (name: string) => `Replace ${name}`,
  replaceDescription: (issuer: string, name: string) =>
    `Upload the latest list from ${issuer}. Workloads that use ${name} check client certificates against it as soon as it saves.`,
  general: 'General',
  generalHint: 'Names the list where workloads pick it for mutual TLS.',
  name: 'Name',
  nameDescription: 'Lowercase words joined by hyphens read best, such as partners-crl.',
  revocationList: 'Revocation list',
  revocationListHint:
    'The certificate revocation list in PEM or DER format, as the certificate authority publishes it.',
  pemLabel: 'Revocation list (PEM)',
  uploadFile: 'Upload file',
  pemPlaceholder: '-----BEGIN X509 CRL-----',
  pemDescription: 'Paste the list, or upload a .crl, .pem or .der file.',
  detailsAriaLabel: 'Revocation list details',
  noCommonName: 'No common name',
  cancel: 'Cancel',
  shortcutGroup: 'Drawer',
  uploadError: (file: string) =>
    `${file} could not be read. Upload a .crl, .pem or .der file, or paste the list.`,
  uploadedFrom: (file: string, issuer: string) => `${file} loaded, issued by ${issuer}.`,
  uploaded: (file: string) => `${file} loaded.`,

  nameRequired: 'Name is required.',
  nameTaken: 'A revocation list with this name already exists.',
  pemRequired: 'Paste or upload the revocation list.',
  pemInvalid:
    'This is not a certificate revocation list. A PEM list starts with -----BEGIN X509 CRL----- and ends with -----END X509 CRL-----.',
  pemExpired: (date: string, issuer: string) =>
    `This list expired on ${date}. Download the latest list from ${issuer} and upload it.`,
  theCertificateAuthority: 'the certificate authority',
  pemOtherIssuer: (issuer: string, current: string) =>
    `This list is issued by ${issuer}, not ${current}. Upload a list from ${current}, or create a new revocation list.`,
  anUnnamedAuthority: 'an unnamed authority',
  pemOlder: (date: string, issuer: string) =>
    `This list is older than the one in use, published on ${date}. Upload the latest list from ${issuer}.`
}

export type RevocationListsCopy = typeof REVOCATION_LISTS_COPY
