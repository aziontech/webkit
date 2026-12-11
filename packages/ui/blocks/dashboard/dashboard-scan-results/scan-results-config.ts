import type { ChartColor } from '@aziontech/ui/chart'
import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/property-filter'
import type { TagSeverity } from '@aziontech/ui/tag'

import type {
  ScanResultsSource,
  ScanResultsSummary,
  ScanResultsVerdict
} from './dashboard-scan-results.vue'

export const scanFigures: {
  key: keyof ScanResultsSummary
  label: string
  description: string
}[] = [
  {
    key: 'submitted',
    label: 'Submitted',
    description: 'Items sent for analysis in the selected period.'
  },
  {
    key: 'analyzing',
    label: 'In analysis',
    description: 'Items waiting for a verdict right now.'
  },
  {
    key: 'last24h',
    label: 'Last 24 hours',
    description: 'Items submitted in the last 24 hours.'
  },
  {
    key: 'flagged',
    label: 'Flagged',
    description: 'Items whose verdict marks them as harmful.'
  },
  {
    key: 'held',
    label: 'Held for a verdict',
    description: 'Deliveries paused until their analysis finishes.'
  },
  {
    key: 'alertsOpen',
    label: 'Open alerts',
    description: 'Items delivered before they were flagged that nobody has reviewed yet.'
  }
]

export const scanVerdicts: Record<
  ScanResultsVerdict,
  { label: string; severity: TagSeverity; color: ChartColor }
> = {
  clean: {
    label: 'Clean',
    severity: 'success',
    color: 'success'
  },
  suspicious: {
    label: 'Suspicious',
    severity: 'warning',
    color: 'warning'
  },
  flagged: {
    label: 'Flagged',
    severity: 'danger',
    color: 'danger'
  },
  pending: {
    label: 'Pending',
    severity: 'neutral',
    color: 'other'
  }
}

export const scanSourceLabels: Record<ScanResultsSource, string> = {
  inline: 'Inline scan',
  api: 'API submission',
  upload: 'Manual upload',
  scheduled: 'Scheduled scan'
}

export const scanFilterProperties: FilteringProperty[] = [
  {
    key: 'status',
    label: 'Status',
    operators: ['=', '!='],
    options: [
      { value: 'analyzing', label: 'In analysis' },
      { value: 'completed', label: 'Completed' }
    ]
  },
  {
    key: 'verdict',
    label: 'Verdict',
    operators: ['=', '!='],
    options: (['clean', 'suspicious', 'flagged', 'pending'] as const).map((value) => ({
      value,
      label: scanVerdicts[value].label
    }))
  },
  {
    key: 'source',
    label: 'Source',
    operators: ['=', '!='],
    options: (Object.keys(scanSourceLabels) as ScanResultsSource[]).map((value) => ({
      value,
      label: scanSourceLabels[value]
    }))
  },
  {
    key: 'name',
    label: 'Name',
    operators: [':', '!:', '=']
  },
  {
    key: 'submitter',
    label: 'First submitter',
    operators: [':', '!:', '=']
  }
]

export const scanSearchFields = ['name', 'submitter', 'category', 'type']

export const scanColumns: TableColumn[] = [
  {
    accessorKey: 'name',
    id: 'name',
    header: 'Name',
    align: 'start',
    sortable: true,
    principal: true,
    grow: 2
  },
  {
    accessorKey: 'verdict',
    id: 'verdict',
    header: 'Verdict',
    align: 'start',
    sortable: true,
    minWidth: 112
  },
  {
    accessorKey: 'category',
    id: 'category',
    header: 'Category',
    align: 'start',
    sortable: true,
    minWidth: 112
  },
  {
    accessorKey: 'score',
    id: 'score',
    header: 'Score',
    align: 'end',
    sortable: true,
    minWidth: 80
  },
  {
    accessorKey: 'type',
    id: 'type',
    header: 'Type',
    align: 'start',
    sortable: true,
    minWidth: 128,
    narrow: false
  },
  {
    accessorKey: 'size',
    id: 'size',
    header: 'Size',
    align: 'end',
    sortable: true,
    minWidth: 88,
    narrow: false
  },
  {
    accessorKey: 'source',
    id: 'source',
    header: 'Source',
    align: 'start',
    sortable: true,
    minWidth: 128,
    narrow: false
  },
  {
    accessorKey: 'submitter',
    id: 'submitter',
    header: 'First submitter',
    align: 'start',
    sortable: true,
    minWidth: 128,
    narrow: false
  },
  {
    accessorKey: 'lastSeen',
    id: 'lastSeen',
    header: 'Last seen',
    align: 'start',
    sortable: true,
    minWidth: 136
  }
]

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
