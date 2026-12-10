const INCOMPLETE = Symbol('incomplete')

type Parsed = unknown | typeof INCOMPLETE

const ESCAPES: Record<string, string> = {
  '"': '"',
  '\\': '\\',
  '/': '/',
  b: '\b',
  f: '\f',
  n: '\n',
  r: '\r',
  t: '\t'
}

const LITERALS: [string, unknown][] = [
  ['true', true],
  ['false', false],
  ['null', null]
]

class InvalidJson extends Error {}

class PartialJsonReader {
  private at = 0

  constructor(private readonly text: string) {}

  read(): Parsed {
    const value = this.value()
    this.space()
    if (value !== INCOMPLETE && this.at < this.text.length) throw new InvalidJson()
    return value
  }

  private get done(): boolean {
    return this.at >= this.text.length
  }

  private space() {
    while (!this.done && /\s/.test(this.text[this.at] ?? '')) this.at += 1
  }

  private value(): Parsed {
    this.space()
    if (this.done) return INCOMPLETE
    const char = this.text[this.at]
    if (char === '{') return this.object()
    if (char === '[') return this.array()
    if (char === '"') return this.string()
    if (char === '-' || /\d/.test(char ?? '')) return this.number()
    return this.literal()
  }

  private object(): Parsed {
    this.at += 1
    const result: Record<string, unknown> = {}
    for (;;) {
      this.space()
      if (this.done) return result
      if (this.text[this.at] === '}') {
        this.at += 1
        return result
      }
      const key = this.string()
      this.space()
      if (key === INCOMPLETE || typeof key !== 'string' || this.done) return result
      if (this.text[this.at] !== ':') throw new InvalidJson()
      this.at += 1
      const value = this.value()
      if (value === INCOMPLETE) return result
      result[key] = value
      if (!this.separator('}')) return result
    }
  }

  private array(): Parsed {
    this.at += 1
    const result: unknown[] = []
    for (;;) {
      this.space()
      if (this.done) return result
      if (this.text[this.at] === ']') {
        this.at += 1
        return result
      }
      const value = this.value()
      if (value === INCOMPLETE) return result
      result.push(value)
      if (!this.separator(']')) return result
    }
  }

  private separator(close: string): boolean {
    this.space()
    if (this.done) return false
    const char = this.text[this.at]
    if (char === ',') {
      this.at += 1
      return true
    }
    if (char !== close) throw new InvalidJson()
    this.at += 1
    return false
  }

  private string(): Parsed {
    if (this.text[this.at] !== '"') throw new InvalidJson()
    this.at += 1
    let result = ''
    while (!this.done) {
      const char = this.text[this.at] ?? ''
      if (char === '"') {
        this.at += 1
        return result
      }
      if (char !== '\\') {
        result += char
        this.at += 1
        continue
      }
      const escaped = this.escape()
      if (escaped === null) return result
      result += escaped
    }
    return result
  }

  private escape(): string | null {
    const kind = this.text[this.at + 1]
    if (kind === undefined) {
      this.at = this.text.length
      return null
    }
    if (kind === 'u') {
      const hex = this.text.slice(this.at + 2, this.at + 6)
      if (hex.length < 4) {
        this.at = this.text.length
        return null
      }
      if (!/^[\da-f]{4}$/i.test(hex)) throw new InvalidJson()
      this.at += 6
      return String.fromCharCode(Number.parseInt(hex, 16))
    }
    const value = ESCAPES[kind]
    if (value === undefined) throw new InvalidJson()
    this.at += 2
    return value
  }

  private number(): Parsed {
    const match = /^-?\d*(\.\d*)?([eE][+-]?\d*)?/.exec(this.text.slice(this.at))
    const raw = match?.[0] ?? ''
    this.at += raw.length
    const value = Number(raw)
    if (raw === '' || raw === '-' || Number.isNaN(value) || !/\d$/.test(raw)) {
      if (this.done) return INCOMPLETE
      throw new InvalidJson()
    }
    return value
  }

  private literal(): Parsed {
    const rest = this.text.slice(this.at)
    for (const [word, value] of LITERALS) {
      if (rest.startsWith(word)) {
        this.at += word.length
        return value
      }
      if (word.startsWith(rest)) {
        this.at = this.text.length
        return INCOMPLETE
      }
    }
    throw new InvalidJson()
  }
}

export function parsePartialJson(text: string): unknown {
  if (!text.trim()) return undefined
  try {
    const value = new PartialJsonReader(text).read()
    return value === INCOMPLETE ? undefined : value
  } catch (error) {
    if (error instanceof InvalidJson) return undefined
    throw error
  }
}
