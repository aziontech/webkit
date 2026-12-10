import { describe, expect, it } from 'vitest'

import { defineResource, resourceCode, type ResourceDefinition } from './resource-definition'

interface NetworkList {
  id: string
  name: string
  type: string
  modifiedAt: Date
}

const networkLists: ResourceDefinition<NetworkList> = {
  id: 'network-lists',
  noun: {
    singular: 'Network List',
    lower: 'network list',
    plural: 'Network Lists',
    pluralLower: 'network lists'
  },
  description: 'IP addresses, ranges and countries that rules match against.',
  columns: [
    { key: 'name', header: 'Name', cell: 'name-link', sortable: true },
    { key: 'id', header: 'ID', cell: 'id', hidden: true },
    { key: 'type', header: 'Type', cell: 'status' },
    { key: 'modifiedAt', header: 'Last modified', cell: 'time', sortable: true }
  ],
  codes: {
    type: {
      ip_cidr: { label: 'IP/CIDR', severity: 'info' },
      countries: { label: 'Countries', severity: 'neutral' }
    }
  },
  filters: [{ key: 'type', label: 'Type', options: ['ip_cidr', 'countries'] }],
  rowActions: [
    { value: 'edit', label: 'Edit' },
    { value: 'delete', label: 'Delete', danger: true }
  ],
  empty: { title: 'No network lists', description: 'Create one to match requests by origin.' },
  firstUse: [
    {
      title: 'Create a network list',
      description: 'Type or paste addresses.',
      actionLabel: 'Create network list'
    }
  ],
  deleteConsequence: 'Rules that match this list stop matching it.',
  form: [
    {
      title: 'General',
      fields: [
        { key: 'name', label: 'Name', control: 'input', required: true },
        { key: 'type', label: 'Type', control: 'radio-group', required: true }
      ]
    }
  ]
}

describe('defineResource', () => {
  it('returns the definition frozen when it is complete', () => {
    const definition = defineResource(networkLists)
    expect(definition.noun.plural).toBe('Network Lists')
    expect(Object.isFrozen(definition)).toBe(true)
  })

  it('names every gap of an incomplete definition', () => {
    const broken = {
      ...networkLists,
      noun: { ...networkLists.noun, lower: ' ' },
      columns: [networkLists.columns[2]!, networkLists.columns[2]!],
      deleteConsequence: ''
    }
    expect(() => defineResource(broken)).toThrow(
      'Resource "network-lists" is incomplete: every noun form is written; the first column is the name link; each column shows a different field; the delete dialog states the consequence.'
    )
  })

  it('rejects two form fields on one key', () => {
    const section = networkLists.form[0]!
    const broken = {
      ...networkLists,
      form: [section, { title: 'Again', fields: [section.fields[0]!] }]
    }
    expect(() => defineResource(broken)).toThrow('each form field edits a different key')
  })
})

describe('resourceCode', () => {
  it('reads the label and severity of a code, and falls back to the code', () => {
    expect(resourceCode(networkLists, 'type', 'ip_cidr')).toEqual({
      label: 'IP/CIDR',
      severity: 'info'
    })
    expect(resourceCode(networkLists, 'type', 'asn')).toEqual({ label: 'asn' })
  })
})
