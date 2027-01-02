import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { join, posix } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { build, splitCatalog } from '../../scripts/build-catalog.mjs'
import { buildLlms, catalogView, COMPOSABLE_SUMMARIES } from '../../scripts/build-llms.mjs'
import { indexLine } from '../../scripts/lib/index-line.mjs'
import {
  cleanProse,
  isTemplateLine,
  leanSection,
  proseLeaks,
  stripInternal
} from '../../scripts/lib/lean-component-doc.mjs'
import { findSection, sourceLinks } from '../../scripts/lib/source-links.mjs'

const REPO = fileURLToPath(new URL('../../../../', import.meta.url))
const { catalog, files: parts } = splitCatalog(await build())
const files = buildLlms(catalogView(catalog, (file) => structuredClone(parts[file])))

test('an index line keeps the sentence whole, or ends at a clause, never mid phrase', () => {
  assert.equal(
    indexLine('A text field with a list of suggestions under it, by `query`. More text.'),
    'A text field with a list of suggestions under it, by `query`.'
  )
  assert.equal(indexLine('Reads `a.b` and v2.1 files. Next.'), 'Reads `a.b` and v2.1 files.')
  const long = `Draws the usage of an account (${'requests, '.repeat(20)}bytes): one row per product`
  assert.equal(indexLine(long), 'Draws the usage of an account: one row per product.')
  const clauses = `${'A wide table for every resource of the account '.repeat(3).trim()}; ${'it also '.repeat(20)}pages`
  assert.ok(indexLine(clauses).endsWith('of the account.'))
  const unbroken = `${'one '.repeat(60)}end.`
  assert.equal(indexLine(unbroken), unbroken)
})

test('no line of an index page is cut with an ellipsis or left with an open bracket or code span', () => {
  const bad = []
  for (const [file, text] of Object.entries(files)) {
    if (!/^(?:llms\.txt|(?:components|blocks)(?:-[a-z-]+)?\.md)$/.test(file)) continue
    for (const line of text.split('\n').filter((l) => l.startsWith('- ['))) {
      const prose = line.replace(/`[^`]*`/g, '')
      const open = (prose.match(/\(/g) ?? []).length !== (prose.match(/\)/g) ?? []).length
      if (/…\.?$/.test(line) || prose.includes('`') || open) bad.push(`${file}: ${line}`)
    }
  }
  assert.deepEqual(bad, [])
})

test('every composable has a line in the index, and the list names no composable that is gone', () => {
  const composables = Object.keys(files)
    .filter((file) => file.startsWith('composables/'))
    .map((file) => file.slice('composables/'.length, -3))
  assert.deepEqual(Object.keys(COMPOSABLE_SUMMARIES).sort(), composables.sort())
  for (const name of composables)
    assert.ok(files['llms.txt'].includes(`(composables/${name}.md): ${COMPOSABLE_SUMMARIES[name]}`))
})

test('a group page of an index says what it holds, not that it holds everything', () => {
  const groups = Object.keys(files).filter((file) =>
    /^(?:components|blocks)-[a-z-]+\.md$/.test(file)
  )
  assert.ok(groups.length > 0)
  for (const file of groups) assert.doesNotMatch(files[file], /^> .*\bEvery (?:component|block)\b/m)
})

test('the catalog and the component JSON carry no internal reference in their prose', () => {
  const leaks = proseLeaks(catalog)
  for (const [file, part] of Object.entries(parts))
    leaks.push(...proseLeaks(part).map((leak) => `${file} ${leak}`))
  for (const [file, text] of Object.entries(files))
    if (file.endsWith('.json'))
      leaks.push(...proseLeaks(JSON.parse(text)).map((leak) => `${file} ${leak}`))
  assert.deepEqual(leaks, [])
})

test('the prose cleaner drops the reference, keeps the fact and leaves data alone', () => {
  const entry = {
    purpose: 'Draws rows (`CODE_QUALITY.md` § 3.7). Keeps the order (owner decision AB-1).',
    target: './src/components/data/table/table.vue',
    props: [{ name: 'zone', doc: 'The offset (`UTC-5`) of the zone (decision R1-TABLE-4).' }]
  }
  assert.deepEqual(cleanProse(entry), {
    purpose: 'Draws rows. Keeps the order.',
    target: './src/components/data/table/table.vue',
    props: [{ name: 'zone', doc: 'The offset (`UTC-5`) of the zone.' }]
  })
  assert.deepEqual(proseLeaks(cleanProse(entry)), [])
  assert.equal(proseLeaks(entry).length, 2)
})

test('stripInternal closes the sentence a dropped link leaves open', () => {
  const rule = 'https://github.com/aziontech/webkit/blob/main/contributing/rules/props.md'
  assert.equal(
    stripInternal(
      `Names follow the vocabulary per [\`contributing/rules/props.md\`](${rule}); the rest is free.`
    ),
    'Names follow the vocabulary; the rest is free.'
  )
  assert.equal(
    stripInternal('**Switcher** ([12:34](https://www.figma.com/design/x?node-id=12-34)): tabs.'),
    '**Switcher**: tabs.'
  )
  assert.equal(
    stripInternal('It never stops (owner decision AB-3, an exception to the 5-second stop).'),
    'It never stops (an exception to the 5-second stop).'
  )
  assert.equal(
    stripInternal('Load states (AB-CD-1, roadmap 1.11): the tile keeps its box.'),
    'Load states: the tile keeps its box.'
  )
})

test('template and empty lines leave the pages, a line with a fact of its own stays', () => {
  for (const line of [
    '- Visual states: `default`',
    '- Visual states: `default`, `hover`, `focus-visible`, `disabled`.',
    '- Icons: none.',
    '- Reflow: no horizontal scroll at 320 px and 200 % zoom.',
    '- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable'
  ])
    assert.equal(isTemplateLine(line), true, line)
  for (const line of [
    '- Visual states: `default`, `submitted`',
    '- Visual states: `default`, paused while the strip is hovered',
    '- Icons: none of the arrows mirrors.',
    '- Keyboard map: `Tab` focuses the trigger; `Enter` opens the panel.'
  ])
    assert.equal(isTemplateLine(line), false, line)
  assert.equal(
    leanSection.States('- Visual states: `default`\n- `loading` hides the value'),
    '- `loading` hides the value'
  )
  const left = Object.entries(files)
    .filter(([file]) => /^components\/.+\.md$/.test(file))
    .flatMap(([file, text]) =>
      text
        .split('\n')
        .filter(isTemplateLine)
        .map((line) => `${file}: ${line}`)
    )
  assert.deepEqual(left, [])
})

test('a component page says where the component renders', () => {
  assert.match(
    files['components/stat-tile.md'],
    /^- Available in: Vue app, Generative UI, docs pages \(MDX\), site pages \(page JSON\)$/m
  )
  assert.match(files['components/hero-section.md'], /^- Available in: Vue app, site pages/m)
})

test('a link of a skill or rule text goes to its foundation page, then to the shipped file', () => {
  const options = {
    repoUrl: 'https://repo.test',
    pages: { 'rules/azion-ui-tokens.md': 'tokens.md' },
    exists: (path) => path !== 'skills/a/references/gone.md'
  }
  const text = (md) => sourceLinks(md, 'skills/a/SKILL.md', options)
  assert.equal(
    text('[x](references/setup.md#entry)'),
    '[x](../../skills/a/references/setup.md#entry)'
  )
  assert.equal(text('[x](../../rules/azion-ui-tokens.md#text)'), '[x](./tokens.md#text)')
  assert.equal(text('[x](../b/SKILL.md)'), '[x](../../skills/b/SKILL.md)')
  assert.equal(
    text('[x](references/gone.md)'),
    '[x](https://repo.test/skills/a/references/gone.md)'
  )
  assert.equal(
    text('[x](#here) `[y](z.md)` [z](https://a.test)'),
    '[x](#here) `[y](z.md)` [z](https://a.test)'
  )
  assert.equal(
    sourceLinks('[x](../SKILL.md)', 'skills/a/references/setup.md', options),
    '[x](../../skills/a/SKILL.md)'
  )
})

test('a skill section is found in the skill file or in its references, at one heading level', () => {
  const sources = {
    'skills/a/SKILL.md': '# A\n\n## Setup\n\nSee the reference.\n\n## Other\n\nText',
    'skills/a/references/setup.md':
      '# Setup\n\n## 2. Setup\n\nEvery step of the setup, in order.\n\n### Router\n\nWire it.',
    'skills/a/references/devices.md': '# Devices\n\nIntro.\n\n## Touch\n\nText'
  }
  assert.equal(
    findSection(sources, /^Setup/).text,
    '## 2. Setup\n\nEvery step of the setup, in order.\n\n### Router\n\nWire it.'
  )
  assert.equal(findSection(sources, /^Devices/).text, '## Devices\n\nIntro.\n\n### Touch\n\nText')
  assert.equal(findSection(sources, /^Nothing/), null)
})

test('every reference a foundation page links ships with its skill, and the sections it takes are there', () => {
  const linked = Object.entries(files)
    .filter(([file]) => file.startsWith('foundations/'))
    .flatMap(([file, text]) =>
      [...text.matchAll(/\]\(((?:\.\.\/)+skills\/[^)#]+)/g)].map((m) =>
        posix
          .normalize(posix.join('packages/ui/llms', posix.dirname(file), m[1]))
          .replace('packages/ui/', '')
      )
    )
  for (const path of linked) assert.ok(existsSync(join(REPO, path)), path)
  const usage = join(REPO, 'skills/azion-ui-usage/references')
  if (existsSync(usage) && readdirSync(usage).length)
    assert.match(
      files['foundations/usage.md'],
      /\]\(\.\.\/\.\.\/skills\/azion-ui-usage\/references\//
    )
  assert.match(files['foundations/devices.md'], /^## .*Devices/m)
  assert.match(files['foundations/internationalization.md'], /^## App-level setup/m)
})
