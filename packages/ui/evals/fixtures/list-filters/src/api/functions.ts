import { isEmptyAccount, send } from './client'

export type FunctionStatus = 'active' | 'inactive' | 'failed'
export type FunctionRuntime = 'javascript' | 'webassembly'

export interface FunctionRecord {
  id: number
  name: string
  status: FunctionStatus
  runtime: FunctionRuntime
  /** ISO 8601. */
  lastModified: string
  lastEditor: string
}

const NAMES = [
  'image-resizer',
  'geo-redirect',
  'auth-gateway',
  'ab-testing',
  'bot-filter',
  'cart-totals',
  'cookie-consent',
  'currency-rates',
  'error-reporter',
  'feature-flags',
  'form-handler',
  'header-rewrite',
  'invoice-export',
  'json-schema-check',
  'locale-router',
  'log-forwarder',
  'media-signer',
  'order-webhook',
  'price-cache',
  'rate-limiter',
  'recommendations',
  'search-proxy',
  'session-store',
  'shipping-quote',
  'sitemap-builder',
  'tax-calculator',
  'token-refresh',
  'user-profile'
]
const STATUSES: FunctionStatus[] = ['active', 'active', 'inactive', 'active', 'failed']
const EDITORS = ['jane@example.com', 'sam@example.com', 'alex@example.com']

const records: FunctionRecord[] = NAMES.map((name, index) => ({
  id: 4100 + index,
  name,
  status: STATUSES[index % STATUSES.length] as FunctionStatus,
  runtime: index % 4 === 3 ? 'webassembly' : 'javascript',
  lastModified: new Date(Date.UTC(2026, 10, 1 + ((index * 11) % 28), 9, index)).toISOString(),
  lastEditor: EDITORS[index % EDITORS.length] as string
}))

/** Every function of the account, in no particular order. */
export type ListFunctions = () => Promise<FunctionRecord[]>

export const listFunctions: ListFunctions = () =>
  send('listFunctions', () => (isEmptyAccount ? [] : records))
