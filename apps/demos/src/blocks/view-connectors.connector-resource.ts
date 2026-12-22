import type { TableColumn } from '@aziontech/ui/data-table'
import {
  defineResource,
  resourceCode,
  type ResourceFormSection
} from '@aziontech/ui/utils/resource-definition'

import { CONNECTORS_COPY, type ConnectorsCopy } from './view-connectors.connectors-copy'
import type { ViewConnectorsRecord } from './view-connectors.vue'
import type { ViewConnectorsAddress, ViewConnectorsFormValues } from './view-connectors-connector-form.vue'

const connectorFormOf = (copy: ConnectorsCopy): ResourceFormSection<ViewConnectorsFormValues>[] => [
  {
    title: copy.generalTitle,
    fields: [
      { key: 'name', label: copy.nameTitle, control: 'input', required: true },
      { key: 'type', label: copy.typeTitle, control: 'radio-group', required: true },
      { key: 'active', label: copy.activeTitle, control: 'switch' }
    ]
  },
  {
    title: copy.originTitle,
    fields: [
      { key: 'addresses', label: copy.addressesTitle, control: 'key-value', required: true },
      { key: 'bucket', label: copy.bucketTitle, control: 'select', required: true },
      { key: 'prefix', label: copy.prefixTitle, control: 'input' },
      { key: 'endpoint', label: copy.endpointTitle, control: 'input', required: true }
    ]
  },
  {
    title: copy.loadBalancerTitle,
    fields: [
      { key: 'loadBalancer', label: copy.loadBalancerTitle, control: 'switch' },
      { key: 'balanceMethod', label: copy.methodTitle, control: 'select' },
      { key: 'maxRetries', label: copy.retriesTitle, control: 'number' }
    ]
  },
  {
    title: copy.connectionTitle,
    advanced: true,
    fields: [
      { key: 'transport', label: copy.transportTitle, control: 'radio-group' },
      { key: 'hostHeader', label: copy.hostHeaderTitle, control: 'input' },
      { key: 'pathPrefix', label: copy.pathPrefixTitle, control: 'input' },
      {
        key: 'connectionTimeout',
        label: copy.connectionTimeoutTitle,
        control: 'number'
      },
      { key: 'readTimeout', label: copy.readTimeoutTitle, control: 'number' },
      { key: 'followRedirects', label: copy.followRedirectsTitle, control: 'switch' }
    ]
  }
]

export const connectorResourceOf = (copy: ConnectorsCopy) =>
  defineResource<ViewConnectorsRecord, ViewConnectorsFormValues>({
    id: 'connectors',
    noun: {
      singular: copy.nounSingular,
      lower: copy.nounLower,
      plural: copy.title,
      pluralLower: copy.nounPluralLower
    },
    description: copy.description,
    documentationHref: 'https://example.com/docs/connectors',
    columns: [
      { key: 'name', header: copy.columnName, cell: 'name-link', sortable: true, narrow: true },
      { key: 'type', header: copy.columnType, cell: 'text', sortable: true },
      { key: 'status', header: copy.columnStatus, cell: 'status', sortable: true, narrow: true },
      { key: 'id', header: copy.columnId, cell: 'id', hidden: true },
      { key: 'target', header: copy.columnTarget, cell: 'link' },
      { key: 'modifiedAt', header: copy.columnModified, cell: 'time', sortable: true }
    ],
    codes: {
      type: {
        http: { label: copy.typeHttp },
        storage: { label: copy.typeStorage },
        live_ingest: { label: copy.typeLiveIngest }
      },
      status: {
        active: { label: copy.statusActive, severity: 'success' },
        inactive: { label: copy.statusInactive, severity: 'neutral' }
      }
    },
    filters: [
      { key: 'name', label: copy.propertyName },
      { key: 'type', label: copy.propertyType, options: ['http', 'storage', 'live_ingest'] },
      { key: 'status', label: copy.propertyStatus, options: ['active', 'inactive'] },
      { key: 'target', label: copy.propertyTarget }
    ],
    rowActions: [
      { value: 'edit', label: copy.edit },
      { value: 'duplicate', label: copy.clone },
      { value: 'delete', label: copy.delete, danger: true }
    ],
    empty: { title: copy.emptyTitle, description: copy.emptyDescription },
    firstUse: [
      {
        title: copy.firstUseTitle,
        description: copy.firstUseDescription,
        actionLabel: copy.createConnector
      }
    ],
    deleteConsequence: copy.deleteConsequence,
    form: connectorFormOf(copy)
  })

export const connectorResource = connectorResourceOf(CONNECTORS_COPY)

export type ConnectorRow = ViewConnectorsRecord & {
  typeLabel: string
  statusLabel: string
  record: ViewConnectorsRecord
}

export const connectorRowsOf = (
  copy: ConnectorsCopy,
  records: readonly ViewConnectorsRecord[]
): ConnectorRow[] => {
  const definition = connectorResourceOf(copy)
  return records.map((record) => ({
    ...record,
    typeLabel: resourceCode(definition, 'type', record.type).label,
    statusLabel: resourceCode(definition, 'status', record.status).label,
    record
  }))
}

const connectorColumnFields: Partial<Record<string, string>> = {
  type: 'typeLabel',
  status: 'statusLabel'
}

export const connectorColumnSizes: Partial<Record<string, Pick<TableColumn, 'grow' | 'minWidth'>>> =
  {
    type: { minWidth: 88 },
    status: { minWidth: 96 },
    target: { grow: 2, minWidth: 208 },
    modifiedAt: { minWidth: 128 }
  }

export const connectorColumnsOf = (copy: ConnectorsCopy): TableColumn[] => [
  ...connectorResourceOf(copy).columns.map((column, index) => ({
    id: column.key,
    accessorKey: connectorColumnFields[column.key] ?? column.key,
    header: column.header,
    sortable: column.sortable ?? false,
    principal: index === 0,
    hideable: index !== 0,
    narrow: column.narrow ? undefined : false,
    ...connectorColumnSizes[column.key]
  })),
  { id: 'actions', type: 'action', hideable: false }
]

export const connectorLabel = (copy: ConnectorsCopy, key: 'type' | 'status', code: string) =>
  resourceCode(connectorResourceOf(copy), key, code).label

const HOST =
  /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i
const IPV4 = /^(\d{1,3})(\.\d{1,3}){3}$/
const IPV6 = /^[0-9a-f:]+$/i

const isOriginAddress = (value: string) =>
  HOST.test(value) || IPV4.test(value) || (value.includes(':') && IPV6.test(value))

export type ConnectorAddressErrors = Partial<Record<keyof ViewConnectorsAddress, string>>

export function addressErrors(
  row: ViewConnectorsAddress,
  copy: ConnectorsCopy = CONNECTORS_COPY
): ConnectorAddressErrors | undefined {
  const errors: ConnectorAddressErrors = {}
  const address = row.address.trim()
  if (!address) errors.address = copy.errorAddress
  else if (!isOriginAddress(address)) errors.address = copy.errorAddressFormat
  if (row.port === null || row.port < 1 || row.port > 65535) errors.port = copy.errorPort
  if (row.weight === null || row.weight < 1 || row.weight > 10) errors.weight = copy.errorWeight
  return Object.keys(errors).length ? errors : undefined
}

export type ConnectorFieldErrors = Partial<Record<keyof ViewConnectorsFormValues, string>>

function originErrors(
  values: ViewConnectorsFormValues,
  copy: ConnectorsCopy
): ConnectorFieldErrors {
  if (values.type === 'storage') return values.bucket ? {} : { bucket: copy.errorBucket }
  if (values.type === 'live_ingest')
    return values.endpoint.trim() ? {} : { endpoint: copy.errorEndpoint }
  if (!values.addresses.length) return { addresses: copy.errorNoAddresses }
  if (!values.addresses.some((row) => row.role === 'primary'))
    return { addresses: copy.errorNoPrimary }
  return values.addresses.some((row) => addressErrors(row, copy))
    ? { addresses: copy.errorFixAddresses }
    : {}
}

const outOfRange = (value: number | null) => value === null || value < 1 || value > 300

export function connectorErrors(
  values: ViewConnectorsFormValues,
  copy: ConnectorsCopy = CONNECTORS_COPY
): ConnectorFieldErrors {
  const errors: ConnectorFieldErrors = { ...originErrors(values, copy) }
  const name = values.name.trim()
  if (!name) errors.name = copy.errorName
  else if (name.length > 250) errors.name = copy.errorNameLength
  if (values.pathPrefix && !values.pathPrefix.startsWith('/'))
    errors.pathPrefix = copy.errorPathPrefix
  if (outOfRange(values.connectionTimeout)) errors.connectionTimeout = copy.errorTimeout
  if (outOfRange(values.readTimeout)) errors.readTimeout = copy.errorTimeout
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
