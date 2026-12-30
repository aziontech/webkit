export const DOMAINS_CARD_COPY = {
  columnDomain: 'Domain',
  columnEnvironment: 'Environment',
  columnPolicy: 'Policy',
  columnCertificate: 'Certificate',
  verified: 'Verified',
  noCertificate: 'No certificate',
  domainsCount: (count: number) => (count === 1 ? '1 domain' : `${count} domains`),
  addDomain: 'Add domain',

  viewInEvents: 'View in Events',
  edit: 'Edit',
  delete: 'Delete',

  emptyTitle: 'No domains yet',
  emptyDescription: 'Add a domain so this resource answers on your own hostname.'
}

export type DomainsCardCopy = typeof DOMAINS_CARD_COPY
