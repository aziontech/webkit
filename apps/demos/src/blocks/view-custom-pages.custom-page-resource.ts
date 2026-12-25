import { defineResource, resourceCode } from '@aziontech/ui/utils/resource-definition'

import { CUSTOM_PAGES_COPY, type CustomPagesCopy } from './view-custom-pages.custom-pages-copy'
import type { ViewCustomPagesRecord } from './view-custom-pages.vue'
import type { ViewCustomPagesEntry, ViewCustomPagesFormValues } from './view-custom-pages-custom-page-form.vue'

export const customPageResourceOf = (copy: CustomPagesCopy) =>
  defineResource<ViewCustomPagesRecord, ViewCustomPagesFormValues>({
    id: 'custom-pages',
    noun: {
      singular: copy.nounSingular,
      lower: copy.nounLower,
      plural: copy.title,
      pluralLower: copy.nounPluralLower
    },
    description: copy.description,
    documentationHref: 'https://example.com/docs/custom-pages',
    columns: [
      { key: 'name', header: copy.columnName, cell: 'name-link', sortable: true, narrow: true },
      { key: 'status', header: copy.columnStatus, cell: 'status', sortable: true, narrow: true },
      { key: 'codes', header: copy.columnCodes, cell: 'tags' },
      { key: 'connector', header: copy.columnConnector, cell: 'reference' },
      { key: 'id', header: copy.columnId, cell: 'id', hidden: true },
      { key: 'modifiedAt', header: copy.columnModified, cell: 'time', sortable: true }
    ],
    codes: {
      status: {
        active: { label: copy.statusActive, severity: 'success' },
        inactive: { label: copy.statusInactive, severity: 'neutral' }
      }
    },
    filters: [
      { key: 'name', label: copy.propertyName },
      { key: 'status', label: copy.propertyStatus, options: ['active', 'inactive'] },
      { key: 'connector', label: copy.propertyConnector }
    ],
    empty: { title: copy.emptyTitle, description: copy.emptyDescription },
    firstUse: [
      {
        title: copy.firstUseTitle,
        description: copy.firstUseDescription,
        actionLabel: copy.createCustomPage
      }
    ],
    rowActions: [
      { value: 'edit', label: copy.edit },
      { value: 'duplicate', label: copy.clone },
      { value: 'delete', label: copy.delete, danger: true }
    ],
    deleteConsequence: copy.deleteConsequence,
    form: [
      {
        title: copy.generalTitle,
        fields: [
          { key: 'name', label: copy.nameTitle, control: 'input', required: true },
          { key: 'active', label: copy.activeTitle, control: 'switch' }
        ]
      },
      {
        title: copy.pagesTitle,
        fields: [{ key: 'pages', label: copy.pagesTitle, control: 'key-value', required: true }]
      }
    ]
  })

export const customPageStatusLabel = (copy: CustomPagesCopy, code: string) =>
  resourceCode(customPageResourceOf(copy), 'status', code).label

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

export const codeLabel = (copy: CustomPagesCopy, code: string) =>
  code === 'default' ? copy.anyOtherError : code

export type CustomPageRow = ViewCustomPagesRecord & {
  statusLabel: string
  codeLabels: string[]
  record: ViewCustomPagesRecord
}

export const customPageRowsOf = (
  copy: CustomPagesCopy,
  records: readonly ViewCustomPagesRecord[]
): CustomPageRow[] => {
  const definition = customPageResourceOf(copy)
  return records.map((record) => ({
    ...record,
    statusLabel: resourceCode(definition, 'status', record.status).label,
    codeLabels: record.codes.map((code) => codeLabel(copy, code)),
    record
  }))
}

export const customPageColumnFields: Partial<Record<string, string>> = {
  status: 'statusLabel',
  codes: 'codeLabels'
}

export type CustomPageEntryErrors = Partial<Record<keyof ViewCustomPagesEntry, string>>

function entryErrors(
  entry: ViewCustomPagesEntry,
  repeated: boolean,
  copy: CustomPagesCopy
): CustomPageEntryErrors | undefined {
  const errors: CustomPageEntryErrors = {}
  if (repeated) errors.code = copy.errorRepeatedCode
  if (!entry.connector) errors.connector = copy.errorConnector
  if (!entry.path.startsWith('/')) errors.path = copy.errorPath
  if (entry.ttl === null || entry.ttl < 0 || entry.ttl > 31_536_000) errors.ttl = copy.errorTtl
  if (entry.responseCode !== null && (entry.responseCode < 100 || entry.responseCode > 599))
    errors.responseCode = copy.errorResponseCode
  return Object.keys(errors).length ? errors : undefined
}

export const pageErrors = (
  pages: ViewCustomPagesEntry[],
  copy: CustomPagesCopy = CUSTOM_PAGES_COPY
) =>
  pages.map((entry, index) =>
    entryErrors(entry, pages.findIndex((other) => other.code === entry.code) !== index, copy)
  )

export type CustomPageFieldErrors = Partial<Record<keyof ViewCustomPagesFormValues, string>>

export function customPageErrors(
  values: ViewCustomPagesFormValues,
  copy: CustomPagesCopy = CUSTOM_PAGES_COPY
): CustomPageFieldErrors {
  const errors: CustomPageFieldErrors = {}
  const name = values.name.trim()
  if (!name) errors.name = copy.errorName
  else if (name.length > 250) errors.name = copy.errorNameLength
  if (!values.pages.length) errors.pages = copy.errorNoPages
  else if (pageErrors(values.pages, copy).some(Boolean)) errors.pages = copy.errorFixPages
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
