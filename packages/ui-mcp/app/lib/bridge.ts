export type RpcParams = Record<string, unknown>

export interface RpcError {
  code: number
  message: string
}

export interface RpcMessage {
  jsonrpc: '2.0'
  id?: number | string
  method?: string
  params?: RpcParams
  result?: unknown
  error?: RpcError
}

export interface McpAppBridge {
  request: (method: string, params: RpcParams) => Promise<unknown>
  notify: (method: string, params: RpcParams) => void
  onNotification: (method: string, handler: (params: RpcParams) => void) => void
  onRequest: (method: string, handler: (params: RpcParams) => unknown) => void
  dispose: () => void
}

class McpAppRequestError extends Error {
  readonly code: number

  constructor(error: RpcError) {
    super(error.message)
    this.code = error.code
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const paramsOf = (value: unknown): RpcParams => (isRecord(value) ? value : {})

function readError(value: unknown): RpcError {
  if (!isRecord(value)) return { code: -32603, message: 'The host answered with an error.' }
  return {
    code: typeof value['code'] === 'number' ? value['code'] : -32603,
    message:
      typeof value['message'] === 'string' ? value['message'] : 'The host answered with an error.'
  }
}

export function createMcpAppBridge(host: Window, self: Window = window): McpAppBridge {
  let nextId = 1
  const pending = new Map<
    number | string,
    { resolve: (value: unknown) => void; reject: (reason: Error) => void }
  >()
  const notifications = new Map<string, (params: RpcParams) => void>()
  const requests = new Map<string, (params: RpcParams) => unknown>()

  const post = (message: RpcMessage) => host.postMessage(message, '*')

  async function answer(id: number | string, method: string, params: RpcParams) {
    const handler = requests.get(method)
    if (!handler) {
      post({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } })
      return
    }
    try {
      post({ jsonrpc: '2.0', id, result: (await handler(params)) ?? {} })
    } catch (error) {
      post({
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: error instanceof Error ? error.message : String(error) }
      })
    }
  }

  function onMessage(event: MessageEvent) {
    if (event.source !== host) return
    const data: unknown = event.data
    if (!isRecord(data) || data['jsonrpc'] !== '2.0') return
    const id = data['id']
    const method = data['method']
    const hasId = typeof id === 'number' || typeof id === 'string'
    if (typeof method === 'string') {
      if (hasId) void answer(id, method, paramsOf(data['params']))
      else notifications.get(method)?.(paramsOf(data['params']))
      return
    }
    if (!hasId) return
    const waiting = pending.get(id)
    if (!waiting) return
    pending.delete(id)
    if ('error' in data) waiting.reject(new McpAppRequestError(readError(data['error'])))
    else waiting.resolve(data['result'])
  }

  self.addEventListener('message', onMessage)

  return {
    request(method, params) {
      const id = nextId++
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject })
        post({ jsonrpc: '2.0', id, method, params })
      })
    },
    notify(method, params) {
      post({ jsonrpc: '2.0', method, params })
    },
    onNotification(method, handler) {
      notifications.set(method, handler)
    },
    onRequest(method, handler) {
      requests.set(method, handler)
    },
    dispose() {
      self.removeEventListener('message', onMessage)
      for (const waiting of pending.values()) waiting.reject(new Error('The view closed.'))
      pending.clear()
    }
  }
}
