import { fireEvent } from '@testing-library/vue'
import { describe, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import CodeEditor from '../components/code/code-editor/code-editor.vue'
import Trace from '../components/code/trace/trace.vue'
import CardListRoot from '../components/data/card-list/card-list.vue'
import FilterMenu from '../components/data/filter-menu/filter-menu.vue'
import PropertyFilter from '../components/data/property-filter/property-filter.vue'
import TransferList, {
  TransferListSource,
  TransferListTarget
} from '../components/data/transfer-list'
import UploadProgress, {
  type UploadProgressItem
} from '../components/feedback/upload-progress/upload-progress.vue'
import Combobox from '../components/input/combobox/combobox.vue'
import MultiSelectRoot from '../components/input/multi-select'
import type { SchemaFormSchema } from '../components/input/schema-form/schema'
import SchemaForm from '../components/input/schema-form/schema-form.vue'
import SelectRoot from '../components/input/select'
import ListingIndexSection from '../components/section/listing-index-section/listing-index-section.vue'
import ListingTableSection from '../components/section/listing-table-section/listing-table-section.vue'
import { hostable } from './hostable'
import {
  calibrateBudgets,
  type Case,
  check,
  measure,
  settle,
  typeInto
} from './performance-harness'

calibrateBudgets()

const MultiSelect = hostable(MultiSelectRoot)

const Select = hostable(SelectRoot)

const CardList = hostable(CardListRoot)

function selectCase(multiple: boolean, preselected = false): Case {
  const options = Array.from({ length: 1000 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }))
  const open = ref(false)
  const search = ref('')
  const filtered = () => {
    const q = search.value.toLowerCase()
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options
  }
  const Root = (multiple ? MultiSelect : Select) as typeof Select
  const Content = (multiple ? MultiSelect.Content : Select.Content) as typeof Select.Content
  const Trigger = (multiple ? MultiSelect.Trigger : Select.Trigger) as typeof Select.Trigger
  const Option = (multiple ? MultiSelect.Item : Select.Item) as typeof Select.Item
  return {
    mount: () => ({
      render: () =>
        h(
          Root,
          {
            modelValue: preselected
              ? multiple
                ? options.slice(990).map((o) => o.value)
                : 'v999'
              : multiple
                ? []
                : '',
            open: open.value,
            'onUpdate:open': (v: boolean) => (open.value = v)
          },
          {
            default: () => [
              h(Trigger),
              h(Content, null, {
                default: () =>
                  filtered().map((o) => h(Option, { key: o.value, value: o.value }, () => o.label))
              })
            ]
          }
        )
    }),
    update: async () => {
      open.value = true
      await settle()
      search.value = '1'
    }
  }
}

function multiSelectTypedCase(): Case {
  const options = Array.from({ length: 1000 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }))
  const open = ref(false)
  return {
    mount: () => ({
      render: () =>
        h(
          MultiSelect,
          {
            modelValue: ['v1', 'v2', 'v3'],
            variant: 'chips',
            searchable: true,
            open: open.value,
            'onUpdate:open': (v: boolean) => (open.value = v),
            'aria-label': 'Options'
          },
          {
            default: () => [
              h(MultiSelect.Trigger),
              h(MultiSelect.Content, null, {
                default: () =>
                  options.map((o) =>
                    h(MultiSelect.Item, { key: o.value, value: o.value }, () => o.label)
                  )
              })
            ]
          }
        )
    }),
    update: async () => {
      open.value = true
      await settle()
      const input = document.querySelector<HTMLInputElement>('input[role="combobox"]')
      if (!input) throw new Error('searchable input missing')
      input.value = '1'
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
  }
}

function multiSelectToggleCase(): Case {
  const options = Array.from({ length: 1000 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }))
  const selected = ref<string[]>(options.map((o) => o.value))
  return {
    mount: () => ({
      render: () =>
        h(
          MultiSelect,
          {
            modelValue: selected.value,
            'onUpdate:modelValue': (v: string[]) => (selected.value = v),
            open: true
          },
          {
            default: () => [
              h(MultiSelect.Trigger),
              h(MultiSelect.Content, null, {
                default: () =>
                  options.map((o) =>
                    h(MultiSelect.Item, { key: o.value, value: o.value }, () => o.label)
                  )
              })
            ]
          }
        )
    }),
    update: async () => {
      const rows = document.body.querySelectorAll<HTMLElement>('[role="option"]')
      for (let i = 0; i < 20; i++) {
        rows[i]?.click()
        await nextTick()
      }
    }
  }
}

function uploadProgressCase(): Case {
  const items = ref<UploadProgressItem[]>(
    Array.from({ length: 1000 }, (_, i) => ({
      id: `f${i}`,
      name: `asset-${i}.png`,
      size: 2048 + i,
      status: 'running',
      progress: i % 90
    }))
  )
  return {
    mount: () => ({
      render: () => h(UploadProgress, { items: items.value, floating: false })
    }),
    update: () => {
      items.value = items.value.map((item) => ({ ...item, progress: (item.progress ?? 0) + 1 }))
    }
  }
}

function listingTableCase(): Case {
  const columns = [
    { key: 'name', label: 'Name', grow: 2 as const },
    { key: 'region', label: 'Region' },
    { key: 'plan', label: 'Plan', align: 'end' as const }
  ]
  const make = (prefix: string) =>
    Array.from({ length: 1000 }, (_, i) => ({
      href: `/customers/${prefix}-${i}`,
      values: { name: `${prefix} ${i}`, region: `Region ${i % 12}`, plan: `Plan ${i % 4}` }
    }))
  const rows = ref(make('Acme'))
  const Host = defineComponent({
    setup: () => () => h(ListingTableSection, { title: 'Customers', columns, data: rows.value })
  })
  return {
    mount: () => Host,
    update: () => {
      rows.value = make('Northwind')
    }
  }
}

function listingIndexCase(): Case {
  const groups = Array.from({ length: 10 }, (_, i) => `Group ${i}`)
  const columns = [
    { key: 'name', label: 'Name', grow: 2 as const },
    { key: 'industry', label: 'Industry' }
  ]
  const rows = Array.from({ length: 1000 }, (_, i) => ({
    href: `/customers/acme-${i}`,
    group: groups[i % groups.length],
    values: { name: `Acme ${i}`, industry: `Industry ${i % 7}` },
    facets: { industry: [`industry-${i % 7}`] }
  }))
  const facets = [
    {
      id: 'industry',
      label: 'Industry',
      allLabel: 'All industries',
      options: Array.from({ length: 7 }, (_, i) => ({
        value: `industry-${i}`,
        label: `Industry ${i}`
      }))
    }
  ]
  const Host = defineComponent({
    setup: () => () =>
      h(ListingIndexSection, {
        title: 'Customers',
        columns,
        data: rows,
        groups,
        facets,
        searchPlaceholder: 'Search customers',
        searchAriaLabel: 'Search customers'
      })
  })
  return {
    mount: () => Host,
    update: async () => {
      const field = document.querySelector<HTMLInputElement>('input[type="text"]')
      if (!field) throw new Error('listing-index-section search field not found')
      field.value = 'acme 12'
      field.dispatchEvent(new Event('input', { bubbles: true }))
    }
  }
}

function comboboxCase(): Case {
  const options = Array.from({ length: 1000 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }))
  return {
    mount: () => ({
      render: () => h(Combobox, { options, ariaLabel: 'Origin', allowCustom: false })
    }),
    update: async () => {
      const input = document.querySelector<HTMLInputElement>('[role="combobox"]')!
      await fireEvent.focus(input)
      await settle()
      await fireEvent.update(input, '1')
    }
  }
}

function schemaFormCase(): Case {
  const properties: Record<string, SchemaFormSchema> = {}
  for (let i = 0; i < 200; i++) {
    properties[`field${i}`] =
      i % 4 === 0
        ? {
            type: 'string',
            title: `Field ${i}`,
            enum: Array.from({ length: 50 }, (_, j) => `v${j}`)
          }
        : i % 4 === 1
          ? { type: 'integer', title: `Field ${i}`, minimum: 0, maximum: 1000 }
          : i % 4 === 2
            ? { type: 'boolean', title: `Field ${i}` }
            : { type: 'string', title: `Field ${i}`, maxLength: 80 }
  }
  const schema: SchemaFormSchema = { type: 'object', properties }
  const value = ref<Record<string, unknown>>({})
  return {
    mount: () => ({
      render: () =>
        h(SchemaForm, {
          schema,
          modelValue: value.value,
          'onUpdate:modelValue': (next: Record<string, unknown>) => (value.value = next)
        })
    }),
    update: () => {
      value.value = { ...value.value, field3: 'acme' }
    }
  }
}

function traceCase(): Case {
  const spans = Array.from({ length: 1000 }, (_, i) => ({
    id: `s${i}`,
    parentId: i === 0 ? undefined : `s${Math.floor((i - 1) / 4)}`,
    name: `span-${i}`,
    service: i % 3 ? 'Network' : 'Compute',
    start: i,
    duration: 10 + (i % 50)
  }))
  return {
    mount: () => ({ render: () => h(Trace, { spans, style: 'width:900px' }) }),
    update: () =>
      typeInto('[data-testid="trace__search"] input, input[data-testid="trace__search"]', 'span-99')
  }
}

function codeEditorCase(change: 'line' | 'char' = 'line'): Case {
  const lines = Array.from({ length: 5000 }, (_, i) => `const value${i} = ${i} * 2`)
  const value = ref(lines.join('\n'))
  return {
    mount: () => ({
      render: () =>
        h(CodeEditor, {
          modelValue: value.value,
          'onUpdate:modelValue': (v: string) => (value.value = v),
          ariaLabel: 'Script'
        })
    }),
    update: async () => {
      if (change === 'line') {
        value.value = `${value.value}\nconst typed = true`
        return
      }
      const mid = Math.floor(value.value.length / 2)
      await typeInto('textarea', `${value.value.slice(0, mid)}x${value.value.slice(mid)}`)
    }
  }
}

function propertyFilterCase(): Case {
  const properties = [
    {
      key: 'host',
      label: 'Host',
      options: Array.from({ length: 1000 }, (_, i) => ({ value: `host-${i}.example.com` }))
    }
  ]
  return {
    mount: () => ({ render: () => h(PropertyFilter, { properties }) }),
    update: async () => {
      const input = document.body.querySelector<HTMLInputElement>('[role="combobox"]')
      input?.focus()
      await settle()
      await typeInto('[role="combobox"]', 'example')
    }
  }
}

function filterMenuCase(): Case {
  const fields = [
    {
      id: 'host',
      label: 'Host',
      options: Array.from({ length: 1000 }, (_, i) => ({
        value: `h${i}`,
        label: `host-${i}.example.com`
      }))
    }
  ]
  const open = ref(false)
  return {
    mount: () => ({
      render: () =>
        h(FilterMenu, {
          fields,
          open: open.value,
          'onUpdate:open': (v: boolean) => (open.value = v)
        })
    }),
    update: async () => {
      open.value = true
      await settle()
      document.body.querySelector<HTMLElement>('[data-testid="filter-menu__field-host"]')?.click()
      await settle()
      await typeInto('[data-testid="filter-menu__panel"] input', '99')
      await settle()
    }
  }
}

function transferListCase(): Case {
  const make = (side: string) =>
    Array.from({ length: 1000 }, (_, i) => ({ id: `${side}${i}`, label: `${side} item ${i}` }))
  const model = ref<[unknown[], unknown[]]>([make('a'), make('b')])
  return {
    mount: () => ({
      render: () =>
        h(
          TransferList,
          {
            modelValue: model.value,
            'onUpdate:modelValue': (v: [unknown[], unknown[]]) => (model.value = v),
            itemKey: 'id'
          },
          {
            default: () => [
              h(TransferListSource, { title: 'Available' }),
              h(TransferListTarget, { title: 'Selected' })
            ]
          }
        )
    }),
    update: () => {
      model.value = [[], [...model.value[0], ...model.value[1]]]
    }
  }
}

function cardsCase(): Case {
  const items = Array.from({ length: 1000 }, (_, i) => ({ id: `c${i}`, name: `Card ${i}` }))
  const selected = ref<string[]>([])
  return {
    mount: () => ({
      render: () =>
        h(
          CardList,
          {
            items,
            selectionMode: 'multiple',
            selectedKeys: selected.value,
            'onUpdate:selectedKeys': (v: string[]) => (selected.value = v)
          },
          { header: ({ item }: { item: { name: string } }) => item.name }
        )
    }),
    update: () => {
      selected.value = items.map((item) => item.id)
    }
  }
}

describe('runtime budgets (perf-budgets.json)', { timeout: 60_000 }, () => {
  it('Select with 1k options: open and filter', async () => {
    check('select-1k', await measure(() => selectCase(false)))
  })
  it('MultiSelect with 1k options: open and filter', async () => {
    check('multi-select-1k', await measure(() => selectCase(true)))
  })
  it('MultiSelect searchable chips with 1k options: open and type', async () => {
    check('multi-select-1k-typed', await measure(multiSelectTypedCase))
  })
  it('MultiSelect with 1k options all selected: toggle 20 of them', async () => {
    check('multi-select-1k-toggle', await measure(multiSelectToggleCase))
  })
  it('UploadProgress with 1k files: mount and one progress tick', async () => {
    check('upload-progress-1k', await measure(uploadProgressCase))
  })
  it('ListingTableSection with 1k rows: mount and replace', async () => {
    check('listing-table-1k', await measure(listingTableCase))
  })
  it('ListingIndexSection with 1k rows: mount and search', async () => {
    check('listing-index-1k', await measure(listingIndexCase))
  })
  it('Select with 1k options and a preselected value: mount names it by label', async () => {
    check('select-1k-preselected', await measure(() => selectCase(false, true)))
  })
  it('MultiSelect with 1k options and 10 preselected values: mount names them by label', async () => {
    check('multi-select-1k-preselected', await measure(() => selectCase(true, true)))
  })
  it('Combobox with 1k options: open and type', async () => {
    check('combobox-1k', await measure(comboboxCase))
  })
  it('SchemaForm with 200 fields: mount and edit one value', async () => {
    check('schema-form-200-fields', await measure(schemaFormCase))
  })
  it('Trace with 1k spans: mount and search', async () => {
    check('trace-1k', await measure(traceCase))
  })
  it('CodeEditor with 5k lines: mount and type', async () => {
    check('code-editor-5k-lines', await measure(() => codeEditorCase()))
  })
  it('CodeEditor with 5k lines: type one character mid-document', async () => {
    check('code-editor-5k-lines-char', await measure(() => codeEditorCase('char')))
  })
  it('PropertyFilter with 1k values: open and search', async () => {
    check('property-filter-1k', await measure(propertyFilterCase))
  })
  it('FilterMenu field with 1k options: open and search', async () => {
    check('filter-menu-1k', await measure(filterMenuCase))
  })
  it('TransferList with 1k items per side: mount and move all', async () => {
    check('transfer-list-1k', await measure(transferListCase))
  })
  it('CardList with 1k items: mount and select all', async () => {
    check('cards-1k', await measure(cardsCase))
  })
})
