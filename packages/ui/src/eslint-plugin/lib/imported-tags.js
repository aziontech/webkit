const AZION_UI_PREFIX = '@aziontech/ui/'

export function tagName(rawName) {
  const base = String(rawName || '').split('.')[0]
  if (!base.includes('-')) return base
  return base
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

export function importedTags(entries) {
  const names = Object.fromEntries(Object.keys(entries).map((key) => [key, new Set()]))
  const byEntry = new Map(Object.entries(entries).map(([key, entry]) => [entry, key]))
  const scriptVisitor = {
    ImportDeclaration(node) {
      const source = node.source.value
      if (typeof source !== 'string' || !source.startsWith(AZION_UI_PREFIX)) return
      const key = byEntry.get(source.slice(AZION_UI_PREFIX.length))
      if (!key) return
      for (const specifier of node.specifiers)
        if (specifier.type === 'ImportDefaultSpecifier') names[key].add(specifier.local.name)
    }
  }
  const is = (key, node) => node?.type === 'VElement' && names[key].has(tagName(node.rawName))
  return { names, scriptVisitor, is }
}

export function hasAttribute(node, name) {
  return node.startTag.attributes.some((attribute) =>
    attribute.directive
      ? attribute.key.name?.name === 'bind' && attribute.key.argument?.name === name
      : attribute.key.name === name
  )
}

export function ancestors(node) {
  const out = []
  for (let parent = node.parent; parent && parent.type === 'VElement'; parent = parent.parent)
    out.push(parent)
  return out
}
