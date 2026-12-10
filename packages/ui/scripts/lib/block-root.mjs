import { parse } from 'vue/compiler-sfc'
import { dirname, resolve } from 'node:path'

const ELEMENT = 1
const IF = 9

function rootElements(children) {
  return children.flatMap((node) => {
    if (node.type === ELEMENT) return [node]
    if (node.type === IF) return node.branches.flatMap((branch) => rootElements(branch.children))
    return []
  })
}

export function blockRoots(sfc) {
  const { descriptor } = parse(sfc)
  if (!descriptor.template) return []
  return rootElements(descriptor.template.ast.children)
    .filter((node) => node.tag !== 'slot' && node.tag !== 'template')
    .map((node) => ({
      tag: node.tag,
      offset: node.loc.start.offset,
      marked: node.props.some((prop) => prop.name === 'data-block'),
      value: node.props.find((prop) => prop.name === 'data-block')?.value?.content ?? null
    }))
}

export function missingBlockMarks(sfc, id) {
  const roots = blockRoots(sfc)
  if (!roots.length) return ['no root element']
  return roots
    .filter((root) => root.value !== id)
    .map(
      (root) =>
        `<${root.tag}> ${root.marked ? `has data-block="${root.value}"` : 'has no data-block'}`
    )
}

export function markBlockRoots(sfc, id) {
  const roots = blockRoots(sfc)
    .filter((root) => !root.marked)
    .sort((a, b) => b.offset - a.offset)
  let out = sfc
  for (const root of roots) {
    const at = root.offset + 1 + root.tag.length
    out = `${out.slice(0, at)}\n    data-block="${id}"${out.slice(at)}`
  }
  return out
}

const IMPORT = /import\s+(\w+)\s*(?:,\s*\{[^}]*\})?\s*from\s+['"](\.{1,2}\/[^'"]+\.vue)['"]/g

export function rootSources(variantSfc, variantPath, pagePath) {
  const local = new Map(
    [...variantSfc.matchAll(IMPORT)].map((m) => [m[1], resolve(dirname(variantPath), m[2])])
  )
  const page = resolve(pagePath)
  const targets = new Set()
  for (const node of blockRoots(variantSfc)) {
    const source = local.get(node.tag.split('.')[0])
    if (source === page) continue
    targets.add(source ?? resolve(variantPath))
  }
  return [...targets]
}

function variantTargets(id, p, variant) {
  const base = `/blocks/${id}/`
  return rootSources(variant.sfc, `/${variant.file}`, `/${p.source}`).map((abs) => {
    const rel = abs.startsWith(base) ? abs.slice(base.length) : abs
    if (abs === `/${variant.file}`) return { file: variant.file, sfc: variant.sfc }
    const variants = Object.fromEntries(
      (p.variants || []).map((v) => [v.file.slice(base.length - 1), v.sfc])
    )
    const local = { ...variants, ...(p.files || {}), ...(p.localSources || {}) }
    return { file: `blocks/${id}/${rel}`, sfc: local[rel] ?? '' }
  })
}

export function checkBlockMarks(blocks) {
  const errors = []
  for (const [id, p] of Object.entries(blocks)) {
    const targets = [
      { file: p.source, sfc: p.sfc },
      ...(p.variants || []).flatMap((variant) => variantTargets(id, p, variant))
    ]
    for (const target of targets) {
      for (const problem of missingBlockMarks(target.sfc, id))
        errors.push(
          `${target.file}: root ${problem}. Every block root carries data-block="${id}" so \`check --url\` can tell a block screen from a hand-made one (missing-data-block).`
        )
    }
  }
  return errors
}
