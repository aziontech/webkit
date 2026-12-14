import type { CodeBlockHighlightToken, CodeBlockHighlightTokenType } from '../highlight-code'
import { pushToken } from './tokens'

type CssMode = 'selector' | 'prelude' | 'property' | 'value'

const CSS_TOKEN =
  /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|@[\w-]+|!\s*important\b|#[0-9a-fA-F]{3,8}\b|-?(?:\d+\.?\d*|\.\d+)[a-zA-Z%]*|--[\w-]+|[\w-]+|[{}:;,()]|\s+|\S/g

const opensBlock = (code: string, from: number) => {
  const end = code.slice(from).search(/[{;}]/)
  return end >= 0 && code[from + end] === '{'
}

const classifyValue = (chunk: string, rest: string): CodeBlockHighlightTokenType => {
  if (/^["'#]|^-?[\d.]/.test(chunk)) return 'string'
  if (/^!/.test(chunk)) return 'keyword'
  if (/^[(),]$/.test(chunk)) return 'punctuation'
  if (/^[\w-]+$/.test(chunk) && rest.startsWith('(')) return 'keyword'
  return 'identifier'
}

const splitLines = (tokens: CodeBlockHighlightToken[]): CodeBlockHighlightToken[][] => {
  const lines: CodeBlockHighlightToken[][] = [[]]
  for (const token of tokens) {
    token.text.split('\n').forEach((part, index) => {
      if (index > 0) lines.push([])
      pushToken(lines[lines.length - 1]!, part, token.type)
    })
  }
  return lines.map((line) => (line.length ? line : [{ text: ' ', type: 'identifier' }]))
}

interface CssState {
  depth: CssMode[]
  mode: CssMode
  statementStart: boolean
}

const STATEMENT_END: Record<string, (state: CssState) => void> = {
  '{': (state) => {
    state.depth.push(state.mode)
    state.mode = 'property'
  },
  '}': (state) => {
    state.depth.pop()
    state.mode = state.depth.length ? 'property' : 'selector'
  },
  ';': (state) => {
    state.mode = state.depth.length ? 'property' : 'selector'
  }
}

const classifyChunk = (
  state: CssState,
  chunk: string,
  rest: string
): CodeBlockHighlightTokenType => {
  const end = STATEMENT_END[chunk]
  if (end) {
    end(state)
    state.statementStart = true
    return 'punctuation'
  }
  if (chunk.startsWith('@')) {
    state.mode = 'prelude'
    return 'keyword'
  }
  if (state.mode === 'selector') return chunk === ',' ? 'punctuation' : 'type'
  if (state.mode === 'property') {
    if (chunk === ':') state.mode = 'value'
    return chunk === ':' ? 'punctuation' : 'function'
  }
  return chunk === ':' ? 'punctuation' : classifyValue(chunk, rest)
}

export const highlightCss = (code: string): CodeBlockHighlightToken[][] => {
  const tokens: CodeBlockHighlightToken[] = []
  const state: CssState = { depth: [], mode: 'selector', statementStart: true }

  for (const match of code.matchAll(CSS_TOKEN)) {
    const chunk = match[0]
    if (/^\s+$/.test(chunk)) {
      pushToken(tokens, chunk, 'identifier')
      continue
    }
    if (chunk.startsWith('/*')) {
      pushToken(tokens, chunk, 'comment')
      continue
    }
    if (state.statementStart && state.mode === 'property' && opensBlock(code, match.index))
      state.mode = 'selector'
    state.statementStart = false
    const rest = code.slice(match.index + chunk.length)
    pushToken(tokens, chunk, classifyChunk(state, chunk, rest))
  }

  return splitLines(tokens)
}
