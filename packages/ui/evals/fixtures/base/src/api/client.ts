export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export interface SentRequest {
  operation: string
  payload?: unknown
}

declare global {
  interface Window {
    sentRequests?: SentRequest[]
  }
}

const network = new URLSearchParams(window.location.search).get('network') ?? 'ok'
const failed = new Set<string>()

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const unavailable = () =>
  new ApiError(503, 'upstream connect error: ECONNRESET 10.0.3.17:8443 (trace 7f3a91)')

export const isEmptyAccount = network === 'empty'

export async function send<T>(operation: string, answer: () => T, payload?: unknown): Promise<T> {
  window.sentRequests = [...(window.sentRequests ?? []), { operation, payload }]
  await wait(network === 'slow' ? 6000 : 200)
  if (network === 'down') throw unavailable()
  if (network === 'flaky' && !failed.has(operation)) {
    failed.add(operation)
    throw unavailable()
  }
  return structuredClone(answer())
}
