import { defineResource, resourceCode } from '@aziontech/ui/utils/resource-definition'

import type { ViewConnectorsAddress, ViewConnectorsFormValues } from '../parts/connector-form.vue'
import type { ViewConnectorsRecord } from '../view-connectors.vue'

export const connectorResource = defineResource<ViewConnectorsRecord, ViewConnectorsFormValues>({
  id: 'connectors',
  noun: {
    singular: 'Connector',
    lower: 'connector',
    plural: 'Connectors',
    pluralLower: 'connectors'
  },
  description: 'Point your applications at the origins, buckets and streams they read from.',
  documentationHref: 'https://example.com/docs/connectors',
  columns: [
    { key: 'name', header: 'Name', cell: 'name-link', sortable: true, narrow: true },
    { key: 'type', header: 'Type', cell: 'text', sortable: true },
    { key: 'status', header: 'Status', cell: 'status', sortable: true, narrow: true },
    { key: 'id', header: 'ID', cell: 'id', hidden: true },
    { key: 'target', header: 'Target', cell: 'link' },
    { key: 'modifiedAt', header: 'Last modified', cell: 'time', sortable: true }
  ],
  codes: {
    type: {
      http: { label: 'HTTP' },
      storage: { label: 'Object Storage' },
      live_ingest: { label: 'Live Ingest' }
    },
    status: {
      active: { label: 'Active', severity: 'success' },
      inactive: { label: 'Inactive', severity: 'neutral' }
    }
  },
  filters: [
    { key: 'name', label: 'Name' },
    { key: 'type', label: 'Type', options: ['http', 'storage', 'live_ingest'] },
    { key: 'status', label: 'Status', options: ['active', 'inactive'] },
    { key: 'target', label: 'Target' }
  ],
  rowActions: [
    { value: 'edit', label: 'Edit' },
    { value: 'duplicate', label: 'Clone' },
    { value: 'delete', label: 'Delete', danger: true }
  ],
  empty: {
    title: 'No connectors yet',
    description: 'Create a connector to send your applications’ requests to an origin or a bucket.'
  },
  firstUse: [
    {
      title: 'HTTP origin',
      description: 'Send requests to your servers, with load balancing across addresses.',
      actionLabel: 'Create connector'
    }
  ],
  deleteConsequence:
    'The connector will be deleted. Applications that route to it stop reaching its origin until they point at another connector.',
  form: [
    {
      title: 'General',
      fields: [
        { key: 'name', label: 'Name', control: 'input', required: true },
        { key: 'type', label: 'Type', control: 'radio-group', required: true },
        { key: 'active', label: 'Active', control: 'switch' }
      ]
    },
    {
      title: 'Origin',
      fields: [
        { key: 'addresses', label: 'Addresses', control: 'key-value', required: true },
        { key: 'bucket', label: 'Bucket', control: 'select', required: true },
        { key: 'prefix', label: 'Prefix', control: 'input' },
        { key: 'endpoint', label: 'Endpoint', control: 'input', required: true }
      ]
    },
    {
      title: 'Load balancer',
      fields: [
        { key: 'loadBalancer', label: 'Load balancer', control: 'switch' },
        { key: 'balanceMethod', label: 'Method', control: 'select' },
        { key: 'maxRetries', label: 'Retries', control: 'number' }
      ]
    },
    {
      title: 'Connection',
      advanced: true,
      fields: [
        { key: 'transport', label: 'Transport policy', control: 'radio-group' },
        { key: 'hostHeader', label: 'Host header', control: 'input' },
        { key: 'pathPrefix', label: 'Path prefix', control: 'input' },
        { key: 'connectionTimeout', label: 'Connection timeout', control: 'number' },
        { key: 'readTimeout', label: 'Read timeout', control: 'number' },
        { key: 'followRedirects', label: 'Follow redirects', control: 'switch' }
      ]
    }
  ]
})

export const connectorLabel = (key: 'type' | 'status', code: string) =>
  resourceCode(connectorResource, key, code).label

const HOST =
  /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i
const IPV4 = /^(\d{1,3})(\.\d{1,3}){3}$/
const IPV6 = /^[0-9a-f:]+$/i

export const isOriginAddress = (value: string) =>
  HOST.test(value) || IPV4.test(value) || (value.includes(':') && IPV6.test(value))

export type ConnectorAddressErrors = Partial<Record<keyof ViewConnectorsAddress, string>>

export function addressErrors(row: ViewConnectorsAddress): ConnectorAddressErrors | undefined {
  const errors: ConnectorAddressErrors = {}
  const address = row.address.trim()
  if (!address) errors.address = 'Enter an address.'
  else if (!isOriginAddress(address)) errors.address = 'Enter a hostname or an IP address.'
  if (row.port === null || row.port < 1 || row.port > 65535)
    errors.port = 'Use a port from 1 to 65535.'
  if (row.weight === null || row.weight < 1 || row.weight > 10) errors.weight = 'Use 1 to 10.'
  return Object.keys(errors).length ? errors : undefined
}

export type ConnectorFieldErrors = Partial<Record<keyof ViewConnectorsFormValues, string>>

function originErrors(values: ViewConnectorsFormValues): ConnectorFieldErrors {
  if (values.type === 'storage')
    return values.bucket ? {} : { bucket: 'Select the bucket the connector reads from.' }
  if (values.type === 'live_ingest')
    return values.endpoint.trim() ? {} : { endpoint: 'Enter the ingest endpoint.' }
  if (!values.addresses.length) return { addresses: 'Add at least one address.' }
  if (!values.addresses.some((row) => row.role === 'primary'))
    return { addresses: 'Keep at least one primary address; backups only take over.' }
  return values.addresses.some((row) => addressErrors(row))
    ? { addresses: 'Fix the addresses marked below.' }
    : {}
}

export function connectorErrors(values: ViewConnectorsFormValues): ConnectorFieldErrors {
  const errors: ConnectorFieldErrors = { ...originErrors(values) }
  const name = values.name.trim()
  if (!name) errors.name = 'Enter a name.'
  else if (name.length > 250) errors.name = 'Use at most 250 characters.'
  if (values.pathPrefix && !values.pathPrefix.startsWith('/'))
    errors.pathPrefix = 'Start the path with a slash, such as /static.'
  if (
    values.connectionTimeout === null ||
    values.connectionTimeout < 1 ||
    values.connectionTimeout > 300
  )
    errors.connectionTimeout = 'Use 1 to 300 seconds.'
  if (values.readTimeout === null || values.readTimeout < 1 || values.readTimeout > 300)
    errors.readTimeout = 'Use 1 to 300 seconds.'
  return errors
}

export const blankConnector = (): ViewConnectorsFormValues => ({
  name: '',
  type: 'http',
  active: true,
  addresses: [{ address: '', port: 443, role: 'primary', weight: 1 }],
  bucket: '',
  prefix: '',
  endpoint: '',
  loadBalancer: false,
  balanceMethod: 'round_robin',
  maxRetries: 2,
  transport: 'preserve',
  hostHeader: '',
  pathPrefix: '',
  connectionTimeout: 60,
  readTimeout: 120,
  followRedirects: false
})

export const cloneConnector = (values: ViewConnectorsFormValues): ViewConnectorsFormValues =>
  JSON.parse(JSON.stringify(values)) as ViewConnectorsFormValues
