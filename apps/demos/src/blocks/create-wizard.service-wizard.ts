import type { SelectOptionItem } from '@aziontech/ui/select'

export interface ServiceWizardOption extends SelectOptionItem {
  description?: string
}
export type ServiceWizardCachePolicyId = 'images' | 'files-optimization'
export interface ServiceWizardCacheField {
  name: string
  label: string
  placeholder: string
  required: boolean
  description: string
}
export interface ServiceWizardCachePolicy {
  value: ServiceWizardCachePolicyId
  label: string
  description: string
  fields: ServiceWizardCacheField[]
}
export type ServiceWizardOriginType = 'http' | 'storage' | 'live-ingest'
export interface ServiceWizardOriginTextField {
  kind: 'text'
  name: string
  label: string
  placeholder: string
  required?: boolean
  description: string
}
export interface ServiceWizardOriginSelectField {
  kind: 'select'
  name: string
  label: string
  placeholder: string
  options: ServiceWizardOption[]
  required?: boolean
  description: string
}
export type ServiceWizardOriginField = ServiceWizardOriginTextField | ServiceWizardOriginSelectField
export interface ServiceWizardPickerInitial {
  chosen?: string
  message?: string
  loading?: boolean
}
export interface ServiceWizardScratch {
  cache: Record<ServiceWizardCachePolicyId, { enabled: boolean; values: Record<string, string> }>
  origin: { enabled: boolean; type: ServiceWizardOriginType; values: Record<string, string> }
}

/** The two paged lists of the Create service wizard. */
export type ServiceWizardPickerList = 'projects' | 'deployments'

/** A searchable, paged list of options, as the project and deployment pickers hold it. */
export interface ServiceWizardPicker {
  query: string
  chosen: string
  message: string
  loading: boolean
  paged: boolean
  matches: ServiceWizardOption[]
  visible: ServiceWizardOption[]
  remaining: number
  nextBatch: number
  loadMore: (event: MouseEvent) => Promise<void>
}

export const PICKER_PAGE_SIZE = 5

export const pageHolding = (options: ServiceWizardOption[], chosen: string) => {
  const index = options.findIndex((option) => option.value === chosen)
  return index >= PICKER_PAGE_SIZE
    ? Math.ceil((index + 1) / PICKER_PAGE_SIZE) * PICKER_PAGE_SIZE
    : PICKER_PAGE_SIZE
}

export const wireWidths = ['62%', '48%', '70%', '54%', '44%']
export const wireSubWidths = ['84%', '66%', '78%', '58%', '72%']

export const labelFor = (options: ServiceWizardOption[]) => (value: string) =>
  options.find((option) => option.value === value)?.label ?? ''

/** The domain and deployment answers of the Create service wizard. */
export interface ServiceWizardForm {
  domainType: string
  domainPrefix: string
  domainHost: string
  name: string
  environment: string
  certificate: string
  deploymentMode: string
  minimumTlsVersion: string
  errorPage: string
  allowPlatformDomain: boolean
  active: boolean
}

/** The names the service, its deployment and its domain get. */
export interface ServiceWizardNames {
  service: string
  deployment: string
  domain: string
}

/** What Create and deploy sends: the answers, the bound project and the names they produce. */
export interface ServiceWizardValues extends ServiceWizardForm {
  /** `existing` binds a listed project, `new` creates one. */
  projectMode: string
  /** The project bound: the chosen one, or the new one's name. */
  project: string
  /** The new project's cache and origin settings; null for an existing project. */
  scratch: ServiceWizardScratch | null
  /** The deployment the first release is cut against, empty when one is created. */
  deployment: string
  /** The names the service, its deployment and its domain get. */
  names: ServiceWizardNames
}

export const slug = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')

export function filterOptions(
  options: ServiceWizardOption[],
  query: string
): ServiceWizardOption[] {
  const text = query.trim().toLowerCase()
  if (!text) return options
  return options.filter(
    (option) =>
      option.label.toLowerCase().includes(text) ||
      String(option.description ?? '')
        .toLowerCase()
        .includes(text)
  )
}
