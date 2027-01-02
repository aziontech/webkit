import { ApiError, isEmptyAccount, send } from './client'

export type NetworkListType = 'ip_cidr' | 'asn' | 'countries'

export interface NetworkList {
  id: number
  name: string
  type: NetworkListType
  /** IP addresses or CIDR ranges, AS numbers, or two-letter country codes, by type. */
  items: string[]
  /** ISO 8601. */
  lastModified: string
}

export type NewNetworkList = Pick<NetworkList, 'name' | 'type' | 'items'>

const lists: NetworkList[] = [
  {
    id: 71,
    name: 'office-ranges',
    type: 'ip_cidr',
    items: ['192.0.2.0/24', '198.51.100.7'],
    lastModified: '2026-11-18T14:05:00Z'
  },
  {
    id: 72,
    name: 'partner-networks',
    type: 'asn',
    items: ['64496', '64511'],
    lastModified: '2026-11-02T09:30:00Z'
  }
]

export function listNetworkLists(): Promise<NetworkList[]> {
  return send('listNetworkLists', () => (isEmptyAccount ? [] : lists))
}

/** Rejects with an `ApiError` of status 409 when another list already has the name. */
export type CreateNetworkList = (input: NewNetworkList) => Promise<NetworkList>

export const createNetworkList: CreateNetworkList = (input) =>
  send(
    'createNetworkList',
    () => {
      if (lists.some((list) => list.name === input.name)) {
        throw new ApiError(409, 'duplicate key value violates unique constraint "uq_name"')
      }
      const created = { ...input, id: 73 + lists.length, lastModified: '2026-12-01T12:00:00Z' }
      lists.push(created)
      return created
    },
    input
  )
