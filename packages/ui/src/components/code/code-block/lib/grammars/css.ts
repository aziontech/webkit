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

export const highlightCss = (code: string): CodeBlockHighlightToken[][] => {
  const tokens: CodeBlockHighlightToken[] = []
  const depth: CssMode[] = []
  let mode: CssMode = 'selector'
  let statementStart = true

  for (const match of code.matchAll(CSS_TOKEN)) {
    const chunk = match[0]
    const at = match.index + chunk.length
    const rest = code.slice(at)

    if (/^\s+$/.test(chunk)) {
      pushToken(tokens, chunk, 'identifier')
      continue
    }
    if (chunk.startsWith('/*')) {
      pushToken(tokens, chunk, 'comment')
      continue
    }
    if (statementStart && mode === 'property' && opensBlock(code, match.index)) mode = 'selector'
    statementStart = false

    if (chunk === '{') {
      depth.push(mode)
      mode = 'property'
      statementStart = true
      pushToken(tokens, chunk, 'punctuation')
    } else if (chunk === '}') {
      depth.pop()
      mode = depth.length ? 'property' : 'selector'
      statementStart = true
      pushToken(tokens, chunk, 'punctuation')
    } else if (chunk === ';') {
      mode = depth.length ? 'property' : 'selector'
      statementStart = true
      pushToken(tokens, chunk, 'punctuation')
    } else if (chunk.startsWith('@')) {
      mode = 'prelude'
      pushToken(tokens, chunk, 'keyword')
    } else if (mode === 'selector') {
      pushToken(tokens, chunk, chunk === ',' ? 'punctuation' : 'type')
    } else if (mode === 'property') {
      if (chunk === ':') mode = 'value'
      pushToken(tokens, chunk, chunk === ':' ? 'punctuation' : 'function')
    } else {
      pushToken(tokens, chunk, chunk === ':' ? 'punctuation' : classifyValue(chunk, rest))
    }
  }

  return splitLines(tokens)
}
