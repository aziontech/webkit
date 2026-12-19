const OPEN = { '{': '}', '[': ']', '(': ')' }
const CLOSE = new Set(['}', ']', ')'])

function skipString(text, at) {
  const quote = text[at]
  let i = at + 1
  while (i < text.length) {
    const char = text[i]
    if (char === '\\') {
      i += 2
      continue
    }
    if (quote === '`' && char === '$' && text[i + 1] === '{') {
      i = skipGroup(text, i + 1)
      continue
    }
    if (char === quote) return i + 1
    i += 1
  }
  return i
}

function skipGroup(text, at) {
  const close = OPEN[text[at]]
  let i = at + 1
  while (i < text.length) {
    const char = text[i]
    if (char === "'" || char === '"' || char === '`') {
      i = skipString(text, i)
      continue
    }
    if (OPEN[char]) {
      i = skipGroup(text, i)
      continue
    }
    if (char === close) return i + 1
    i += 1
  }
  return i
}

export function splitTopLevel(body) {
  const parts = []
  let start = 0
  let i = 0
  while (i < body.length) {
    const char = body[i]
    if (char === "'" || char === '"' || char === '`') {
      i = skipString(body, i)
      continue
    }
    if (OPEN[char]) {
      i = skipGroup(body, i)
      continue
    }
    if (char === ',' || CLOSE.has(char)) {
      parts.push(body.slice(start, i))
      start = i + 1
    }
    i += 1
  }
  parts.push(body.slice(start))
  return parts.map((part) => part.trim()).filter(Boolean)
}

export function groupBody(text, open) {
  const end = skipGroup(text, open)
  return text.slice(open + 1, end - 1)
}

export function objectProps(source) {
  const text = source.trim()
  if (!text.startsWith('{')) return null
  const props = {}
  for (const part of splitTopLevel(groupBody(text, 0))) {
    const match = /^([A-Za-z_$][\w$]*|'[^']*')\s*:\s*([\s\S]*)$/.exec(part)
    if (match) props[match[1].replace(/'/g, '')] = match[2].trim()
    else if (/^[A-Za-z_$][\w$]*$/.test(part)) props[part] = part
  }
  return props
}

export function topLevelStatements(text) {
  const statements = []
  let current = null
  for (const line of text.split('\n')) {
    if (/^\S/.test(line) && !/^[\]})]/.test(line)) {
      if (current) statements.push(current.join('\n'))
      current = [line]
    } else if (current) {
      current.push(line)
    }
  }
  if (current) statements.push(current.join('\n'))
  return statements
}

export function stringValue(source, strings) {
  const text = String(source ?? '').trim()
  const literal = /^'((?:[^'\\]|\\.)*)'$/.exec(text) ?? /^"((?:[^"\\]|\\.)*)"$/.exec(text)
  if (literal) return literal[1].replace(/\\(.)/g, '$1')
  const template = /^`([^`]*)`$/.exec(text)
  if (template) {
    let unresolved = false
    const value = template[1].replace(/\$\{\s*([A-Za-z_$][\w$.]*)\s*\}/g, (_, name) => {
      if (strings.has(name)) return strings.get(name)
      unresolved = true
      return ''
    })
    return unresolved || /\$\{/.test(value) ? null : value
  }
  return strings.get(text) ?? null
}
