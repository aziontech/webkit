import type { DrawerCopy } from './drawer-copy'

export type ParsedJsonObject = { value: Record<string, unknown> } | { message: string }

export function parseJsonObject(text: string, copy: DrawerCopy): ParsedJsonObject {
  try {
    const parsed: unknown = JSON.parse(text || '{}')
    if (parsed === null || Array.isArray(parsed) || typeof parsed !== 'object')
      return { message: copy.jsonNotObject }
    return { value: parsed as Record<string, unknown> }
  } catch (error) {
    return { message: error instanceof Error ? error.message : copy.jsonNotValid }
  }
}
