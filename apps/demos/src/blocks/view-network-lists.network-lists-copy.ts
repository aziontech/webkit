export const NETWORK_LISTS_COPY = {
  title: 'Network Lists',
  description: 'Lists of IP addresses, ASNs or countries that firewall rules allow or block.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  createNetworkList: 'Create network list',
  filterNetworkLists: 'Filter network lists',
  retry: 'Try again',
  listDestination: 'Network Lists',
  resourceNoun: 'network list',
  noMatchTitle: 'No matching network lists',
  noMatchDescription: 'No network list matches these filters.',
  clearFilters: 'Clear filters',
  emptyTitle: 'No network lists yet',
  emptyDescription:
    'Create a network list to allow or block traffic by IP address, ASN or country.',

  typeIpCidr: 'IP/CIDR',
  typeAsn: 'ASN',
  typeCountries: 'Countries',
  statusActive: 'Active',
  statusInactive: 'Inactive',

  propertyName: 'Name',
  propertyType: 'Type',
  propertyStatus: 'Status',
  propertyModifiedBy: 'Last editor',
  columnName: 'Name',
  columnStatus: 'Status',
  columnId: 'ID',
  columnType: 'Type',
  columnEntries: 'Entries',
  columnModified: 'Last modified',

  addressOne: 'address',
  addressOther: 'addresses',
  asnOne: 'ASN',
  asnOther: 'ASNs',
  countryOne: 'country',
  countryOther: 'countries',

  viewDetails: 'View details',
  clone: 'Clone',
  delete: 'Delete',

  deleteNetworkList: 'Delete network list',
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteConsequence: 'Firewall rules that use this network list stop matching its entries.',

  detailFallbackTitle: 'Network list',
  detailDescription: (type: string, count: number) =>
    `${type} list with ${count} ${count === 1 ? 'entry' : 'entries'}.`,
  summaryAriaLabel: 'Network list details',
  factType: 'Type',
  factStatus: 'Status',
  factId: 'ID',
  factModified: 'Last modified',
  modifiedByline: (time: string, author: string) => `${time} by ${author}`,
  entriesTitle: 'Entries',
  entriesDescription: 'Traffic from these sources matches the rules that use this list.',
  entriesTableLabel: 'Entries of the network list',
  entryColumn: 'Entry',
  dangerZone: 'Danger zone',
  dangerZoneHint: 'Deleting a network list removes it from every rule that uses it.',
  deleteRowTitle: 'Delete this network list',
  deleteRowDescription: 'Rules that match on it stop matching its entries.'
}

export type NetworkListsCopy = typeof NETWORK_LISTS_COPY
