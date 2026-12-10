import type { ChartColor } from '@aziontech/ui/chart'
import type { TableColumn } from '@aziontech/ui/data-table'
import type { TagSeverity } from '@aziontech/ui/tag'

import type {
  ScanResultsSource,
  ScanResultsSummary,
  ScanResultsVerdict
} from './dashboard-scan-results.vue'
import type { ScanResultsCopy } from './scan-results-copy'

/** One option of a Submissions filter. */
export interface ScanFilterOption {
  /** The value the filter writes. */
  value: string
  /** The label the filter shows. */
  label: string
}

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

export const scanStatusOptions = (copy: ScanResultsCopy): ScanFilterOption[] => [
  { value: 'all', label: copy.anyStatus },
  { value: 'analyzing', label: copy.analyzing },
  { value: 'completed', label: copy.completed }
]

export const scanVerdictOptions = (copy: ScanResultsCopy): ScanFilterOption[] => [
  { value: 'all', label: copy.anyVerdict },
  ...(['clean', 'suspicious', 'flagged'] as const).map((value) => ({
    value,
    label: copy[verdictKeys[value]]
  }))
]

export const scanSourceOptions = (copy: ScanResultsCopy): ScanFilterOption[] => [
  { value: 'all', label: copy.anySource },
  ...(Object.keys(sourceKeys) as ScanResultsSource[]).map((value) => ({
    value,
    label: scanSourceLabel(copy, value)
  }))
]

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

const sizeUnits = ['B', 'KB', 'MB', 'GB']

export const formatScanSize = (
  value: number,
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
): string => {
  let size = value
  let unit = 0
  while (size >= 1000 && unit < sizeUnits.length - 1) {
    size /= 1000
    unit += 1
  }
  return `${formatNumber(size, { minimumFractionDigits: unit ? 1 : 0, maximumFractionDigits: unit ? 1 : 0 })} ${sizeUnits[unit]}`
}

export const formatScanScore = (value: number | null): string =>
  value === null ? '—' : String(value)
