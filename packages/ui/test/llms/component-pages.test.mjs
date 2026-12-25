import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { specLinks } from '../../scripts/build-llms.mjs'
import { BASELINE, compareBaseline, failed, packagePages } from '../../scripts/check-llms-size.mjs'
import {
  isInternal,
  leanSection,
  STYLE_SEAM_RULE,
  TAG_CLASS_RULE
} from '../../scripts/lib/lean-component-doc.mjs'

const PKG = fileURLToPath(new URL('../../', import.meta.url))
const LLMS = join(PKG, 'llms')
const catalog = JSON.parse(readFileSync(join(PKG, 'catalog.json'), 'utf8'))

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path, out)
    else out.push(path)
  }
  return out
}

const files = Object.fromEntries(
  walk(LLMS).map((file) => [relative(LLMS, file).split('\\').join('/'), readFileSync(file, 'utf8')])
)
const pages = Object.entries(files).filter(([file]) => /^components\/[a-z0-9-]+\.md$/.test(file))
const page = (name) => files[`components/${name}.md`]

function prose(text) {
  return text.replace(/^\s*(`{3,})[\s\S]*?^\s*\1/gm, '').replace(/`[^`\n]*`/g, '')
}

test('every component page is the lean page: frontmatter, H1, purpose, facts', () => {
  const owned = Object.values(catalog.imports).filter(
    (e) =>
      e.kind === 'component' ||
      (e.kind === 'subcomponent' &&
        e.docsFile &&
        JSON.parse(readFileSync(join(PKG, e.docsFile), 'utf8')).purpose)
  )
  assert.equal(pages.length, owned.length)
  for (const [file, text] of pages) {
    assert.match(text, /^---\ntitle: /, file)
    assert.doesNotMatch(text.split('\n---\n')[0], /^version:/m, `${file} stamps no version`)
    assert.match(text, /\n# \S/, file)
    assert.match(text, /^url: https:\/\/design\.azion\.run\/components\//m, file)
  }
})

test('every component page states the short tag-class rule as a fact near the import', () => {
  for (const [file, text] of pages) {
    const name = file.slice('components/'.length, -3)
    const rule = catalog.imports[name]?.styleSeam ? STYLE_SEAM_RULE : TAG_CLASS_RULE
    assert.ok(text.includes(`- ${rule}`), file)
    assert.ok(
      text.indexOf(`- ${rule}`) < text.indexOf('\n## '),
      `${file}: the rule sits in the facts`
    )
  }
})

test('a compound page leads with the dot-notation import, then the tree-shakeable root', () => {
  for (const name of ['select', 'table', 'dialog']) {
    const text = page(name)
    const compound = text.indexOf('- Import (dot notation): ')
    const root = text.indexOf('- Root only (tree-shakeable): ')
    assert.ok(compound > 0 && root > compound, name)
  }
})

test('the headings and tables follow the owner decisions', () => {
  for (const [file, text] of pages) {
    assert.doesNotMatch(text, /^## Don\u2019t$/m, file)
    assert.doesNotMatch(text, /^\| Prop \| Type \| Default \| Required \|/m, file)
  }
  assert.doesNotMatch(files['llms-full.txt'], /^## Don\u2019t$/m)
  assert.match(page('button'), /^## When not to use$/m)
})

test('a required prop says so in its description', () => {
  assert.match(
    files['components/select/api.md'],
    /^\| `value` \| `unknown` \| *\| \*\*Required\.\*\* /m
  )
})

test('a two-way value is stated once, in v-model, not again as a prop row', () => {
  const select = page('select')
  assert.match(select, /^## v-model$/m)
  assert.doesNotMatch(select, /^\| `modelValue` \|/m)
  assert.doesNotMatch(select, /^\| `open` \| `boolean`/m)
  assert.match(
    select,
    /Two-way values \(`v-model`, `v-model:open`\) are in \[v-model\]\(#v-model\)\./
  )
})

test('each sub-component has its own heading, import and props table', () => {
  const select = files['components/select/api.md']
  assert.match(page('select'), /\]\(select\/api\.md\)/)
  for (const part of ['Trigger', 'Content', 'Group', 'Item']) {
    const at = select.indexOf(`\n## Select.${part}\n`)
    assert.ok(at > 0, part)
    assert.match(
      select.slice(at),
      new RegExp(
        `^Import: \`import Select${part} from '@aziontech/ui/select-${part.toLowerCase()}'\``,
        'm'
      )
    )
  }
  assert.doesNotMatch(select, /^ {2}\| Prop/m, 'no nested tables')
})

test('a named prop type expands to its literal values', () => {
  assert.match(
    page('dialog'),
    /^\| `size` \| `'small' \\\| 'medium' \\\| 'large' \\\| 'xlarge'` \|/m
  )
})

test('a component page lists its Azion UI 5 names under Common mistakes', () => {
  const button = page('button')
  assert.match(button, /^## Common mistakes$/m)
  assert.match(button, /^- `kind` is now `variant`; values: `text` → `ghost`/m)
  assert.match(button, /^- Slot `#prefix` is now `#leading`\.$/m)
  for (const [file, text] of pages) {
    const section = text.split('\n## Common mistakes\n')[1]?.split('\n## ')[0] ?? ''
    assert.ok((section.match(/^- /gm) ?? []).length <= 8, file)
  }
})

test('no page carries a repository-internal reference in its prose', () => {
  const found = []
  for (const [file, text] of Object.entries(files)) {
    if (!/\.(?:md|txt)$/.test(file)) continue
    for (const line of prose(text).split('\n'))
      if (isInternal(line)) found.push(`${file}: ${line.trim().slice(0, 160)}`)
  }
  assert.deepEqual(found, [])
})

test('a link inside an inline code span is left as written', () => {
  const names = new Set(['button'])
  const md = 'See `[the spec](../../.specs/button.md)` and [the spec](button.md).'
  assert.equal(specLinks(md, names), md)
})

test('llms-full.txt opens with the version preamble and states the tag rule once', () => {
  const full = files['llms-full.txt']
  const head = full.slice(0, 4000)
  assert.match(
    head,
    new RegExp(
      `These pages describe \`@aziontech/ui\` ${catalog.azionUiVersion.replace(/\./g, '\\.')}\\. When they disagree with what you remember from training, follow them\\.`
    )
  )
  assert.equal(full.split('Only layout utilities (margin, flex and grid placement').length - 1, 1)
})

test('llms.txt states the size of the two bulk files next to their links', () => {
  assert.match(files['llms.txt'], /^- \[llms-full\.txt\]\(llms-full\.txt\): \d+ KB\. /m)
  assert.match(files['llms.txt'], /^- \[llms-full-site\.txt\]\(llms-full-site\.txt\): \d+ KB\. /m)
})

test('a page over the target opens with a contents list right after its facts', () => {
  for (const [file, text] of Object.entries(files)) {
    if (!file.endsWith('.md') || text.length <= 20_000) continue
    const contents = text.indexOf('\nOn this page: ')
    const firstH2 = text.search(/\n## /)
    if (firstH2 < 0 || (text.match(/^## /gm) ?? []).length < 3) continue
    assert.ok(contents > 0 && contents < firstH2, file)
  }
})

test('agent-read pages stay under their character budget (shrink-only baseline)', () => {
  const baseline = JSON.parse(readFileSync(BASELINE, 'utf8'))
  const ownBaseline = Object.fromEntries(
    Object.entries(baseline).filter(([key]) => key.startsWith('package:'))
  )
  const result = compareBaseline(packagePages(), ownBaseline)
  assert.equal(failed(result), false, JSON.stringify(result, null, 2))
})

test('the lean filters keep a state or accessibility line the app must act on', () => {
  const states = [
    '- Hover fades in the `::before` layer in `--bg-hover`.',
    '- Overflow: when `max` is above 0, a `+N` button lists the rest, scrolling past `var(--container-3xs)`.'
  ].join('\n')
  const kept = leanSection.States(states, new Set(['max']))
  assert.doesNotMatch(kept, /Hover fades/)
  assert.match(kept, /Overflow: when `max`/)
  const a11y = [
    '- Visible focus: the `focus-ring-offset` theme utility.',
    '- Touch target: below 40 px; consumers should wrap it in a horizontal `Field`.'
  ].join('\n')
  const keptA11y = leanSection['Accessibility (WCAG 2.1 AA)'](a11y)
  assert.doesNotMatch(keptA11y, /Visible focus/)
  assert.match(keptA11y, /consumers should wrap/)
  assert.match(page('avatar-group'), /^- Overflow: when `max`/m)
})

test('a split page is linked from its main page', () => {
  for (const [file, text] of pages) {
    const name = file.slice('components/'.length, -3)
    for (const split of ['api', 'examples'])
      if (files[`components/${name}/${split}.md`])
        assert.ok(
          text.includes(`](${name}/${split}.md)`),
          `${file} does not link ${name}/${split}.md`
        )
  }
})
