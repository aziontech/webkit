import type { CodeBlockHighlightToken } from '../highlight-code'
import { JS_LINE_COMMENT, withLineComment } from './comments'
import { highlightJavaScriptLine } from './javascript'
import { pushToken } from './tokens'

type Block = 'markup' | 'script' | 'style'

type MarkupState = {
  block: Block
  inTag: boolean
  tagName: string
  closing: boolean
  inComment: boolean
  quote: '' | '"' | "'"
}

const RAW_BLOCKS = new Set(['script', 'style'])

const scriptLine = (line: string) => withLineComment(line, JS_LINE_COMMENT, highlightJavaScriptLine)

const interpolation = (tokens: CodeBlockHighlightToken[], expression: string) => {
  pushToken(tokens, '{{', 'punctuation')
  for (const token of highlightJavaScriptLine(expression)) pushToken(tokens, token.text, token.type)
  pushToken(tokens, '}}', 'punctuation')
}

const readComment = (line: string, start: number, tokens: CodeBlockHighlightToken[]) => {
  const end = line.indexOf('-->', start)
  const stop = end === -1 ? line.length : end + 3
  pushToken(tokens, line.slice(start, stop), 'comment')
  return { next: stop, open: end === -1 }
}

const readTag = (
  line: string,
  start: number,
  state: MarkupState,
  tokens: CodeBlockHighlightToken[]
) => {
  let index = start
  while (index < line.length) {
    const rest = line.slice(index)
    if (state.quote) {
      const close = rest.indexOf(state.quote)
      const stop = close === -1 ? rest.length : close + 1
      pushToken(tokens, rest.slice(0, stop), 'string')
      if (close !== -1) state.quote = ''
      index += stop
      continue
    }
    const space = /^\s+/.exec(rest)
    if (space) {
      pushToken(tokens, space[0], 'identifier')
      index += space[0].length
      continue
    }
    const end = /^\/?>/.exec(rest)
    if (end) {
      pushToken(tokens, end[0], 'punctuation')
      index += end[0].length
      state.inTag = false
      if (!state.closing && end[0] === '>' && RAW_BLOCKS.has(state.tagName))
        state.block = state.tagName as Block
      return index
    }
    if (rest[0] === '"' || rest[0] === "'") {
      const close = rest.indexOf(rest[0], 1)
      const stop = close === -1 ? rest.length : close + 1
      if (close === -1) state.quote = rest[0]
      pushToken(tokens, rest.slice(0, stop), 'string')
      index += stop
      continue
    }
    if (rest[0] === '=') {
      pushToken(tokens, '=', 'punctuation')
      index += 1
      continue
    }
    const name = /^[^\s=/>"']+/.exec(rest)
    const text = name ? name[0] : rest[0]
    pushToken(tokens, text, 'function')
    index += text.length
  }
  return index
}

const readMarkup = (line: string, state: MarkupState, tokens: CodeBlockHighlightToken[]) => {
  let index = 0
  while (index < line.length) {
    if (state.inComment) {
      const { next, open } = readComment(line, index, tokens)
      state.inComment = open
      index = next
      continue
    }
    if (state.inTag) {
      index = readTag(line, index, state, tokens)
      if (state.block !== 'markup') return index
      continue
    }
    const rest = line.slice(index)
    if (rest.startsWith('<!--')) {
      const { next, open } = readComment(line, index, tokens)
      state.inComment = open
      index = next
      continue
    }
    const declaration = /^<[!?][^>]*>?/.exec(rest)
    if (declaration) {
      pushToken(tokens, declaration[0], 'comment')
      index += declaration[0].length
      continue
    }
    const open = /^<(\/?)([A-Za-z][\w.:-]*)/.exec(rest)
    if (open) {
      pushToken(tokens, `<${open[1]}`, 'punctuation')
      pushToken(tokens, open[2], 'type')
      state.inTag = true
      state.closing = open[1] === '/'
      state.tagName = open[2].toLowerCase()
      index += open[0].length
      continue
    }
    const moustache = /^\{\{([\s\S]*?)\}\}/.exec(rest)
    if (moustache) {
      interpolation(tokens, moustache[1])
      index += moustache[0].length
      continue
    }
    const text = /^[^<{]+|^[<{]/.exec(rest)?.[0] ?? rest
    pushToken(tokens, text, 'identifier')
    index += text.length
  }
  return index
}

const readRaw = (line: string, state: MarkupState, tokens: CodeBlockHighlightToken[]) => {
  const close = line.toLowerCase().indexOf(`</${state.block}`)
  const body = close === -1 ? line : line.slice(0, close)
  const parts =
    state.block === 'script' ? scriptLine(body) : [{ text: body, type: 'identifier' as const }]
  for (const part of body ? parts : []) pushToken(tokens, part.text, part.type)
  if (close === -1) return line.length
  state.block = 'markup'
  return close
}

const highlightLine = (line: string, state: MarkupState): CodeBlockHighlightToken[] => {
  const tokens: CodeBlockHighlightToken[] = []
  let rest = line
  while (rest) {
    const used =
      state.block === 'markup' ? readMarkup(rest, state, tokens) : readRaw(rest, state, tokens)
    rest = rest.slice(used)
  }
  return tokens.length ? tokens : [{ text: line || ' ', type: 'identifier' }]
}

export const highlightMarkup = (code: string): CodeBlockHighlightToken[][] => {
  const state: MarkupState = {
    block: 'markup',
    inTag: false,
    tagName: '',
    closing: false,
    inComment: false,
    quote: ''
  }
  return code.split('\n').map((line) => highlightLine(line, state))
}
