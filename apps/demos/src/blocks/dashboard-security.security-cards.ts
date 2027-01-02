import type { TableColumn } from '@aziontech/ui/data-table'
import { toast } from '@aziontech/ui/toast'
import { copyText } from '@aziontech/ui/utils/clipboard'
import { type CsvColumn, downloadCsv, toCsv } from '@aziontech/ui/utils/csv'

import type { SecurityCopy } from './dashboard-security.security-copy'
import type { SecurityCardId, SecurityPeriod, SecurityPeriodRange } from './dashboard-security.vue'

/** The fixed part of one card: its title, its query and its CSV columns. */
export interface SecurityCardSpec {
  /** The card title. */
  label: string
  /** One sentence on what the card counts. */
  description: string
  /** Fields the copied query returns. */
  fields: string[]
  /** Order of the rows of the copied query. */
  orderBy: string
  /** The CSV columns. */
  columns: CsvColumn[]
}

/** What a card menu copies and exports. */
export interface SecurityOption {
  /** The query Copy query writes. */
  query: string
  /** The file Download CSV downloads. */
  filename: string
  /** The CSV columns. */
  columns: CsvColumn[]
  /** The CSV rows, read when the export runs. */
  rows: () => object[]
}

const ipColumn = (id: string, header: string): TableColumn => ({
  accessorKey: id,
  id,
  header,
  align: id === 'requests' ? 'end' : 'start',
  sortable: true,
  principal: id === 'remoteAddress'
})

export const ipColumns = (copy: SecurityCopy): TableColumn[] => [
  ipColumn('remoteAddress', copy.columnIpAddress),
  ipColumn('asn', copy.columnNetwork),
  ipColumn('country', copy.columnCountry),
  ipColumn('category', copy.columnMainAttack),
  ipColumn('requests', copy.columnBlockedRequests)
]

export const securityCards = (copy: SecurityCopy): Record<SecurityCardId, SecurityCardSpec> => {
  const blockedColumn: CsvColumn = { header: copy.columnBlockedRequests, id: 'value' }
  return {
    matched: {
      label: copy.matchedTitle,
      description: copy.matchedDescription,
      fields: ['ts', 'action', 'requests'],
      orderBy: 'ts_ASC',
      columns: [
        { header: copy.columnTime, id: 'ts' },
        { header: copy.columnBlocked, id: 'blocked' },
        { header: copy.columnLogged, id: 'logged' }
      ]
    },
    categories: {
      label: copy.categoriesTitle,
      description: copy.categoriesDescription,
      fields: ['attackCategory', 'requests'],
      orderBy: 'requests_DESC',
      columns: [{ header: copy.columnAttackCategory, id: 'name' }, blockedColumn]
    },
    countries: {
      label: copy.countriesTitle,
      description: copy.countriesDescription,
      fields: ['country', 'requests'],
      orderBy: 'requests_DESC',
      columns: [{ header: copy.columnCountry, id: 'name' }, blockedColumn]
    },
    ips: {
      label: copy.ipsTitle,
      description: copy.ipsDescription,
      fields: ['remoteAddress', 'asn', 'country', 'attackCategory', 'requests'],
      orderBy: 'requests_DESC',
      columns: ipColumns(copy).map((column) => ({
        header: String(column.header),
        id: column.id ?? ''
      }))
    }
  }
}

const HOUR = 3_600_000
const periodHours: Record<SecurityPeriod, number> = { '1h': 1, '24h': 24, '7d': 168, '30d': 720 }

export const securityRange = (period: SecurityPeriod): SecurityPeriodRange => {
  const end = new Date()
  return {
    begin: new Date(end.getTime() - periodHours[period] * HOUR).toISOString(),
    end: end.toISOString()
  }
}

export const securityQuery = (card: SecurityCardSpec, range: SecurityPeriodRange): string => {
  const lines = [
    'query {',
    '  securityMetrics(',
    '    limit: 5000',
    '    aggregate: { sum: requests }'
  ]
  lines.push(`    filter: { tsRange: { begin: "${range.begin}", end: "${range.end}" } }`)
  lines.push(`    orderBy: [${card.orderBy}]`, '  ) {')
  for (const field of card.fields) lines.push(`    ${field}`)
  lines.push('  }', '}')
  return lines.join('\n')
}

export const runSecurityOption = async (
  value: string | number,
  option: SecurityOption,
  copy: SecurityCopy
): Promise<void> => {
  if (value !== 'query') {
    downloadCsv(option.filename, toCsv({ columns: option.columns, rows: option.rows() }))
    toast.success(copy.csvExported, { description: option.filename })
    return
  }
  if (await copyText(option.query)) {
    toast.success(copy.queryCopied, { description: copy.queryCopiedDescription })
  } else {
    toast.error(copy.queryCopyFailed)
  }
}
