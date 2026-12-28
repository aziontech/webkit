import { babelParse, parse } from 'vue/compiler-sfc'

export const SECTIONS = [
  'imports',
  'defineOptions',
  'types',
  'props',
  'emits',
  'models',
  'slots',
  'body',
  'expose'
]

const GENERIC_SECTIONS = ['imports', 'types', 'defineOptions', ...SECTIONS.slice(3)]

const MACROS = {
  defineOptions: 'defineOptions',
  defineProps: 'props',
  withDefaults: 'props',
  defineEmits: 'emits',
  defineModel: 'models',
  defineSlots: 'slots',
  defineExpose: 'expose'
}

const TYPE_NODES = new Set(['TSInterfaceDeclaration', 'TSTypeAliasDeclaration'])

function macroOf(node) {
  const calls =
    node.type === 'VariableDeclaration'
      ? node.declarations.map((declaration) => declaration.init)
      : [node.expression]
  for (const call of calls) {
    if (call?.type === 'CallExpression' && Object.hasOwn(MACROS, call.callee.name)) {
      return MACROS[call.callee.name]
    }
  }
  return null
}

export function sectionOf(node) {
  if (node.type === 'ImportDeclaration') return 'imports'
  if (TYPE_NODES.has(node.type)) return 'types'
  if (node.type === 'ExportNamedDeclaration') {
    if (node.exportKind === 'type' || TYPE_NODES.has(node.declaration?.type)) return 'types'
    return 'body'
  }
  return macroOf(node) ?? 'body'
}

const setupBlock = (source) => parse(source, { sourceMap: false }).descriptor.scriptSetup

export function scriptSections(source) {
  const setup = setupBlock(source)
  if (!setup) return []
  const ast = babelParse(setup.content, {
    sourceType: 'module',
    plugins: ['typescript', 'topLevelAwait']
  })
  const base = setup.loc.start.line - 1
  return ast.program.body.map((node) => ({
    section: sectionOf(node),
    line: node.loc.start.line + base,
    node
  }))
}

const exportsType = ({ section, node }) =>
  section === 'types' && node.type === 'ExportNamedDeclaration'

export function sectionsFor(source) {
  const generic = Boolean(setupBlock(source)?.attrs.generic)
  return generic && scriptSections(source).some(exportsType) ? GENERIC_SECTIONS : SECTIONS
}

export function scriptOrderFindings(source) {
  const sections = sectionsFor(source)
  const findings = []
  let highest = { section: SECTIONS[0], line: 1 }
  for (const statement of scriptSections(source)) {
    if (sections.indexOf(statement.section) >= sections.indexOf(highest.section)) {
      highest = statement
      continue
    }
    findings.push({ line: statement.line, section: statement.section, after: highest.section })
  }
  return findings
}

const startsParagraph = (text) => `\n\n${text.replace(/^\s*\n/, '')}`

export function orderScript(source) {
  if (!scriptOrderFindings(source).length) return source
  const setup = setupBlock(source)
  const { content } = setup
  let cursor = 0
  const chunks = scriptSections(source).map(({ section, node }) => {
    const lineEnd = content.indexOf('\n', node.end)
    const end = /^[ \t]*\/[/*]/.test(content.slice(node.end, lineEnd)) ? lineEnd : node.end
    const text = content.slice(cursor, end)
    cursor = end
    return { section, text }
  })
  const rest = content.slice(cursor)
  const ordered = sectionsFor(source).flatMap((section) =>
    chunks.filter((chunk) => chunk.section === section)
  )
  const text = ordered
    .map((chunk, index) => {
      const previous = ordered[index - 1]
      if (!previous) return chunk.text.replace(/^\n+/, '\n')
      return previous.section === chunk.section ? chunk.text : startsParagraph(chunk.text)
    })
    .join('')
  return source.slice(0, setup.loc.start.offset) + text + rest + source.slice(setup.loc.end.offset)
}
