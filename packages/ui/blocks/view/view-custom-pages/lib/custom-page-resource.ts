import { defineResource, resourceCode } from '@aziontech/ui/utils/resource-definition'

import type { ViewCustomPagesEntry, ViewCustomPagesFormValues } from '../parts/custom-page-form.vue'
import type { ViewCustomPagesRecord } from '../view-custom-pages.vue'

export const customPageResource = defineResource<ViewCustomPagesRecord, ViewCustomPagesFormValues>({
  id: 'custom-pages',
  noun: {
    singular: 'Custom Page',
    lower: 'custom page',
    plural: 'Custom Pages',
    pluralLower: 'custom pages'
  },
  description: 'Replace the default error pages with your own, served from a connector.',
  documentationHref: 'https://example.com/docs/custom-pages',
  columns: [
    { key: 'name', header: 'Name', cell: 'name-link', sortable: true, narrow: true },
    { key: 'status', header: 'Status', cell: 'status', sortable: true, narrow: true },
    { key: 'codes', header: 'Status codes', cell: 'tags' },
    { key: 'connector', header: 'Connector', cell: 'reference' },
    { key: 'id', header: 'ID', cell: 'id', hidden: true },
    { key: 'modifiedAt', header: 'Last modified', cell: 'time', sortable: true }
  ],
  codes: {
    status: {
      active: { label: 'Active', severity: 'success' },
      inactive: { label: 'Inactive', severity: 'neutral' }
    }
  },
  filters: [
    { key: 'name', label: 'Name' },
    { key: 'status', label: 'Status', options: ['active', 'inactive'] },
    { key: 'connector', label: 'Connector' }
  ],
  rowActions: [
    { value: 'edit', label: 'Edit' },
    { value: 'duplicate', label: 'Clone' },
    { value: 'delete', label: 'Delete', danger: true }
  ],
  empty: {
    title: 'No custom pages yet',
    description: 'Create a custom page to show your own page when a request ends in an error.'
  },
  firstUse: [
    {
      title: 'Error pages',
      description: 'Serve a branded page for 404, 500 and the other status codes.',
      actionLabel: 'Create custom page'
    }
  ],
  deleteConsequence:
    'The custom page will be deleted. Workloads that use it show the default error pages again.',
  form: [
    {
      title: 'General',
      fields: [
        { key: 'name', label: 'Name', control: 'input', required: true },
        { key: 'active', label: 'Active', control: 'switch' }
      ]
    },
    {
      title: 'Pages',
      fields: [{ key: 'pages', label: 'Pages', control: 'key-value', required: true }]
    }
  ]
})

export const customPageStatusLabel = (code: string) =>
  resourceCode(customPageResource, 'status', code).label

export const ERROR_CODES = [
  '400',
  '401',
  '403',
  '404',
  '405',
  '406',
  '408',
  '409',
  '410',
  '411',
  '414',
  '415',
  '416',
  '426',
  '429',
  '431',
  '500',
  '501',
  '502',
  '503',
  '504'
]

export const codeLabel = (code: string) => (code === 'default' ? 'Any other error' : code)

export type CustomPageEntryErrors = Partial<Record<keyof ViewCustomPagesEntry, string>>

export function entryErrors(
  entry: ViewCustomPagesEntry,
  repeated: boolean
): CustomPageEntryErrors | undefined {
  const errors: CustomPageEntryErrors = {}
  if (repeated) errors.code = 'Each status code has one page.'
  if (!entry.connector) errors.connector = 'Select a connector.'
  if (!entry.path.startsWith('/')) errors.path = 'Start the path with a slash, such as /404.html.'
  if (entry.ttl === null || entry.ttl < 0 || entry.ttl > 31_536_000)
    errors.ttl = 'Use 0 to 31,536,000 seconds.'
  if (entry.responseCode !== null && (entry.responseCode < 100 || entry.responseCode > 599))
    errors.responseCode = 'Use a code from 100 to 599, or leave it empty.'
  return Object.keys(errors).length ? errors : undefined
}

export const pageErrors = (pages: ViewCustomPagesEntry[]) =>
  pages.map((entry, index) =>
    entryErrors(entry, pages.findIndex((other) => other.code === entry.code) !== index)
  )

export type CustomPageFieldErrors = Partial<Record<keyof ViewCustomPagesFormValues, string>>

export function customPageErrors(values: ViewCustomPagesFormValues): CustomPageFieldErrors {
  const errors: CustomPageFieldErrors = {}
  const name = values.name.trim()
  if (!name) errors.name = 'Enter a name.'
  else if (name.length > 250) errors.name = 'Use at most 250 characters.'
  if (!values.pages.length) errors.pages = 'Add a page for at least one status code.'
  else if (pageErrors(values.pages).some(Boolean)) errors.pages = 'Fix the pages marked below.'
  return errors
}

export const blankCustomPage = (): ViewCustomPagesFormValues => ({
  name: '',
  active: true,
  pages: [{ code: '404', connector: '', path: '/404.html', ttl: 0, responseCode: null }]
})

export const copyCustomPage = (values: ViewCustomPagesFormValues) => ({
  ...values,
  pages: values.pages.map((entry) => ({ ...entry }))
})
