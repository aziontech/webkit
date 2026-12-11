import { ref } from 'vue'

import { sampleService, sampleServiceWithoutArguments } from '../blocks/edit-function.sample'
import type { FunctionEditorEnvironment, FunctionEditorValues } from '../blocks/edit-function.vue'

export interface FunctionRecord {
  id: string
  name: string
  runtime: string
  executionEnvironment: FunctionEditorEnvironment
  active: boolean
  code: string
  defaultArgs: Record<string, unknown>
  instances: number
  invocations: number
  errors: number
  medianDuration: number
  owner: string
  createdAt: Date
  modifiedAt: Date
}

export const ENVIRONMENT_LABEL: Record<FunctionEditorEnvironment, string> = {
  request: 'On request',
  gateway: 'At the gateway'
}

const handler = (body: string) => `export async function handleRequest(request, args = {}) {
${body}
}
`

const seed: FunctionRecord[] = [
  {
    id: '40122',
    name: 'image-resizer',
    runtime: 'JavaScript',
    executionEnvironment: 'request',
    active: true,
    code: sampleService.code,
    defaultArgs: sampleService.defaultArgs,
    instances: 3,
    invocations: 184_220,
    errors: 41,
    medianDuration: 38,
    owner: 'Jane Doe',
    createdAt: new Date(Date.UTC(2026, 8, 4, 13, 20)),
    modifiedAt: new Date(Date.UTC(2026, 11, 8, 16, 42))
  },
  {
    id: '40131',
    name: 'auth-handler',
    runtime: 'JavaScript',
    executionEnvironment: 'gateway',
    active: true,
    code: sampleServiceWithoutArguments.code,
    defaultArgs: {},
    instances: 2,
    invocations: 92_604,
    errors: 1_208,
    medianDuration: 6,
    owner: 'John Smith',
    createdAt: new Date(Date.UTC(2026, 7, 19, 9, 5)),
    modifiedAt: new Date(Date.UTC(2026, 11, 7, 11, 18))
  },
  {
    id: '40147',
    name: 'geo-redirect',
    runtime: 'JavaScript',
    executionEnvironment: 'request',
    active: true,
    code: handler(`  const country = request.headers.get('x-country') ?? 'US'
  const target = args.routes?.[country]
  if (!target) return fetch(request)
  return Response.redirect(target, 302)`),
    defaultArgs: { routes: { BR: 'https://example.com/pt-br', DE: 'https://example.com/de' } },
    instances: 1,
    invocations: 51_930,
    errors: 0,
    medianDuration: 4,
    owner: 'Alex Morgan',
    createdAt: new Date(Date.UTC(2026, 9, 2, 15, 40)),
    modifiedAt: new Date(Date.UTC(2026, 11, 2, 10, 3))
  },
  {
    id: '40158',
    name: 'ab-test-router',
    runtime: 'JavaScript',
    executionEnvironment: 'request',
    active: true,
    code: handler(`  const bucket = Math.random() < args.split ? 'b' : 'a'
  const url = new URL(request.url)
  url.pathname = \`/\${bucket}\${url.pathname}\`
  return fetch(url.toString(), request)`),
    defaultArgs: { split: 0.5 },
    instances: 2,
    invocations: 23_115,
    errors: 12,
    medianDuration: 9,
    owner: 'Sam Lee',
    createdAt: new Date(Date.UTC(2026, 9, 21, 12, 0)),
    modifiedAt: new Date(Date.UTC(2026, 10, 28, 18, 25))
  },
  {
    id: '40163',
    name: 'header-rewriter',
    runtime: 'JavaScript',
    executionEnvironment: 'request',
    active: false,
    code: handler(`  const response = await fetch(request)
  for (const [name, value] of Object.entries(args.headers ?? {})) {
    response.headers.set(name, value)
  }
  return response`),
    defaultArgs: { headers: { 'x-frame-options': 'DENY' } },
    instances: 0,
    invocations: 0,
    errors: 0,
    medianDuration: 0,
    owner: 'Priya Patel',
    createdAt: new Date(Date.UTC(2026, 10, 3, 8, 30)),
    modifiedAt: new Date(Date.UTC(2026, 10, 14, 9, 12))
  },
  {
    id: '40170',
    name: 'bot-score',
    runtime: 'JavaScript',
    executionEnvironment: 'gateway',
    active: true,
    code: handler(`  const agent = request.headers.get('user-agent') ?? ''
  const score = args.blocked.some((word) => agent.includes(word)) ? 0 : 100
  if (score < args.threshold) return new Response('Forbidden', { status: 403 })
  return fetch(request)`),
    defaultArgs: { threshold: 30, blocked: ['curl', 'python-requests'] },
    instances: 4,
    invocations: 310_482,
    errors: 87,
    medianDuration: 3,
    owner: 'Jane Doe',
    createdAt: new Date(Date.UTC(2026, 6, 28, 17, 10)),
    modifiedAt: new Date(Date.UTC(2026, 11, 5, 14, 51))
  }
]

export const functions = ref<FunctionRecord[]>(seed)

export const functionPath = (name: string) => `/app/functions/${name}`

export const findFunction = (name: string) => functions.value.find((record) => record.name === name)

export function saveFunction(name: string, values: FunctionEditorValues): FunctionRecord | null {
  const record = findFunction(name)
  if (!record) return null
  Object.assign(record, values, { modifiedAt: new Date() })
  return record
}

export function cloneFunction(name: string): FunctionRecord | null {
  const record = findFunction(name)
  if (!record) return null
  let copyName = `${record.name}-copy`
  for (let index = 2; findFunction(copyName); index += 1) copyName = `${record.name}-copy-${index}`
  const copy: FunctionRecord = {
    ...record,
    id: String(Math.max(...functions.value.map((item) => Number(item.id))) + 1),
    name: copyName,
    defaultArgs: JSON.parse(JSON.stringify(record.defaultArgs)),
    instances: 0,
    invocations: 0,
    errors: 0,
    medianDuration: 0,
    createdAt: new Date(),
    modifiedAt: new Date()
  }
  functions.value = [copy, ...functions.value]
  return copy
}

export function removeFunctions(ids: string[]) {
  functions.value = functions.value.filter((record) => !ids.includes(record.id))
}

const HOURS = 24

const seedOf = (text: string) =>
  [...text].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7)

export function invocationTrend(name: string, total: number): number[] {
  let state = seedOf(name) || 1
  const noise = () => {
    state = (state * 1_103_515_245 + 12_345) >>> 0
    return state / 4_294_967_296
  }
  const phase = noise() * HOURS
  const weights = Array.from({ length: HOURS }, (_, hour) => {
    const daily = 1 + 0.45 * Math.sin(((hour + phase) / HOURS) * Math.PI * 2)
    return Math.max(0.05, daily * (0.9 + noise() * 0.2))
  })
  const sum = weights.reduce((acc, weight) => acc + weight, 0)
  return weights.map((weight) => Math.round((weight / sum) * total))
}
