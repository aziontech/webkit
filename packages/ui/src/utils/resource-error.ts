/** An error a resource request answered with, as the API reports it. */
export interface ResourceError {
  /** The HTTP status, such as 403 or 500. */
  status?: number
  /** A short title for the failure. */
  title?: string
  /** What happened, in one or two sentences. */
  detail?: string
  /** The ID of the failed request, to quote to support. */
  requestId?: string
}

/** What a block's `error` prop takes: a message, or the typed error. */
export type ResourceErrorInput = string | ResourceError | null | undefined

/** The state a failed request puts a page in. */
export type ResourceErrorKind = 'permission' | 'not-found' | 'generic'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined)

const statusOf = (value: Record<string, unknown>) => {
  const status = value['status'] ?? value['statusCode']
  return typeof status === 'number' ? status : undefined
}

export function toResourceError(value: unknown): ResourceError | null {
  if (!value) return null
  if (typeof value === 'string') return { detail: value }
  if (!isRecord(value)) return null
  const error: ResourceError = {
    status: statusOf(value),
    title: text(value['title']),
    detail: text(value['detail']) ?? text(value['message']),
    requestId: text(value['requestId']) ?? text(value['request_id'])
  }
  return Object.fromEntries(Object.entries(error).filter(([, v]) => v !== undefined))
}

export function resourceErrorKind(value: unknown): ResourceErrorKind {
  const status = toResourceError(value)?.status
  if (status === 401 || status === 403) return 'permission'
  if (status === 404 || status === 410) return 'not-found'
  return 'generic'
}

export function resourceErrorMessage(value: unknown): string {
  const error = toResourceError(value)
  return error?.detail ?? error?.title ?? ''
}
