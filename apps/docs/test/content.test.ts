import assert from 'node:assert/strict'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { scanMarkdown } from '../../../packages/ui/scripts/lib/docs-markdown.mjs'
import { blockLead, buildBlock } from '../plugins/block-doc.ts'
import {
  buildComponent,
  buildTokens,
  dropToolingSections,
  fenceFile,
  llmsSection,
  markdown,
  markdownParts,
  pairWord,
  renderMarkdownFile,
  splitLead,
  stripReviewerNotes,
  waysIn
} from '../plugins/content.ts'
import { markdownLoaders } from '../plugins/docs-plugin.ts'
import { componentNames, readBlocks, readCatalog } from '../plugins/paths.ts'
import { usageKey, usageSections } from '../src/lib/token-usage.ts'

const md = await markdown()

test('an HTML comment never reaches the page: own paragraph, inline, multi-line', () => {
  const html = md.render(
    [
      '<!-- prettier-ignore -->',
      '',
      '| a | b |',
      '| - | - |',
      '| 1 | 2 |',
      '',
      'Before <!-- inline note --> after.',
      '',
      'Start <!-- a comment',
      'over two lines --> end.',
      '',
      '<!-- one -->',
      '<!-- two -->'
    ].join('\n')
  )
  assert.doesNotMatch(html, /&lt;!--|--&gt;|prettier-ignore|inline note|two lines|<!--/)
  assert.match(html, /<table tabindex="0">/, 'a table that scrolls must be reachable by keyboard')
  assert.match(html, /Before\s+after\./)
  assert.match(html, /Start\s+end\./)
})

test('a comment inside code stays, because it is the sample', () => {
  const html = md.render(['`<!-- kept -->`', '', '```html', '<!-- also kept -->', '```'].join('\n'))
  assert.match(html, /&lt;!-- kept --&gt;/)
  assert.match(html, /also kept/)
})

test('a task list renders as a plain list, no checkbox and no bracket marker', () => {
  const html = md.render(['- [ ] First check', '- [x] Second check'].join('\n'))
  assert.doesNotMatch(html, /\[ \]|\[x\]|type="checkbox"/)
  assert.match(html, /<li>First check<\/li>/)
  assert.match(html, /<li>Second check<\/li>/)
})

test('Do and Don’t are the only pair words; old pair words stay plain headings', () => {
  assert.deepEqual(pairWord('Do'), { type: 'guidance', side: 'do' })
  assert.deepEqual(pairWord("Don't"), { type: 'guidance', side: 'dont' })
  assert.deepEqual(pairWord('Don’t'), { type: 'guidance', side: 'dont' })
  assert.deepEqual(pairWord('When to use'), { type: 'usage', side: 'do' })
  for (const word of ['Correct', 'Wrong', 'Good', 'Bad', 'Incorrect', 'Do not', 'Never', 'Avoid'])
    assert.equal(pairWord(word), null, word)
})

test('a Do and Don’t heading pair, and a labelled list, become one pair part', () => {
  const headings = markdownParts(md, ['## Do', '', '- a', '', "## Don't", '', '- b'].join('\n'))
  assert.equal(headings.length, 1)
  assert.ok('pair' in headings[0] && headings[0].pair.type === 'guidance')
  const list = markdownParts(md, ["- **Don't:** use `b`", '- **Do:** `a` first'].join('\n'))
  assert.ok('pair' in list[0])
  if ('pair' in list[0]) {
    assert.match(list[0].pair.do, /<p><code[^>]*>a<\/code> first<\/p>/)
    assert.match(list[0].pair.dont, /<p>Use <code[^>]*>b<\/code><\/p>/)
  }
})

test('a component page never renders the spec Constraints block written for agents', async () => {
  const doc = await buildComponent('button')
  const page = JSON.stringify(doc)
  assert.doesNotMatch(page, /Do not add props beyond the Props table/)
  assert.doesNotMatch(page, /Constraints — DO NOT/)
  assert.ok(doc.bestPractices.length > 0)
})

function patternSources(): string[] {
  const file = new URL('../../../skills/patterns.json', import.meta.url)
  const data = JSON.parse(readFileSync(file, 'utf8')) as {
    patterns: { skill: string; references?: { file: string }[] }[]
  }
  return data.patterns.flatMap((page) => [
    `skills/${page.skill}/SKILL.md`,
    ...(page.references ?? []).map((reference) => `skills/${page.skill}/${reference.file}`)
  ])
}

test('a component page renders each section in full, never the pointer to a split page', async () => {
  const catalog = readCatalog()
  const missing: string[] = []
  for (const name of componentNames(catalog)) {
    const doc = await buildComponent(name, catalog)
    for (const [field, html] of Object.entries({
      states: doc.states,
      schemaMapping: doc.schemaMapping
    })) {
      if (/In full on the API page/.test(html)) missing.push(`${name} ${field}: pointer line`)
      for (const [, path] of html.matchAll(
        /href="https:\/\/github\.com\/aziontech\/webkit\/blob\/[^/"]+\/([^"#?]+)/g
      ))
        if (!existsSync(new URL(`../../../${decodeURIComponent(path)}`, import.meta.url)))
          missing.push(`${name} ${field}: ${path}`)
    }
  }
  assert.deepEqual(missing, [])
  const { schemaMapping } = await buildComponent('schema-form', catalog)
  assert.match(schemaMapping, /<table/)
  assert.match(schemaMapping, /PasswordInput/)
})

test('a section moved to the split API page is read there, any other from the component page', () => {
  const dir = mkdtempSync(join(tmpdir(), 'docs-llms-'))
  try {
    mkdirSync(join(dir, 'thing'))
    writeFileSync(
      join(dir, 'thing.md'),
      '# Thing\n\n## States\n\nOpen and closed.\n\n## Assets\n\nIn full on the API page: [thing/api.md](thing/api.md#assets).\n'
    )
    writeFileSync(join(dir, 'thing', 'api.md'), '# Thing API\n\n## Assets\n\nThe whole list.\n')
    assert.equal(llmsSection('thing', 'Assets', dir), 'The whole list.')
    assert.equal(llmsSection('thing', 'States', dir), 'Open and closed.')
    assert.equal(llmsSection('thing', 'Schema mapping', dir), '')
  } finally {
    rmSync(dir, { recursive: true })
  }
})

test('no foundations or patterns page the docs render holds a task list', () => {
  const repo = new URL('../../../', import.meta.url)
  const pages = readFileSync(new URL('apps/docs/src/lib/foundations.ts', repo), 'utf8')
  const findings = [
    ...[...pages.matchAll(/markdown:\s*'([^']+)'/g)].map(([, path]) => path as string),
    ...patternSources()
  ].flatMap((path) =>
    scanMarkdown(readFileSync(new URL(path, repo), 'utf8'), { rendered: true }).map(
      (finding) => `${path}:${finding.line} ${finding.message}`
    )
  )
  assert.deepEqual(findings, [])
})

const REPO_URL = new URL('../../../', import.meta.url)
const PAIR_HEADINGS = new Set(['do', "don't", 'when to use', 'when not to use', 'example'])

function plainText(text: string): string {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

function repeats(source: string): string[] {
  const prose = source.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^(```|~~~)[\s\S]*?^\1/gm, '')
  const headings = [...prose.matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)]
    .map(([, text]) => plainText(text ?? ''))
    .filter((text) => text && !PAIR_HEADINGS.has(text))
  const paragraphs = prose
    .split(/\n\s*\n/)
    .filter((block) => !/^\s*(#|\|)/.test(block))
    .map(plainText)
    .filter((text) => text.length >= 40)
  const twice = (list: string[]) => [
    ...new Set(list.filter((item, at) => list.indexOf(item) !== at))
  ]
  return [
    ...twice(headings).map((text) => `heading "${text}" twice`),
    ...twice(paragraphs).map((text) => `paragraph "${text.slice(0, 60)}…" twice`)
  ]
}

test('no page source the docs render repeats a heading or a paragraph', () => {
  const pages = readFileSync(new URL('apps/docs/src/lib/foundations.ts', REPO_URL), 'utf8')
  const files = [
    ...[...pages.matchAll(/markdown:\s*'([^']+)'/g)].map(([, path]) => path as string),
    ...patternSources(),
    ...readBlocks().map((block) => `packages/ui/blocks/${block.dir}/guidelines.md`)
  ].filter((path) => existsSync(new URL(path, REPO_URL)))
  const findings = files.flatMap((path) =>
    repeats(readFileSync(new URL(path, REPO_URL), 'utf8')).map((finding) => `${path}: ${finding}`)
  )
  assert.deepEqual(findings, [])
})

test('every block page opens with one short lead and lists each state once', async () => {
  const findings: string[] = []
  for (const block of readBlocks()) {
    const doc = await buildBlock(block.dir)
    if (!doc.lead || doc.lead.length > 300)
      findings.push(`${block.dir}: the lead has ${doc.lead.length} characters`)
    if (doc.states.length !== block.states.length)
      findings.push(`${block.dir}: ${doc.states.length} of ${block.states.length} states`)
    if (new Set(doc.states.map((state) => state.slug)).size !== doc.states.length)
      findings.push(`${block.dir}: two states share an anchor`)
    if (doc.files[0] !== block.primary.file)
      findings.push(`${block.dir}: the page file is not the first source`)
  }
  assert.deepEqual(findings, [])
})

test('a short block summary is the lead whole, a long one is cut at its first sentence', () => {
  assert.equal(blockLead('One `table`. Two lines.'), 'One table. Two lines.')
  assert.equal(
    blockLead(`A list of records. ${'More words here. '.repeat(30)}`),
    'A list of records.'
  )
  assert.equal(blockLead('Rows. Cards: `view/view-card`.'), 'Rows. Cards: View Card.')
})

test('a state card keeps inline code, and the state notes use the titles of the cards', async () => {
  const table = await buildBlock('view/view-table')
  const server = table.states.find((state) => state.name === 'Server')
  assert.match(server?.lead ?? '', /<code>/)
  assert.ok(table.states[0]?.lead)
  assert.match(table.notes, />No match:/)
  assert.doesNotMatch(table.notes, /NoMatch:|Building blocks/)
})

test('the header sentence is the first sentence of the purpose', () => {
  assert.deepEqual(splitLead('One [link](https://example.com) `x`. Two `a.b` here.'), {
    lead: 'One link x.',
    rest: 'Two `a.b` here.'
  })
  assert.deepEqual(splitLead('Only one sentence'), { lead: 'Only one sentence', rest: '' })
  const long =
    'The composer of a chat: a text area that grows with the prompt, a toolbar under it, files attached by a button, a model picker, dictation and a Submit control that becomes Stop.'
  assert.deepEqual(splitLead(`${long} More.`), {
    lead: 'The composer of a chat.',
    rest: 'A text area that grows with the prompt, a toolbar under it, files attached by a button, a model picker, dictation and a Submit control that becomes Stop. More.'
  })
})

test('no example on a component page is named like an API heading of that page', () => {
  const API = new Set(['props', 'events', 'slots', 'subcomponents', 'api', 'examples'])
  const examples = readdirSync(new URL('packages/ui/examples/', REPO_URL))
  const findings = examples.flatMap((dir) => {
    const file = new URL(`packages/ui/examples/${dir}/examples.json`, REPO_URL)
    if (!existsSync(file)) return []
    const data = JSON.parse(readFileSync(file, 'utf8')) as { examples: { name: string }[] }
    return data.examples
      .filter((example) => API.has(plainText(example.name)))
      .map((example) => `${dir}: example "${example.name}"`)
  })
  assert.deepEqual(findings, [])
})

test('the sidebar lists every page once', () => {
  const nav = readFileSync(new URL('apps/docs/src/lib/nav.ts', REPO_URL), 'utf8')
  const pages = readFileSync(new URL('apps/docs/src/lib/foundations.ts', REPO_URL), 'utf8')
  const looped = [...pages.matchAll(/slug:\s*'([^']+)'/g)]
    .map(([, slug]) => `/foundations/${slug}`)
    .filter((path) => path !== '/foundations/getting-started')
  const literal = [...nav.matchAll(/to:\s*'([^']+)'/g)].map(([, path]) => path as string)
  const all = [...looped, ...literal]
  assert.deepEqual(
    all.filter((path, at) => all.indexOf(path) !== at),
    []
  )
})

test('the Color page states each shared usage once, over every family it covers', () => {
  const sections = usageSections(buildTokens().semantic as Parameters<typeof usageSections>[0])
  const keys = sections.flatMap((section) => (section.usage ? [usageKey(section.usage)] : []))
  assert.deepEqual(
    sections
      .filter(
        (section) =>
          section.usage &&
          keys.indexOf(usageKey(section.usage)) !== keys.lastIndexOf(usageKey(section.usage))
      )
      .map((section) => section.ids.join(', ')),
    []
  )
  assert.ok(sections.some((section) => section.ids.length > 1))
  const view = readFileSync(new URL('apps/docs/src/components/tokens-view.vue', REPO_URL), 'utf8')
  assert.match(view, /usageSections\(tokens\.semantic\)/)
})

test('a search hint drops the benchmark notes a purpose carries for reviewers', () => {
  assert.equal(
    stripReviewerNotes(
      'Shows what an agent is doing (Cloudscape progressive steps, AI Elements Chain of Thought): the current step.'
    ),
    'Shows what an agent is doing: the current step.'
  )
  assert.equal(
    stripReviewerNotes(
      "Key and value tags of one resource, after Cloudscape's tag editor, built on AttributeEditor."
    ),
    'Key and value tags of one resource, built on AttributeEditor.'
  )
  assert.equal(
    stripReviewerNotes(
      "A toolbar of icon actions (a code panel, a preview), after Cloudscape's button group."
    ),
    'A toolbar of icon actions (a code panel, a preview).'
  )
  assert.equal(
    stripReviewerNotes('A list of rows (environment variables, headers) or columns.'),
    'A list of rows (environment variables, headers) or columns.'
  )
})

test('every Do and Don’t heading of a rendered page carries an id the outline can link', async () => {
  const withIds = await markdown('', { headingIds: true })
  const parts = markdownParts(
    withIds,
    [
      '## Do',
      '',
      '- a',
      '',
      "## Don't",
      '',
      '- b',
      '',
      '## Example',
      '',
      '### Do',
      '',
      '- c',
      '',
      "### Don't",
      '',
      '- d'
    ].join('\n')
  )
  const pairs = parts.flatMap((part) => ('pair' in part ? [part.pair] : []))
  assert.equal(pairs.length, 2)
  assert.deepEqual(
    pairs.map((pair) => [pair.doId, pair.dontId]),
    [
      ['do', 'dont'],
      ['example-do', 'example-dont']
    ]
  )
})

test('a foundation page drops the Enforcement section written for maintainers', () => {
  const source = [
    '## Do',
    '',
    'a',
    '',
    '## Enforcement',
    '',
    'lint gaps',
    '',
    '### Known gaps (review still owns these)',
    '',
    'more',
    '',
    '## Why',
    '',
    'b'
  ].join('\n')
  const kept = dropToolingSections(source)
  assert.doesNotMatch(kept, /Enforcement|lint gaps|Known gaps/)
  assert.match(kept, /## Do/)
  assert.match(kept, /## Why/)
})

test('a link to a repository file opens a new tab and says so', async () => {
  const file = fileURLToPath(new URL('../../../README.md', import.meta.url))
  const html = (await markdown(file)).render('See [the rules](rules/) and [the start](#start).')
  assert.match(
    html,
    /<a href="https:\/\/github\.com\/aziontech\/webkit\/[^"]+" target="_blank" rel="noopener noreferrer">the rules<span class="sr-only"> \(opens in a new tab\)<\/span><\/a>/
  )
  assert.match(html, /<a href="#start">the start<\/a>/)
})

test('a component page lists the ways it renders from the catalog channels, never a coding agent', () => {
  const catalog = readCatalog()
  const ways = (name: string) => waysIn(catalog.imports[name] ?? { import: '', kind: 'component' })
  assert.deepEqual(ways('stat-tile'), ['app', 'docs', 'site', 'chat'])
  assert.deepEqual(ways('doc-callout'), ['app', 'docs'])
  assert.deepEqual(ways('hero-section'), ['app', 'site'])
  assert.deepEqual(ways('data-table'), ['app'])
  assert.deepEqual(ways('button'), ['app', 'chat'])
  assert.deepEqual(ways('alert'), ['app', 'chat'])
  assert.deepEqual(ways('tabs'), ['app', 'chat'])
  const page = readFileSync(
    new URL('../src/pages/component-gallery-page.vue', import.meta.url),
    'utf8'
  )
  assert.match(page, /<AvailableIn\b/)
  assert.doesNotMatch(page, /ways-to-use|waysIn|'agent'/)
})

test('the Generative UI section renders its overview, tree example, A2UI mapping and one Do / Don’t', async () => {
  const doc = (name: string) =>
    fileURLToPath(new URL(`../../../packages/ui/docs/${name}`, import.meta.url))
  const overview = await renderMarkdownFile(doc('GENERATIVE_UI.md'))
  assert.equal(overview.title, 'Generative UI')
  const pairs = overview.parts.flatMap((part) => ('pair' in part ? [part.pair] : []))
  assert.equal(pairs.length, 1)
  assert.equal(pairs[0]?.type, 'guidance')
  assert.match(pairs[0]?.do ?? '', /allow-list/)
  assert.match(pairs[0]?.dont ?? '', /v-html/)
  const links = overview.parts.flatMap((part) => ('html' in part ? [part.html] : [])).join('')
  for (const slug of ['controlled', 'trees', 'catalog', 'actions', 'chat', 'a2ui'])
    assert.match(links, new RegExp(`href="/ai/generative-ui/${slug}"`), slug)
  assert.match(links, /href="\/foundations\/surfaces"/)
  const trees = await renderMarkdownFile(doc('generative-ui/trees.md'))
  assert.equal(trees.title, 'Component trees')
  const code = trees.parts.flatMap((part) => ('code' in part ? [part.code] : []))
  const tree = code.find((block) => block.lang === 'json' && block.code.includes('StatTileGroup'))
  assert.ok(tree, 'the full tree example is a JSON code part')
  const nodes = JSON.parse(tree.code) as { component: string }[]
  assert.deepEqual(
    nodes.map((node) => node.component),
    ['StatTileGroup', 'KeyValueList', 'Button']
  )
  const a2ui = await renderMarkdownFile(doc('generative-ui/a2ui.md'))
  assert.equal(a2ui.title, 'A2UI')
  const html = a2ui.parts.flatMap((part) => ('html' in part ? [part.html] : [])).join('')
  assert.match(
    html,
    /a2uiComponentMap[\s\S]*<table[^>]*>[\s\S]*<a href="\/components\/button">Button<\/a>/
  )
  assert.ok(a2ui.toc.some((heading) => heading.id === 'mapping'))
})

test('the Surfaces page names the four surfaces and no coding agent way', async () => {
  const file = fileURLToPath(new URL('../../../packages/ui/docs/SURFACES.md', import.meta.url))
  const { parts, title } = await renderMarkdownFile(file)
  assert.equal(title, 'Surfaces')
  const html = parts.flatMap((part) => ('html' in part ? [part.html] : [])).join('')
  for (const label of ['Vue app', 'Generative UI', 'Docs (MDX)', 'Site (page JSON)'])
    assert.ok(html.includes(label), label)
  assert.doesNotMatch(html, /<td>Agents<\/td>|Ways in/)
  assert.match(html, /href="\/ai\/generative-ui"/)
  const code = parts.flatMap((part) => ('code' in part ? [part.code] : []))
  const tree = code.find((block) => block.lang === 'json' && block.code.trimStart().startsWith('['))
  assert.deepEqual(
    (JSON.parse(tree?.code ?? '[]') as { component: string }[]).map((node) => node.component),
    ['StatTile']
  )
})

test('every reference file of a rendered skill is listed, rendered and linked (F12-SR-1)', async () => {
  const repo = fileURLToPath(new URL('../../../', import.meta.url))
  const { PATTERNS } = await import('../src/lib/patterns.ts')
  for (const page of PATTERNS) {
    const folder = `${repo}${page.markdown.replace(/SKILL\.md$/, 'references')}`
    const onDisk = existsSync(folder)
      ? readdirSync(folder)
          .filter((name) => name.endsWith('.md'))
          .map((name) => `${page.markdown.replace(/SKILL\.md$/, 'references')}/${name}`)
          .sort()
      : []
    const listed = page.references.map((reference) => reference.markdown).sort()
    assert.deepEqual(listed, onDisk, `skills/patterns.json references of ${page.slug}`)
    for (const reference of page.references) {
      const source = readFileSync(`${repo}${reference.markdown}`, 'utf8')
      assert.match(source, new RegExp(`^# ${reference.title}$`, 'm'), reference.markdown)
      assert.ok(
        readFileSync(`${repo}${page.markdown}`, 'utf8').includes(
          `(references/${reference.slug}.md)`
        ),
        `${page.markdown} links ${reference.markdown}`
      )
    }
  }
  const loaders = markdownLoaders()
  for (const page of PATTERNS)
    for (const reference of page.references)
      assert.ok(loaders.includes(JSON.stringify(reference.markdown)), reference.markdown)
})

test('a reference page renders through the markdown pipeline with its links resolved', async () => {
  const { PATTERN_REFERENCES } = await import('../src/lib/patterns.ts')
  const repo = fileURLToPath(new URL('../../../', import.meta.url))
  for (const reference of PATTERN_REFERENCES) {
    const doc = await renderMarkdownFile(`${repo}${reference.markdown}`)
    assert.equal(doc.title, reference.title)
    assert.ok(doc.toc.length > 0, reference.path)
    const html = JSON.stringify(doc.parts)
    assert.doesNotMatch(html, /<a href=\\"(?![/#]|https?:)/, reference.path)
  }
})

test('a link a shipped document writes to its own site stays inside the site', async () => {
  const md = await markdown('/x/packages/ui/docs/AI.md')
  const html = md.renderInline(
    '[Patterns](https://design.azion.run/patterns) and [other](https://example.com/patterns)'
  )
  assert.match(html, /<a href="\/patterns">Patterns<\/a>/)
  assert.match(html, /href="https:\/\/example\.com\/patterns"/)
})

test('a component or block named in code becomes a link with its name, unless it is a value', async () => {
  const md = await markdown('/x/.specs/attribute-editor.md', { linkNames: true })
  const html = md.renderInline(
    'Use `tag-editor`, see `edit/edit-rule-builder`, the `link` variant, here `attribute-editor`.'
  )
  assert.match(html, /<a href="\/components\/tag-editor">TagEditor<\/a>/)
  assert.match(html, /<a href="\/blocks\/edit\/edit-rule-builder">/)
  assert.match(html, /<code>link<\/code> variant/)
  assert.match(html, /here AttributeEditor\./)
})

test('a single word in API text is a value or a field, never a component link', async () => {
  const button = JSON.stringify(await buildComponent('button'))
  assert.match(button, /Visual variant\. <code>link<\/code> draws/)
  assert.doesNotMatch(button, /Visual variant\. <a/)
  const md = await markdown('/x/.specs/attribute-editor.md', { linkNames: true })
  const table = (head: string) =>
    md.render(
      `| ${head} | Payload | When |\n| --- | --- | --- |\n| \`open\` | \`(event)\` | The \`table\` opens a \`date-picker\` or a \`Drawer\`. |`
    )
  const api = table('Event')
  assert.match(api, /The <code>table<\/code> opens/)
  assert.match(api, /<a href="\/components\/date-picker">/)
  assert.match(api, /<a href="\/components\/drawer">/)
  assert.match(table('Moment'), /The <a href="\/components\/table">/)
})

test('a component named in PascalCase links too, and its own name stays plain', async () => {
  const md = await markdown('/x/.specs/attribute-editor.md', { linkNames: true })
  const html = md.renderInline(
    'Wrap it in `Drawer`; this is `AttributeEditor`; `Select.Item` stays.'
  )
  assert.match(html, /<a href="\/components\/drawer">Drawer<\/a>/)
  assert.match(html, /this is AttributeEditor;/)
  assert.match(html, /<code>Select\.Item<\/code>/)
})

test('a guideline heading keeps its name, and its parts move to a line below it', async () => {
  const md = await markdown('/x/guidelines.md', { headingIds: true, linkNames: true })
  const html = md.render('### A. Drawer and trigger — `Drawer`, `Button` (required)\n')
  assert.match(html, /<h3 id="a-drawer-and-trigger-drawer-button-required">/)
  assert.match(html, /<span>Drawer and trigger<\/span>/)
  assert.match(
    html,
    /<\/h3>\n?<p data-docs-parts="">Required, built from <a href="\/components\/drawer">Drawer<\/a>, <a href="\/components\/button">Button<\/a><\/p>/
  )
})

test('a fence names its file after the language, bare or as a title', () => {
  assert.deepEqual(fenceFile('vue create-page.vue'), { lang: 'vue', file: 'create-page.vue' })
  assert.deepEqual(fenceFile('ts title="vite.config.ts"'), { lang: 'ts', file: 'vite.config.ts' })
  assert.deepEqual(fenceFile('bash'), { lang: 'bash' })
  assert.deepEqual(fenceFile(''), { lang: 'txt' })
})

test('a skill or rule file with no page of its own is linked where the site serves it', async () => {
  const { servedSource } = await import('../plugins/content.ts')
  const repo = fileURLToPath(new URL('../../../', import.meta.url))
  const references = readdirSync(`${repo}skills`)
    .map((skill) => `skills/${skill}/references`)
    .filter((dir) => existsSync(`${repo}${dir}`))
    .flatMap((dir) => readdirSync(`${repo}${dir}`).map((name) => `${dir}/${name}`))
  assert.ok(references.length > 0)
  for (const file of references) assert.equal(servedSource(file), `/${file}`)
  assert.equal(servedSource('skills/azion-ui-usage/SKILL.md'), '/skills/azion-ui-usage/SKILL.md')
  assert.equal(servedSource('skills/azion-ui-usage/references/nothing.md'), null)
  assert.equal(servedSource('contributing/rules/props.md'), null)
})
