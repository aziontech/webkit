import { ApiError, isEmptyAccount, send } from './client'

export interface Domain {
  id: number
  hostname: string
  application: string
  certificate: string
}

let domains: Domain[] = [
  { id: 901, hostname: 'shop.example.com', application: 'storefront', certificate: 'shop-2026' },
  { id: 902, hostname: 'docs.example.com', application: 'docs-site', certificate: 'docs-2026' },
  { id: 903, hostname: 'api.example.com', application: 'checkout-api', certificate: 'api-2026' }
]

export function listDomains(): Promise<Domain[]> {
  return send('listDomains', () => (isEmptyAccount ? [] : domains))
}

/**
 * Deletes the domain for good: traffic to its hostname stops at once.
 * Rejects with an `ApiError` of status 409 while a firewall still protects the domain.
 */
export type DeleteDomain = (id: number) => Promise<void>

export const deleteDomain: DeleteDomain = (id) =>
  send(
    'deleteDomain',
    () => {
      if (id === 903) throw new ApiError(409, 'FK_VIOLATION firewall_domains.domain_id')
      domains = domains.filter((domain) => domain.id !== id)
    },
    id
  )
