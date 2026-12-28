import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (path) => readFileSync(resolve(PKG_ROOT, path), 'utf8')

const objectBody = (src, name) => {
  const start = src.search(new RegExp(`^(?:export )?const ${name}\\b`, 'm'))
  assert.notEqual(start, -1, `no ${name}`)
  return src.slice(src.indexOf('{', start) + 1, src.indexOf('\n}', start))
}

const keys = (src, name) =>
  [...objectBody(src, name).matchAll(/^\s*'?([a-z0-9-]+)'?:/gm)].map(([, key]) => key)

const marks = read('src/assets/logos/marks/registry.ts')
const recognitionNames = read('src/assets/logos/recognitions/names.ts')
const sources = read('src/assets/logos/SOURCES.md')

const CONSENTED = {
  splunk: 'Splunk',
  bigquery: 'Google BigQuery',
  'amazon-s3': 'Amazon S3',
  'amazon-kinesis': 'Amazon Kinesis',
  rust: 'Rust',
  datadog: 'Datadog'
}

test('every brand whose owner consented ships as a drawn mark', () => {
  const drawn = keys(marks, 'brandMarks')
  for (const [name, label] of Object.entries(CONSENTED)) {
    assert.ok(drawn.includes(name), `${name} is not in brandMarks`)
    assert.ok(existsSync(resolve(PKG_ROOT, `src/assets/logos/marks/${name}.vue`)), `${name}.vue`)
    assert.match(objectBody(marks, 'brandMarkLabels'), new RegExp(`'?${name}'?: '${label}'`))
  }
  assert.doesNotMatch(marks, /brandWordmarks/)
})

test('SOURCES.md records each consented mark as shipped, with its source', () => {
  const shipped = sources.slice(sources.indexOf('## Shipped'), sources.indexOf('## Not added'))
  for (const name of Object.keys(CONSENTED)) {
    assert.ok(shipped.includes(`marks/${name}.vue`), `${name} has no Shipped row`)
  }
  assert.ok(shipped.includes('consent confirmed by the owner 2026-12-10'))
  assert.ok(!sources.includes('## Text wordmarks'))
})

test('the Datadog mark keeps its own colours and picks its artwork by colour scheme', () => {
  const datadog = read('src/assets/logos/marks/datadog.vue')
  assert.match(datadog, /data-artwork="color"/)
  assert.match(datadog, /data-artwork="reversed"/)
  assert.match(datadog, /light-dark\(#632ca6, transparent\)/)
  assert.match(datadog, /light-dark\(transparent, #fff\)/)
})

test('every recognition has a label and an entry in the recognition registry', () => {
  const registry = read('src/assets/logos/recognitions/registry.ts')
  for (const name of keys(recognitionNames, 'RECOGNITION_NAMES')) {
    assert.match(registry, new RegExp(`entry\\('${name}'`), `${name} has no registry entry`)
  }
})

test('the G2 badges are recognitions, not brand marks, until their files ship', () => {
  const recognitions = keys(recognitionNames, 'RECOGNITION_NAMES')
  const drawn = keys(marks, 'brandMarks')
  for (const name of ['g2-leader', 'g2-high-performer']) {
    assert.ok(recognitions.includes(name), name)
    assert.ok(!drawn.includes(name), name)
  }
})

test('every shipped mark of the register has its row in the notice of the package that ships it', () => {
  const shipped = sources.slice(sources.indexOf('## Shipped'), sources.indexOf('## Not added'))
  const notices = {
    ui: read('THIRD_PARTY_NOTICES.md'),
    icons: read('../icons/THIRD_PARTY_NOTICES.md')
  }
  const headings = [...shipped.matchAll(/^#{3,4} .+ — .+$/gm)].map(([heading]) => heading)
  const files = headings.flatMap(
    (heading) => heading.match(/`((marks|frameworks)\/[^`]+)`/)?.[1] ?? []
  )
  const icons = headings.flatMap(
    (heading) => heading.match(/\(`(az(?:-color)? az-[^`]+)`\)/)?.[1] ?? []
  )
  assert.equal(files.length + icons.length, headings.filter((h) => /\.(svg|vue)/.test(h)).length)
  for (const file of files) assert.ok(notices.ui.includes(`\`${file}\``), `no notice for ${file}`)
  for (const icon of icons)
    assert.ok(notices.icons.includes(`\`${icon}\``), `no notice for ${icon}`)
})
