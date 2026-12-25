import { loadCatalog } from '../lib/catalog.js'
import { ctxCwd } from '../lib/rule-utils.js'

function kebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

function specName(spec) {
  const imported = spec.imported.type === 'Identifier' ? spec.imported.name : spec.imported.value
  return imported === spec.local.name ? imported : `${imported} as ${spec.local.name}`
}

function namedImportEntries(node, catalog) {
  const named = node.specifiers.filter((s) => s.type === 'ImportSpecifier')
  const lines = []
  const types = []
  for (const spec of named) {
    if (node.importKind === 'type' || spec.importKind === 'type') {
      types.push(specName(spec))
      continue
    }
    const imported = spec.imported.type === 'Identifier' ? spec.imported.name : spec.imported.value
    const entry = catalog.getEntry(kebab(imported))
    if (!entry || entry.kind !== 'subcomponent') return null
    lines.push(`import ${spec.local.name} from ${JSON.stringify(entry.import)}`)
  }
  if (types.length) {
    lines.push(`import type { ${types.join(', ')} } from ${JSON.stringify(node.source.value)}`)
  }
  return lines
}

function hasChildElements(element) {
  return (element.children || []).some((child) => child.type === 'VElement')
}

function bindsOptions(element) {
  return (element.startTag?.attributes || []).some((attr) =>
    attr.directive
      ? attr.key?.name?.name === 'bind' && attr.key.argument?.name === 'options'
      : attr.key?.name === 'options'
  )
}

function collectElements(node, out) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'VElement') {
    if (node.rawName) {
      if (!out.has(node.rawName)) out.set(node.rawName, [])
      out.get(node.rawName).push(node)
    }
    for (const child of node.children || []) collectElements(child, out)
  } else if (Array.isArray(node.children)) {
    for (const child of node.children) collectElements(child, out)
  }
}

function pascal(kebabName) {
  return kebabName.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase())
}

function listParts(compound, catalog) {
  const name = compound.import.slice(catalog.prefix.length)
  const parts = (compound.subcomponents || [])
    .map((sub) => sub.slice(catalog.prefix.length + name.length + 1))
    .filter((part) => part === 'trigger' || part === 'content')
  return parts.length === 2 ? { name: pascal(name), parts: parts.map(pascal) } : null
}

function emptyOptionsElement(elements) {
  return (elements || []).find((element) => bindsOptions(element) && !hasChildElements(element))
}

function compoundImport(catalog, node) {
  const src = node.source.value
  if (typeof src !== 'string' || !src.startsWith(catalog.prefix)) return null
  const entry = catalog.getEntry(src.slice(catalog.prefix.length))
  if (!entry || !entry.compoundRoot) return null
  if (!entry.treeShakeableImport || entry.treeShakeableImport === entry.import) return null
  const def = node.specifiers.find((s) => s.type === 'ImportDefaultSpecifier')
  if (!def) return null
  return {
    binding: def.local.name,
    compound: entry.import,
    root: entry.treeShakeableImport,
    declaration: node,
    namedLines: namedImportEntries(node, catalog),
    parts: listParts(entry, catalog)
  }
}

function rootImport(catalog, node) {
  const src = node.source.value
  if (typeof src !== 'string' || !src.startsWith(catalog.prefix)) return null
  const entry = catalog.getEntry(src.slice(catalog.prefix.length))
  if (!entry || entry.kind !== 'root' || !entry.rootOf) return null
  const compound = catalog.getEntry(entry.rootOf)
  const def = node.specifiers.find((s) => s.type === 'ImportDefaultSpecifier')
  const parts = compound ? listParts(compound, catalog) : null
  if (!def || !parts) return null
  return { binding: def.local.name, compound: compound.import, declaration: node, parts }
}

function usesOnlyRoot(imp, elements, scriptMembers) {
  if (scriptMembers.has(imp.binding)) return false
  const compoundUsed = [...elements.keys()].some((n) => n.startsWith(`${imp.binding}.`))
  return !compoundUsed && elements.has(imp.binding)
}

function reportNeedsParts(context, imp, element) {
  const [trigger, content] = imp.parts.parts
  context.report({
    node: element.startTag,
    messageId: 'needsParts',
    data: { name: imp.parts.name, compound: imp.compound, trigger, content }
  })
}

function rootFix(context, imp) {
  const semi = context.sourceCode.getText(imp.declaration).trimEnd().endsWith(';') ? ';' : ''
  const lines = [`import ${imp.binding} from ${JSON.stringify(imp.root)}`, ...imp.namedLines]
  const indent = ' '.repeat(imp.declaration.loc.start.column)
  return (fixer) =>
    imp.namedLines.length
      ? fixer.replaceText(
          imp.declaration,
          lines.map((line) => `${line}${semi}`).join(`\n${indent}`)
        )
      : fixer.replaceText(imp.declaration.source, JSON.stringify(imp.root))
}

function reportImport(context, imp) {
  const data = { binding: imp.binding, compound: imp.compound, root: imp.root }
  if (!imp.namedLines) {
    context.report({ node: imp.declaration.source, messageId: 'preferRootNamed', data })
    return
  }
  context.report({
    node: imp.declaration.source,
    messageId: 'preferRoot',
    data,
    suggest: [{ messageId: 'useRoot', data: { root: imp.root }, fix: rootFix(context, imp) }]
  })
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Prefer the tree-shakeable standalone root (`<name>-root`) when a compound component is imported but only its root is used.'
    },
    hasSuggestions: true,
    schema: [],
    messages: {
      needsParts:
        "'<{{name}} :options>' renders nothing on its own: import {{name}} from '{{compound}}' and " +
        'put <{{name}}.{{trigger}} /> and an empty <{{name}}.{{content}} /> inside it (the ' +
        '{{content}} renders the options).',
      preferRoot:
        "'{{binding}}' is imported from the compound entry '{{compound}}' (bundles all sub-components) but only '<{{binding}}>' is used. Import '{{root}}' to keep it tree-shakeable.",
      preferRootNamed:
        "'{{binding}}' is imported from the compound entry '{{compound}}' (bundles all " +
        "sub-components) but only '<{{binding}}>' is used. Import it from '{{root}}', and import " +
        "each named binding from its own entry: '{{root}}' has no named exports (a type stays in " +
        "its own `import type { … } from '{{compound}}'`, which bundles nothing).",
      useRoot: "Import from '{{root}}'"
    }
  },
  create(context) {
    const catalog = loadCatalog(ctxCwd(context))
    if (!catalog.available) return {}
    const compoundImports = []
    const rootImports = []
    const scriptMembers = new Set()
    return {
      ImportDeclaration(node) {
        const imp = compoundImport(catalog, node)
        if (imp) compoundImports.push(imp)
        const root = rootImport(catalog, node)
        if (root) rootImports.push(root)
      },
      MemberExpression(node) {
        if (node.object && node.object.type === 'Identifier') scriptMembers.add(node.object.name)
      },
      'Program:exit'() {
        if (!compoundImports.length && !rootImports.length) return
        const elements = new Map()
        const tb = context.sourceCode?.ast?.templateBody
        if (tb) collectElements(tb, elements)
        for (const imp of compoundImports) {
          const empty = imp.parts && emptyOptionsElement(elements.get(imp.binding))
          if (empty) reportNeedsParts(context, imp, empty)
          else if (usesOnlyRoot(imp, elements, scriptMembers)) reportImport(context, imp)
        }
        for (const imp of rootImports) {
          const empty = emptyOptionsElement(elements.get(imp.binding))
          if (empty) reportNeedsParts(context, imp, empty)
        }
      }
    }
  }
}
