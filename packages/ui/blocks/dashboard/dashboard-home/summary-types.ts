export type SummaryOperation = 'created' | 'edited' | 'deleted'

export type SummaryZoneStatus = 'active' | 'inactive'

export interface SummaryZone {
  id: string
  name: string
  domain: string
  status: SummaryZoneStatus
  author: string
  modifiedAt: string
}

export interface SummaryActivity {
  id: string
  date: string | Date
  operation: SummaryOperation
  type: string
  resource: string
  email: string
}

export interface SummaryTemplate {
  id: string
  name: string
  icon: string
  description: string
  vendor: string
  version: string
}

export interface SummaryUsage {
  id: string
  label: string
  value: string
}
