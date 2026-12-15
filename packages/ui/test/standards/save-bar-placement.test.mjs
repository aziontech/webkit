import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue/compiler-sfc'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const SCANNED = ['blocks', 'examples', 'src/components']
const COLUMN_CLASS = /(^|\s)(layout-column[\w-]*|layout-boundary(-inline)?)(\s|$)/
const IN_COLUMN_VARIANTS = new Set(['plain', 'fade', 'centered'])

const KNOWN = new Set([
  'blocks/account/account-deployment-settings/account-deployment-settings.vue DeploymentSaveBar',
  'blocks/account/account-user-profile/account-user-profile.vue SaveBar',
  'blocks/detail/detail-resource/parts/application-build-form.vue SaveBar',
  'blocks/view/view-marketplace/parts/configure-page.vue SaveBar',
  'blocks/view/view-rule-list/view-rule-list.vue SaveBar'
])

function vueFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return vueFiles(path)
    return entry.name.endsWith('.vue') ? [path] : []
  })
}

function attribute(node, name) {
  const prop = (node.props ?? []).find(
    (p) => (p.type === 6 && p.name === name) || (p.type === 7 && p.arg?.content === name)
  )
  if (!prop) return ''
  return prop.type === 6 ? (prop.value?.content ?? '') : (prop.exp?.content ?? '')
}

function barsInsideAColumn(file) {
  const source = readFileSync(file, 'utf8')
  if (!source.includes('SaveBar')) return []
  const { descriptor } = parse(source, { filename: file })
  if (!descriptor.template) return []
  const found = []
  const walk = (node, inColumn) => {
    if (!node) return
    let here = inColumn
    if (node.type === 1) {
      const variant = attribute(node, 'variant').replace(/['"]/g, '') || 'floating'
      if (/SaveBar$/.test(node.tag) && inColumn && !IN_COLUMN_VARIANTS.has(variant))
        found.push(`${relative(ROOT, file)} ${node.tag}`)
      here = inColumn || COLUMN_CLASS.test(attribute(node, 'class'))
    }
    for (const child of node.children ?? []) walk(child, here)
    for (const branch of node.branches ?? []) walk(branch, here)
  }
  walk(descriptor.template.ast, false)
  return found
}

const offenders = [
  ...new Set(SCANNED.flatMap((dir) => vueFiles(join(ROOT, dir)).flatMap(barsInsideAColumn)))
]

test('a floating SaveBar sits beside the page column, never inside it', () => {
  const added = offenders.filter((entry) => !KNOWN.has(entry))
  assert.deepEqual(
    added,
    [],
    `Move the SaveBar (and its Transition) out of the layout-column / layout-boundary element, as its sibling at the scroll-region level, the way the edit/edit-resource SettingsSaveBar sits:\n${added.join('\n')}`
  )
})

test('the list of known inset save bars only shrinks', () => {
  const fixed = [...KNOWN].filter((entry) => !offenders.includes(entry))
  assert.deepEqual(fixed, [], `Remove these fixed entries from KNOWN:\n${fixed.join('\n')}`)
})
