import { A2UI_VERSION } from './a2ui-map'
import type { A2uiComponent, A2uiInput, A2uiSurface } from './a2ui-types'
import type { GenerativeIssue } from './generative-types'

export interface A2uiSurfaceState {
  surfaceId: string
  catalogId?: string
  components: Map<string, A2uiComponent>
  dataModel: unknown
}

const MESSAGE_KEYS = ['createSurface', 'updateComponents', 'updateDataModel', 'deleteSurface']
const SILENT_KEYS = ['callRendererFunction', 'agentFunctionResponse']

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function clone(value: unknown): unknown {
  return value === undefined ? undefined : structuredClone(value)
}

type Container = Record<string, unknown> | unknown[]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isContainer(value: unknown): value is Container {
  return isRecord(value) || Array.isArray(value)
}

function isComponent(value: unknown): value is A2uiComponent {
  return (
    isRecord(value) && typeof value['id'] === 'string' && typeof value['component'] === 'string'
  )
}

function isSurface(value: unknown): value is A2uiSurface {
  return isRecord(value) && Array.isArray(value['components'])
}

function getIn(container: Container, token: string): unknown {
  return Array.isArray(container) ? container[Number(token)] : container[token]
}

function setIn(container: Container, token: string, value: unknown): void {
  if (Array.isArray(container)) container[Number(token)] = value
  else container[token] = value
}

function removeIn(container: Container, token: string): void {
  if (Array.isArray(container)) container.splice(Number(token), 1)
  else delete container[token]
}

export function pointerTokens(pointer: string): string[] {
  if (pointer === '' || pointer === '/') return []
  return pointer
    .replace(/^\//, '')
    .split('/')
    .map((token) => token.replace(/~1/g, '/').replace(/~0/g, '~'))
}

export function readPointer(model: unknown, tokens: string[]): unknown {
  let value = model
  for (const token of tokens) {
    if (Array.isArray(value)) value = /^\d+$/.test(token) ? value[Number(token)] : undefined
    else if (isRecord(value)) value = Object.hasOwn(value, token) ? value[token] : undefined
    else return undefined
  }
  return value
}

function writePointer(model: unknown, tokens: string[], value: unknown): unknown {
  if (!tokens.length) return value === null ? {} : value
  const root: Container = isContainer(model) ? model : {}
  let parent: Container = root
  tokens.forEach((token, index) => {
    if (index === tokens.length - 1) {
      if (value !== null) setIn(parent, token, value)
      else removeIn(parent, token)
      return
    }
    let next = getIn(parent, token)
    if (!isContainer(next)) {
      next = /^\d+$/.test(tokens[index + 1]) ? [] : {}
      setIn(parent, token, next)
    }
    if (isContainer(next)) parent = next
  })
  return root
}

function messagesOf(input: A2uiInput, issues: GenerativeIssue[]): unknown[] | A2uiSurface {
  if (typeof input === 'string') {
    const messages: unknown[] = []
    input.split(/\r?\n/).forEach((line, index) => {
      if (!line.trim()) return
      try {
        const message: unknown = JSON.parse(line)
        messages.push(message)
      } catch {
        issues.push({ path: `lines[${index}]`, message: 'This line is not JSON.' })
      }
    })
    return messages
  }
  if (Array.isArray(input)) return input
  const value: unknown = input
  if (isRecord(value) && Array.isArray(value['messages'])) return value['messages']
  if (isSurface(value)) return value
  return [value]
}

function addComponents(
  state: A2uiSurfaceState,
  components: unknown,
  path: string,
  issues: GenerativeIssue[]
): void {
  if (!Array.isArray(components)) {
    issues.push({ path, message: 'components is not a list.' })
    return
  }
  components.forEach((component: unknown, index) => {
    if (isComponent(component)) {
      state.components.set(component.id, component)
    } else {
      issues.push({
        path: `${path}[${index}]`,
        message: 'A component needs an id and a component type.'
      })
    }
  })
}

function newState(surfaceId: string, catalogId?: unknown): A2uiSurfaceState {
  return {
    surfaceId,
    catalogId: typeof catalogId === 'string' ? catalogId : undefined,
    components: new Map(),
    dataModel: {}
  }
}

function messageBody(
  message: unknown,
  path: string,
  issues: GenerativeIssue[]
): { kind: string; body: Record<string, unknown>; surfaceId: string } | undefined {
  if (!isRecord(message)) {
    issues.push({ path, message: 'A message is a JSON object.' })
    return undefined
  }
  const version = message['version']
  if (version !== undefined && version !== A2UI_VERSION) {
    issues.push({ path, message: `A2UI ${String(version)} is not read; only ${A2UI_VERSION}.` })
    return undefined
  }
  const kind = MESSAGE_KEYS.find((key) => isRecord(message[key]))
  if (!kind) {
    if (!SILENT_KEYS.some((key) => key in message)) {
      issues.push({ path, message: 'Not an A2UI message the adapter knows.' })
    }
    return undefined
  }
  const body = message[kind]
  if (!isRecord(body)) return undefined
  const surfaceId = body['surfaceId']
  if (typeof surfaceId !== 'string') {
    issues.push({ path: `${path}.${kind}`, message: 'surfaceId is missing.' })
    return undefined
  }
  return { kind, body, surfaceId }
}

function createSurface(
  surfaces: Map<string, A2uiSurfaceState>,
  surfaceId: string,
  body: Record<string, unknown>,
  path: string,
  issues: GenerativeIssue[]
): void {
  if (surfaces.has(surfaceId)) {
    issues.push({ path: `${path}.createSurface`, message: `Surface ${surfaceId} already exists.` })
    return
  }
  const state = newState(surfaceId, body['catalogId'])
  if (body['dataModel'] !== undefined) state.dataModel = clone(body['dataModel'])
  if (body['components'] !== undefined) {
    addComponents(state, body['components'], `${path}.createSurface.components`, issues)
  }
  surfaces.set(surfaceId, state)
}

function updateDataModel(
  state: A2uiSurfaceState,
  body: Record<string, unknown>,
  path: string,
  issues: GenerativeIssue[]
): void {
  const tokens = pointerTokens(typeof body['path'] === 'string' ? body['path'] : '/')
  if (tokens.some((token) => UNSAFE_KEYS.has(token))) {
    issues.push({ path: `${path}.updateDataModel.path`, message: 'This path is not written.' })
    return
  }
  state.dataModel = writePointer(state.dataModel, tokens, clone(body['value'] ?? null))
}

function applyMessage(
  surfaces: Map<string, A2uiSurfaceState>,
  message: unknown,
  path: string,
  issues: GenerativeIssue[]
): void {
  const parsed = messageBody(message, path, issues)
  if (!parsed) return
  const { kind, body, surfaceId } = parsed
  if (kind === 'deleteSurface') {
    surfaces.delete(surfaceId)
    return
  }
  if (kind === 'createSurface') {
    createSurface(surfaces, surfaceId, body, path, issues)
    return
  }
  const state = surfaces.get(surfaceId) ?? newState(surfaceId)
  surfaces.set(surfaceId, state)
  if (kind === 'updateComponents') {
    addComponents(state, body['components'], `${path}.updateComponents.components`, issues)
    return
  }
  updateDataModel(state, body, path, issues)
}

export function assembleA2uiSurface(
  input: A2uiInput,
  surfaceId: string | undefined,
  issues: GenerativeIssue[]
): A2uiSurfaceState | undefined {
  const source = messagesOf(input, issues)
  if (!Array.isArray(source)) {
    const id = typeof source.surfaceId === 'string' ? source.surfaceId : 'surface'
    const state = newState(id, source.catalogId)
    if (source.dataModel !== undefined) state.dataModel = clone(source.dataModel)
    addComponents(state, source.components, 'components', issues)
    return state
  }
  const surfaces = new Map<string, A2uiSurfaceState>()
  source.forEach((message, index) => applyMessage(surfaces, message, `messages[${index}]`, issues))
  if (surfaceId !== undefined) {
    const chosen = surfaces.get(surfaceId)
    if (!chosen) issues.push({ path: 'surfaceId', message: `No surface ${surfaceId}.` })
    return chosen
  }
  const [first, ...others] = surfaces.values()
  if (first && others.length) {
    issues.push({
      path: 'surfaceId',
      message: `${surfaces.size} surfaces; drew ${first.surfaceId}. Pass surfaceId to pick another.`
    })
  }
  return first
}
