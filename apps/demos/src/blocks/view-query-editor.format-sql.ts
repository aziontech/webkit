type ParenLayout = 'columns' | 'query' | 'inline'

const TOKENS =
  /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|\$\$[\s\S]*?(?:\$\$|$)|'(?:[^']|'')*(?:'|$)|"[^"]*(?:"|$)|`[^`]*(?:`|$)|[\p{L}_][\p{L}\p{N}_$]*|\p{N}[\p{L}\p{N}_]*|->>?|#>>?|@>|<@|::|\|\||[=<>!~]+|\s+|[\s\S]/gu

const KEYWORDS = new Set(
  (
    'ADD ALL ALTER AND AS ASC AUTOINCREMENT BEGIN BETWEEN BY CASE CHECK COLUMN COMMIT CONSTRAINT ' +
    'CREATE CROSS CURRENT_TIMESTAMP DEFAULT DELETE DESC DISTINCT DROP ELSE END EXISTS FOREIGN FROM ' +
    'FULL GROUP HAVING IF IN INDEX INNER INSERT INTO IS JOIN LEFT LIKE LIMIT NOT NULL OFFSET ON OR ' +
    'ORDER OUTER PRIMARY REFERENCES RENAME RETURNING RIGHT ROLLBACK SELECT SET TABLE THEN TO ' +
    'TRUNCATE UNION UNIQUE UPDATE VALUES VIEW WHEN WHERE WITH'
  ).split(' ')
)
const FUNCTIONS = new Set(['AVG', 'COUNT', 'MAX', 'MIN', 'SUM'])
const CLAUSES = new Set(
  'CROSS FROM FULL GROUP HAVING INNER JOIN LEFT LIMIT ORDER RETURNING RIGHT SELECT UNION WHERE'.split(
    ' '
  )
)
const JOIN_WORDS = new Set(['CROSS', 'FULL', 'INNER', 'LEFT', 'OUTER', 'RIGHT'])

const isWord = (token: string) => /^[\p{L}_]/u.test(token)
const isComparison = (token: string) => /^[=<>!~]+$/.test(token)

const wordOf = (token: string, previous: string, next: string) => {
  const upper = token.toUpperCase()
  if (previous === '.' || next === '.') return token
  if (KEYWORDS.has(upper)) return upper
  if (upper === 'KEY' && (previous === 'PRIMARY' || previous === 'FOREIGN')) return upper
  return FUNCTIONS.has(upper) && next === '(' ? upper : token
}

interface Printer {
  tokens: string[]
  parens: ParenLayout[]
  output: string
  statement: string
  previous: string
  spaced: boolean
  newLine: boolean
  between: boolean
  inValues: boolean
}

const createPrinter = (sql: string): Printer => ({
  tokens: sql.match(TOKENS) ?? [],
  parens: [],
  output: '',
  statement: '',
  previous: '',
  spaced: false,
  newLine: false,
  between: false,
  inValues: false
})

const layoutOf = (printer: Printer) => printer.parens.at(-1) ?? 'query'

const nextOf = (printer: Printer, index: number) =>
  printer.tokens.slice(index + 1).find((token) => token.trim() && !token.startsWith('--')) ?? ''

const breakLine = (printer: Printer, extra = 0) => {
  const depth = printer.parens.filter((paren) => paren !== 'inline').length + extra
  printer.output = `${printer.output.trimEnd()}\n${'  '.repeat(depth)}`
}

const spacedOut = ({ spaced, previous }: Printer) =>
  spaced || previous === ',' || previous === ')' || KEYWORDS.has(previous) || isComparison(previous)

const write = (printer: Printer, text: string, space = spacedOut(printer)) => {
  const atStart = printer.output === '' || /\s$/.test(printer.output)
  const attached = printer.previous === '.' || printer.previous === '('
  printer.output += space && !atStart && !attached ? ` ${text}` : text
  printer.spaced = false
  printer.newLine = false
  printer.previous = text
}

const startsClause = (printer: Printer, word: string) => {
  if (layoutOf(printer) !== 'query') return false
  if (word === 'FROM') return printer.previous !== 'DELETE'
  if (word === 'SET') return printer.statement === 'UPDATE'
  if (word === 'ON') return printer.statement === 'CREATE' && !printer.parens.length
  if (word === 'JOIN' || word === 'OUTER') return !JOIN_WORDS.has(printer.previous)
  return CLAUSES.has(word)
}

const breaksBefore = (printer: Printer, word: string) =>
  !['', ';', '('].includes(printer.previous) && startsClause(printer, word)

const joinsCondition = (printer: Printer, word: string) =>
  layoutOf(printer) === 'query' && (word === 'OR' || (word === 'AND' && !printer.between))

const writeWord = (printer: Printer, token: string, next: string) => {
  const word = wordOf(token, printer.previous, next)
  printer.statement ||= word
  if (joinsCondition(printer, word)) breakLine(printer, 1)
  else if (breaksBefore(printer, word)) breakLine(printer)
  if (word === 'BETWEEN' || word === 'AND') printer.between = word === 'BETWEEN'
  if (word === 'VALUES') printer.inValues = true
  else if (CLAUSES.has(word) || word === 'ON') printer.inValues = false
  write(printer, word)
}

const openedLayout = ({ statement, parens, output }: Printer, next: string): ParenLayout => {
  if (/^select$/i.test(next)) return 'query'
  const listsColumns = statement === 'CREATE' && !parens.length && /\bTABLE\b[^(]*\($/.test(output)
  return listsColumns ? 'columns' : 'inline'
}

const openParen = (printer: Printer, next: string) => {
  if (printer.inValues && !printer.parens.length) breakLine(printer, 1)
  write(printer, '(')
  printer.parens.push(openedLayout(printer, next))
  if (layoutOf(printer) !== 'inline') breakLine(printer)
}

const closeParen = (printer: Printer) => {
  const closed = printer.parens.pop() ?? 'inline'
  if (closed !== 'inline') breakLine(printer)
  write(printer, ')', false)
}

const writeComment = (printer: Printer, comment: string) => {
  if (!printer.newLine) printer.output = printer.output.trimEnd()
  else if (printer.output && !printer.output.endsWith('\n')) breakLine(printer)
  write(printer, comment.trimEnd(), true)
  breakLine(printer)
}

const endStatement = (printer: Printer, next: string) => {
  write(printer, ';', false)
  printer.output += next ? '\n\n' : ''
  printer.statement = ''
  printer.inValues = false
  printer.parens = []
}

const PUNCTUATION: Record<string, (printer: Printer, next: string) => void> = {
  '(': openParen,
  ')': closeParen,
  ';': endStatement,
  '.': (printer) => write(printer, '.', false),
  ',': (printer) => {
    write(printer, ',', false)
    if (layoutOf(printer) === 'columns') breakLine(printer)
  }
}

const writeToken = (printer: Printer, token: string, next: string) => {
  const punctuation = PUNCTUATION[token]
  if (punctuation) punctuation(printer, next)
  else if (token.startsWith('--')) writeComment(printer, token)
  else if (isWord(token)) writeWord(printer, token, next)
  else write(printer, token, isComparison(token) || spacedOut(printer))
}

export function formatSql(sql: string): string {
  const printer = createPrinter(sql)
  printer.tokens.forEach((token, index) => {
    if (token.trim()) return writeToken(printer, token, nextOf(printer, index))
    printer.spaced = true
    printer.newLine ||= token.includes('\n')
  })
  return printer.output.trim()
}
