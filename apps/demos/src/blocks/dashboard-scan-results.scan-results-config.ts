import type { ChartColor } from '@aziontech/ui/chart'
import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/property-filter'
import type { TagSeverity } from '@aziontech/ui/tag'

import type { ScanResultsCopy } from './dashboard-scan-results.scan-results-copy'
import type {
  ScanResultsSource,
  ScanResultsSummary,
  ScanResultsVerdict
} from './dashboard-scan-results.vue'

export const scanFigures = (
  copy: ScanResultsCopy
): { key: keyof ScanResultsSummary; label: string; description: string }[] =>
  (['submitted', 'analyzing', 'last24h', 'flagged', 'held', 'alertsOpen'] as const).map((key) => ({
    key,
    label: copy[key],
    description: copy[`${key}Hint`]
  }))

const verdictTones: Record<ScanResultsVerdict, { severity: TagSeverity; color: ChartColor }> = {
  clean: { severity: 'success', color: 'success' },
  suspicious: { severity: 'warning', color: 'warning' },
  flagged: { severity: 'danger', color: 'danger' },
  pending: { severity: 'neutral', color: 'other' }
}

const verdictKeys = {
  clean: 'verdictClean',
  suspicious: 'verdictSuspicious',
  flagged: 'verdictFlagged',
  pending: 'verdictPending'
} as const satisfies Record<ScanResultsVerdict, keyof ScanResultsCopy>

export const scanVerdict = (copy: ScanResultsCopy, verdict: ScanResultsVerdict) => ({
  label: copy[verdictKeys[verdict]],
  ...verdictTones[verdict]
})

const sourceKeys = {
  inline: 'sourceInline',
  api: 'sourceApi',
  upload: 'sourceUpload',
  scheduled: 'sourceScheduled'
} as const satisfies Record<ScanResultsSource, keyof ScanResultsCopy>

export const scanSourceLabel = (copy: ScanResultsCopy, source: ScanResultsSource): string =>
  copy[sourceKeys[source]]

export const scanFilterProperties = (copy: ScanResultsCopy): FilteringProperty[] => [
  {
    key: 'status',
    label: copy.statusFilter,
    operators: ['=', '!='],
    options: [
      { value: 'analyzing', label: copy.analyzing },
      { value: 'completed', label: copy.completed }
    ]
  },
  {
    key: 'verdict',
    label: copy.verdictFilter,
    operators: ['=', '!='],
    options: (['clean', 'suspicious', 'flagged', 'pending'] as const).map((value) => ({
      value,
      label: copy[verdictKeys[value]]
    }))
  },
  {
    key: 'source',
    label: copy.sourceFilter,
    operators: ['=', '!='],
    options: (Object.keys(sourceKeys) as ScanResultsSource[]).map((value) => ({
      value,
      label: scanSourceLabel(copy, value)
    }))
  },
  {
    key: 'name',
    label: copy.columnName,
    operators: [':', '!:', '=']
  },
  {
    key: 'submitter',
    label: copy.columnSubmitter,
    operators: [':', '!:', '=']
  }
]

export const scanQuery = (search: string): PropertyFilterQuery => ({
  tokens: search ? [{ operator: ':', value: search }] : [],
  operation: 'and'
})

export const scanSearchFields = ['name', 'submitter', 'category', 'type']

const scanColumnShapes: (Omit<TableColumn, 'header'> & {
  headerKey: Extract<keyof ScanResultsCopy, `column${string}`>
})[] = [
  {
    accessorKey: 'name',
    id: 'name',
    headerKey: 'columnName',
    align: 'start',
    sortable: true,
    principal: true,
    grow: 2
  },
  {
    accessorKey: 'verdict',
    id: 'verdict',
    headerKey: 'columnVerdict',
    align: 'start',
    sortable: true,
    minWidth: 112
  },
  {
    accessorKey: 'category',
    id: 'category',
    headerKey: 'columnCategory',
    align: 'start',
    sortable: true,
    minWidth: 112
  },
  {
    accessorKey: 'score',
    id: 'score',
    headerKey: 'columnScore',
    align: 'end',
    sortable: true,
    minWidth: 80
  },
  {
    accessorKey: 'type',
    id: 'type',
    headerKey: 'columnType',
    align: 'start',
    sortable: true,
    minWidth: 128,
    narrow: false
  },
  {
    accessorKey: 'size',
    id: 'size',
    headerKey: 'columnSize',
    align: 'end',
    sortable: true,
    minWidth: 88,
    narrow: false
  },
  {
    accessorKey: 'source',
    id: 'source',
    headerKey: 'columnSource',
    align: 'start',
    sortable: true,
    minWidth: 128,
    narrow: false
  },
  {
    accessorKey: 'submitter',
    id: 'submitter',
    headerKey: 'columnSubmitter',
    align: 'start',
    sortable: true,
    minWidth: 128,
    narrow: false
  },
  {
    accessorKey: 'lastSeen',
    id: 'lastSeen',
    headerKey: 'columnLastSeen',
    align: 'start',
    sortable: true,
    minWidth: 136
  }
]

export const scanColumns = (copy: ScanResultsCopy): TableColumn[] =>
  scanColumnShapes.map(({ headerKey, ...column }) => ({ ...column, header: copy[headerKey] }))

export const formatScanScore = (value: number | null): string =>
  value === null ? '—' : String(value)
