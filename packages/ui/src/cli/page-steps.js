export const PAGE_ACTIONS = ['goto', 'click', 'type', 'press', 'select', 'open', 'close', 'expect']

const isSpace = (ch) => /\s/.test(ch)

function readQuoted(source, start) {
  const mark = source[start]
  let value = ''
  let j = start + 1
  while (j < source.length && source[j] !== mark) {
    if (source[j] === '\\' && j + 1 < source.length) j += 1
    value += source[j]
    j += 1
  }
  if (j >= source.length) throw new Error(`unclosed quote in step: ${source}`)
  return { token: { value, quoted: true }, next: j + 1 }
}

function readRegex(source, start) {
  const end = source.slice(start + 1).search(/(?<!\\)\/[a-z]*(\s|$)/)
  if (end < 0) return null
  const close = start + 1 + end
  const flags = source.slice(close + 1).match(/^[a-z]*/)[0]
  const next = close + 1 + flags.length
  return { token: { value: source.slice(start, next), regex: true }, next }
}

function readWord(source, start) {
  let j = start
  while (j < source.length && !isSpace(source[j])) j += 1
  return { token: { value: source.slice(start, j) }, next: j }
}

function readToken(source, start) {
  const ch = source[start]
  if (ch === '"' || ch === "'") return readQuoted(source, start)
  return (ch === '/' && readRegex(source, start)) || readWord(source, start)
}

export function tokenizeStep(text) {
  const tokens = []
  const source = String(text ?? '').trim()
  let i = 0
  while (i < source.length) {
    if (isSpace(source[i])) {
      i += 1
      continue
    }
    const { token, next } = readToken(source, i)
    tokens.push(token)
    i = next
  }
  return tokens
}

function nameOf(token) {
  if (!token) return undefined
  if (!token.regex) return token.value
  const m = token.value.match(/^\/(.*)\/([a-z]*)$/)
  return { source: m[1], flags: m[2] }
}

const isWord = (token, word) =>
  Boolean(token) && !token.quoted && !token.regex && token.value === word

function needTarget(action, args) {
  const [role, name] = args
  if (!role || role.quoted || role.regex)
    throw new Error(`"${action}" needs a role and a name, as in: ${action} button "Save"`)
  if (!name) throw new Error(`"${action} ${role.value}" needs a name in quotes`)
  return { role: role.value, name: nameOf(name) }
}

const PARSERS = {
  goto: (args) => {
    if (!args[0]) throw new Error('"goto" needs a URL or a path')
    return { url: args[0].value }
  },
  click: (args) => needTarget('click', args),
  open: (args) => needTarget('open', args),
  type: (args) => {
    const target = needTarget('type', args)
    if (!args[2])
      throw new Error('"type" needs the text to type, as in: type textbox "Name" "shop-api"')
    return { ...target, text: args[2].value }
  },
  select: (args) => {
    const target = needTarget('select', args)
    if (!args[2])
      throw new Error('"select" needs the option, as in: select combobox "Region" "Europe"')
    return { ...target, option: nameOf(args[2]) }
  },
  press: (args) => {
    if (args.length === 1) return { key: args[0].value }
    if (args.length === 3) return { ...needTarget('press', args), key: args[2].value }
    throw new Error(
      '"press" takes a key, or a role, a name and a key: press textbox "Prompt" Enter'
    )
  },
  close: () => ({}),
  expect: (args) => {
    const absent = isWord(args[0], 'no')
    const rest = absent ? args.slice(1) : args
    const flag = absent ? { absent: true } : {}
    if (!isWord(rest[0], 'text')) return { ...flag, ...needTarget('expect', rest) }
    if (!rest[1]) throw new Error('"expect text" needs the text in quotes')
    return { ...flag, text: nameOf(rest[1]) }
  }
}

const ALIASES = { fill: 'type' }

const unknownAction = (name) =>
  new Error(`unknown action "${name}"; use one of ${PAGE_ACTIONS.join(', ')}`)

export function parseStep(input) {
  if (input && typeof input === 'object') {
    if (!PAGE_ACTIONS.includes(input.action)) throw unknownAction(input.action)
    return { ...input }
  }
  const [head, ...args] = tokenizeStep(input)
  if (!head) throw new Error('empty step')
  const lower = head.value.toLowerCase()
  const action = ALIASES[lower] ?? lower
  if (!PARSERS[action]) throw unknownAction(head.value)
  return { action, ...PARSERS[action](args) }
}

export const quote = (value) => {
  if (value && typeof value === 'object') return `/${value.source}/${value.flags ?? ''}`
  return JSON.stringify(String(value))
}

const FORMATTERS = {
  goto: (step) => `goto ${step.url}`,
  type: (step, target) => `type ${target} ${quote(step.text)}`,
  select: (step, target) => `select ${target} ${quote(step.option)}`,
  press: (step, target) => (target ? `press ${target} ${step.key}` : `press ${step.key}`),
  close: () => 'close',
  expect: (step, target) => {
    const no = step.absent ? 'no ' : ''
    return step.role ? `expect ${no}${target}` : `expect ${no}text ${quote(step.text)}`
  }
}

export function formatStep(step) {
  const target = step.role ? `${step.role} ${quote(step.name)}` : ''
  const format = FORMATTERS[step.action]
  return format ? format(step, target) : `${step.action} ${target}`
}
