import type { GenerativeTree } from '@aziontech/ui/utils/generative'

import type { RpcParams } from './bridge'

export const MCP_APPS_PROTOCOL_VERSION = '2026-01-26'

export const FAILED_TREE: GenerativeTree = [
  {
    component: 'Alert',
    key: 'failed',
    props: { severity: 'warning', title: 'This view could not be drawn.' }
  }
]

const STATUS_LIMIT = 300

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export interface ViewInput {
  tree: GenerativeTree | null
  title: string
}

function readViewInput(value: unknown): ViewInput {
  if (!isRecord(value)) return { tree: null, title: '' }
  const tree = Array.isArray(value['tree']) ? (value['tree'] as GenerativeTree) : null
  const title = typeof value['title'] === 'string' ? value['title'].slice(0, STATUS_LIMIT) : ''
  return { tree, title }
}

export function readToolInput(params: RpcParams): ViewInput {
  return readViewInput(params['arguments'])
}

export interface ViewResult {
  failed: boolean
  input: ViewInput
}

export function readToolResult(params: RpcParams): ViewResult {
  return { failed: params['isError'] === true, input: readViewInput(params['structuredContent']) }
}

export function textOfResult(result: unknown): string {
  if (!isRecord(result) || !Array.isArray(result['content'])) return ''
  for (const item of result['content']) {
    if (isRecord(item) && item['type'] === 'text' && typeof item['text'] === 'string') {
      return item['text'].slice(0, STATUS_LIMIT)
    }
  }
  return ''
}

export function themeOf(context: unknown): 'light' | 'dark' | null {
  if (!isRecord(context)) return null
  const theme = context['theme']
  return theme === 'light' || theme === 'dark' ? theme : null
}
