import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { posix } from 'node:path'
import test from 'node:test'

const { assetPagePath, buildLlms, checkLlms, FULL_BUDGETS, siteLlmsTxt, undocumentedExports } =
  await import('../../scripts/build-llms.mjs')

const catalog = JSON.parse(readFileSync(new URL('../../catalog.json', import.meta.url), 'utf-8'))
const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf-8'))
const files = buildLlms()
const inlineFiles = buildLlms(undefined, { inline: true })
const components = Object.keys(catalog.imports).filter(
  (n) => catalog.imports[n].kind === 'component'
)

const settledOnBase =
  process.env.GATES_PROFILE === 'branch' && 'pnpm sync:base regenerates llms/ on the base'

test('llms/ on disk matches the generator', { skip: settledOnBase }, () => {
  assert.deepEqual(checkLlms(files), [])
})

test('llms.txt follows the llmstxt.org shape: H1, summary, then H2 sections of links', () => {
  const lines = files['llms.txt'].split('\n')
  assert.match(lines[0], /^# \S/)
  assert.equal(lines.filter((l) => /^# /.test(l)).length, 1)
  assert.match(
    lines.find((l) => l.trim()),
    /^# /
  )
  assert.ok(
    lines.some((l) => /^> \S/.test(l)),
    'blockquote summary'
  )
  const firstH2 = lines.findIndex((l) => /^## /.test(l))
  assert.ok(lines.slice(0, firstH2).findIndex((l) => /^> /.test(l)) > 0)
  const sectionLines = lines.slice(firstH2).filter((l) => l.trim() && !/^## /.test(l))
  for (const l of sectionLines) assert.match(l, /^- \[[^\]]+\]\([^)]+\)(: .+)?$/, l)
  assert.ok(lines.includes('## Optional'))
})

test('every link in llms.txt and in the pages resolves to a generated file', () => {
  const missing = []
  for (const [file, text] of Object.entries(files)) {
    if (!file.endsWith('.md') && file !== 'llms.txt') continue
    for (const m of text.matchAll(/\]\(([^)\s]+\.(?:md|json|txt))\)/g)) {
      const target = posix.normalize(posix.join(posix.dirname(file), m[1]))
      if (target === '../catalog.json') continue
      if (/^https?:/.test(m[1]) || target.startsWith('..')) continue
      if (!(target in files)) missing.push(`${file} → ${m[1]}`)
    }
  }
  assert.deepEqual(missing, [])
})

function prose(text) {
  return text.replace(/^\s*```[\s\S]*?^\s*```/gm, '').replace(/`[^`\n]*`/g, '')
}

function shipped(path) {
  const rules = pkg.files.filter((f) => !/[*{]/.test(f))
  const covers = (rule) => path === rule || path.startsWith(`${rule}/`)
  return (
    rules.some((r) => !r.startsWith('!') && covers(r)) &&
    !rules.some((r) => r.startsWith('!') && covers(r.slice(1)))
  )
}

const AI_BUNDLE = ['skills', 'rules', 'agents', 'fragments']

test('llms.txt links each pattern to the skill file the package ships, and lists a topic once', () => {
  const patterns = JSON.parse(
    readFileSync(new URL('../../../../skills/patterns.json', import.meta.url), 'utf-8')
  ).patterns
  const index = files['llms.txt']
  assert.doesNotMatch(index, /github\.com\/aziontech\/webkit\/blob\/main\/skills\//)
  for (const page of patterns) {
    const href = `../skills/${page.skill}/SKILL.md`
    assert.equal(index.split(`](${href})`).length - 1, 1, href)
    assert.ok(
      existsSync(new URL(`../../../../skills/${page.skill}/SKILL.md`, import.meta.url)),
      page.skill
    )
    for (const reference of page.references ?? [])
      assert.ok(index.includes(`](../skills/${page.skill}/${reference.file})`), reference.file)
  }
  assert.equal(index.match(/^- \[Generative UI\]/gm)?.length, 1)
  assert.match(
    index,
    /^- \[Generative UI\]\(foundations\/generative-ui\.md\): .*\(\.\.\/skills\/azion-ui-generative-ui\/SKILL\.md\)/m
  )
  assert.ok(AI_BUNDLE.every((dir) => pkg.files.includes(dir)))
})

test('the site llms.txt links the skills and the catalog at their site paths', () => {
  const site = inlineFiles['llms.txt']
  assert.doesNotMatch(site, /\]\(\.\.\//)
  assert.match(site, /\]\(\/skills\/azion-ui-form\/SKILL\.md\)/)
  assert.match(site, /\]\(\/catalog\.json\)/)
  assert.doesNotMatch(site, /^## Brand and content$/m, 'the docs site adds its own pages')
  assert.equal(site, siteLlmsTxt(files['llms.txt']))
})

test('every relative link in llms/ resolves to a file the published package includes', () => {
  const dead = []
  for (const [file, text] of Object.entries(files)) {
    if (!file.endsWith('.md') && file !== 'llms.txt') continue
    for (const m of prose(text).matchAll(/\]\(([^)\s]+)\)/g)) {
      const href = m[1].split('#')[0]
      if (!href || /^[a-z]+:/.test(href)) continue
      const target = posix.normalize(posix.join('llms', posix.dirname(file), href))
      const source = AI_BUNDLE.some((dir) => target.startsWith(`${dir}/`))
        ? `../../../../${target}`
        : `../../${target}`
      const ok = target.startsWith('llms/')
        ? target.slice(5) in files
        : existsSync(new URL(source, import.meta.url)) && shipped(target)
      if (!ok) dead.push(`${file} → ${m[1]}`)
    }
  }
  assert.deepEqual(dead, [])
})

test('every repository link in llms/ points at a file that exists', () => {
  const repo = 'https://github.com/aziontech/webkit/blob/main/'
  const dead = new Set()
  for (const [file, text] of Object.entries(files)) {
    for (const m of prose(text).matchAll(
      /\]\((https:\/\/github\.com\/aziontech\/webkit\/blob\/main\/[^)\s#]+)/g
    )) {
      const path = m[1].slice(repo.length)
      if (!existsSync(new URL(`../../../../${path}`, import.meta.url)))
        dead.add(`${file} → ${path}`)
    }
  }
  assert.deepEqual([...dead], [])
})

test('a component page links its API JSON to the file beside it', () => {
  assert.match(files['components/dialog.md'], /API as JSON: \[dialog\.json\]\(dialog\.json\)/)
  assert.ok(files['components/dialog.json'])
})

function indexPages() {
  const linked = new Set(
    [
      ...files['llms.txt'].matchAll(/\]\(((?:components|blocks)(?:-[a-z0-9-]+)?\.md)(?:#[^)]*)?\)/g)
    ].map((m) => m[1])
  )
  return [...linked].map((file) => files[file] ?? '').join('\n')
}

test('every component has a page and a JSON API, and every block and foundation a page', () => {
  const reachable = indexPages()
  for (const n of components) {
    assert.ok(files[`components/${n}.md`], n)
    const api = JSON.parse(files[`components/${n}.json`])
    assert.equal(api.name, n)
    assert.ok(api.import.startsWith('@aziontech/ui/'))
    assert.ok(Array.isArray(api.props) && Array.isArray(api.examples))
    assert.match(reachable, new RegExp(`\\(components/${n}\\.md\\)`), n)
  }
  for (const id of Object.keys(catalog.blocks)) {
    assert.ok(files[`blocks/${id}.md`], id)
    assert.match(reachable, new RegExp(`\\(blocks/${id}\\.md\\)`), id)
  }
  for (const slug of [
    'tokens',
    'color',
    'typography',
    'spacing',
    'motion',
    'internationalization',
    'right-to-left',
    'devices'
  ]) {
    assert.ok(files[`foundations/${slug}.md`], slug)
  }
})

test('every component and block page keeps its standard sections (LEAN-20)', () => {
  const standard =
    /^## (States|Accessibility|v-model|Right-to-left|Responsive|Internationalization)\n\nIn full on the API page/m
  const pages = Object.entries(files).filter(
    ([path]) =>
      /^(components|blocks)\/.+\.md$/.test(path) && !/\/(api|examples|code(-\d+)?)\.md$/.test(path)
  )
  assert.ok(pages.length > 300)
  for (const [path, text] of pages) assert.doesNotMatch(text, standard, path)
})

test('a component page carries the API, guidance, accessibility and code', () => {
  for (const page of [files['components/button.md'], inlineFiles['components/button.md']]) {
    for (const heading of [
      '## When to use',
      '## When not to use',
      '## Do',
      '## API',
      '### Props',
      '## Accessibility'
    ]) {
      assert.ok(page.includes(`\n${heading}\n`), heading)
    }
    assert.match(page, /import Button from '@aziontech\/ui\/button'/)
  }
  assert.match(inlineFiles['components/button.md'], /```vue\n/)
  assert.match(
    files['components/button.md'],
    /^### Variants\n\n#### Default\n\nThe primary action[^\n]*\n\nFile: `examples\/button\/default\.vue`$/m
  )
  assert.match(
    inlineFiles['components/button.md'],
    /^#### With icon\n\nAn icon and a label[^\n]*\n\n```vue\n/m
  )
  const exampleCount = JSON.parse(
    readFileSync(new URL('../../examples/button/examples.json', import.meta.url), 'utf8')
  ).examples.length
  assert.equal(files['components/button.md'].match(/^File: `examples\//gm).length, exampleCount)
})

test('a block page carries guidelines, variants and the primary SFC', () => {
  for (const page of [
    files['blocks/auth/auth-sign-in.md'],
    inlineFiles['blocks/auth/auth-sign-in.md']
  ]) {
    assert.match(page, /## When to use/)
    assert.match(page, /## Variants/)
  }
  assert.equal(files['blocks/auth/auth-sign-in.md'], inlineFiles['blocks/auth/auth-sign-in.md'])
  assert.match(files['blocks/auth/auth-sign-in.md'], /\]\(auth-sign-in\/code\.md\)/)
  const code = inlineFiles['blocks/auth/auth-sign-in/code.md']
  const pages = code.includes('## Code (')
    ? [code]
    : [...code.matchAll(/\]\((code-\d+\.md)\)/g)].map(
        ([, page]) => inlineFiles[`blocks/auth/auth-sign-in/${page}`]
      )
  assert.match(pages.join('\n'), /## Code \(`Login`\)\n\n```vue\n<script setup( lang="ts")?>/)
  assert.match(
    Object.entries(files)
      .filter(([file]) => /^blocks\/auth\/auth-sign-in(?:\/code(?:-\d+)?)?\.md$/.test(file))
      .map(([, text]) => text)
      .join('\n'),
    /^- `blocks\/auth\/auth-sign-in\/auth-sign-in\.vue` \(`Login`\)$/m
  )
})

test('the shipped pages name the shipped block and example files instead of inlining them', () => {
  const shipped = (path) => pkg.files.some((entry) => path.startsWith(`${entry}/`))
  for (const [file, page] of Object.entries(files)) {
    if (!/^(blocks|components)\/.*\.md$/.test(file)) continue
    assert.doesNotMatch(page, /^## Code \(/m, file)
    const named = [
      ...page.matchAll(
        /^(?:- |File: )(?:[A-Za-z0-9]+: )?`((?:blocks|examples)\/[^`]+\.(?:vue|ts))`/gm
      )
    ]
    for (const [, path] of named) {
      assert.ok(existsSync(new URL(`../../${path}`, import.meta.url)), `${file} names ${path}`)
      assert.ok(shipped(path), `${file} names ${path}, which does not ship`)
    }
  }
  const pages = (set) =>
    Object.entries(set)
      .filter(([file]) => /^(blocks|components)\/.*\.md$/.test(file))
      .reduce((total, [, page]) => total + Buffer.byteLength(page), 0)
  assert.ok(pages(files) < pages(inlineFiles) * 0.7)
})

test('llms-full.txt and llms-full-site.txt hold every page between them, split by surface, under their budgets', () => {
  const full = files['llms-full.txt']
  const site = files['llms-full-site.txt']
  for (const [file, budget] of Object.entries(FULL_BUDGETS)) {
    assert.ok(Buffer.byteLength(files[file]) <= budget, `${file} over ${budget}`)
  }
  const splitPage = (f) =>
    !f.includes('/') ||
    f === 'product-ui/demos.md' ||
    /^(?:components|foundations)\/[^/]+\/[^/]+\.md$/.test(f) ||
    /^blocks\/[^/]+\/[^/]+\/[^/]+\.md$/.test(f)
  for (const file of Object.keys(files).filter((f) => f.endsWith('.md') && !splitPage(f))) {
    const name = file.match(/^components\/([a-z0-9-]+)\.md$/)?.[1]
    const surface = name ? (catalog.imports[name]?.surface ?? 'app') : 'app'
    const [home, other] = surface === 'app' ? [full, site] : [site, full]
    assert.ok(home.includes(`<!-- ${file} -->`), file)
    assert.ok(!other.includes(`<!-- ${file} -->`), `${file} appears twice`)
  }
  assert.match(files['llms.txt'], /\(llms-full-site\.txt\)/)
})

test('llms-full.txt cuts repeats and detail, the per-page files keep them', () => {
  const full = files['llms-full.txt']
  const entry = (file) => {
    const start = full.indexOf(`<!-- ${file} -->`)
    const end = full.indexOf('\n---\n', start)
    return full.slice(start, end === -1 ? undefined : end)
  }
  const tagRule = 'Only layout utilities (margin, flex and grid placement'
  assert.equal(full.split(tagRule).length - 1, 1, 'the tag-class rule is stated once')
  assert.ok(!files['components/button.md'].includes(tagRule), 'pages carry the short line')
  assert.match(files['components/button.md'], /^- Classes on the tag: layout utilities only/m)
  assert.doesNotMatch(entry('components/button.md'), /^## Common mistakes/m)
  assert.match(files['components/button.md'], /^## Common mistakes/m)
  assert.doesNotMatch(full, /^- API as JSON:/m)
  assert.match(files['components/button.md'], /^- API as JSON: \[button\.json\]/m)

  const multi = Object.keys(inlineFiles).find(
    (f) => /^components\/.*\.md$/.test(f) && (inlineFiles[f].match(/^### /gm) || []).length > 2
  )
  assert.ok(multi)
  assert.ok((inlineFiles[multi].match(/```vue\n/g) || []).length > 1, multi)
  assert.equal((entry(multi).match(/```vue\n/g) || []).length, 1, multi)

  const auth = entry('blocks/auth/auth-sign-in.md')
  assert.match(
    files['blocks/auth/auth-sign-in.md'] + (files['blocks/auth/auth-sign-in/api.md'] ?? ''),
    /^#{2,3} A\. Signed-out bar/m
  )
  assert.match(auth, /^- A\. Signed-out bar — `AppHeader` \(required\)$/m)
  assert.doesNotMatch(auth, /^### /m)
  assert.doesNotMatch(auth, /```vue/)
  assert.match(
    Object.entries(inlineFiles)
      .filter(([file]) => file.startsWith('blocks/auth/auth-sign-in/code'))
      .map(([, text]) => text)
      .join('\n'),
    /## Code \(`Login`\)/
  )

  const activity = entry('blocks/account/account-activity-history.md')
  assert.match(files['blocks/account/account-activity-history.md'], /^Then delete `sample\.ts`/m)
  assert.doesNotMatch(activity, /^Then delete `sample\.ts`/m, 'the step after cut code goes too')

  const builtIn = /^- (?:Visible focus|Contrast|Touch target|`motion-reduce:)/m
  assert.doesNotMatch(files['components/button.md'], builtIn, 'built-in guarantees are dropped')
  assert.doesNotMatch(entry('components/button.md'), builtIn)
  assert.match(
    entry('components/tooltip.md'),
    /^- Touch target: the trigger is the consumer's control/m,
    'a guarantee that hands work to the app stays'
  )

  const select = entry('components/select.md')
  const longLists = /^- Long lists: .*$/m
  assert.ok(files['components/select.md'].match(longLists)[0].length > 300)
  assert.ok(select.match(longLists)[0].length <= 222, 'a state note keeps its first sentence')
  assert.match(select, /^## Related\n\n`field`, `multi-select`/m, 'related components as names')
  assert.ok(
    select.split('\n').find((l) => l.startsWith('> ')).length <
      files['components/select.md'].split('\n').find((l) => l.startsWith('> ')).length,
    'the purpose keeps its first two sentences'
  )

  const settings = entry('blocks/edit/edit-resource.md')
  for (const heading of ['## Copy', '## Live on API v6']) {
    assert.match(
      files['blocks/edit/edit-resource.md'],
      new RegExp(`^${heading}\n\n(?!On the block page)\\S`, 'm')
    )
    assert.match(settings, new RegExp(`^${heading}\n\nOn the block page: \\[blocks/edit`, 'm'))
  }
  assert.match(settings, /^## Related\n\n`shell\/shell-console`, `create\/create-page`/m)
  assert.ok(settings.match(/^## Asked as\n\n(.+)$/m)[1].split('; ').length <= 8)

  for (const m of full.matchAll(/\]\(([^)\s]+\.(?:md|json))\)/g)) {
    if (/^https?:/.test(m[1])) continue
    assert.ok(m[1] in files, `llms-full.txt links ${m[1]}, which is not a file under llms/`)
  }
})

test('the package ships llms/', () => {
  assert.ok(pkg.files.includes('llms'))
})

test('the package keeps internal review notes out of the tarball', () => {
  assert.ok(pkg.files.includes('docs'))
  assert.ok(pkg.files.includes('!docs/reviews'))
})

test('every asset kind has a foundation page, linked from llms.txt, that lists every name', () => {
  for (const [kind, meta] of Object.entries(catalog.assets)) {
    const path = assetPagePath(kind)
    assert.ok(files[path], path)
    const page = Object.entries(files)
      .filter(([file]) => file === path || file.startsWith(`${path.slice(0, -3)}/`))
      .map(([, text]) => text)
      .join('\n')
    assert.match(files['llms.txt'], new RegExp(`\\(${path.replace('.', '\\.')}\\)`), path)
    const { items } = JSON.parse(
      readFileSync(new URL(`../../${meta.file}`, import.meta.url), 'utf-8')
    )
    assert.equal(items.length, meta.count, kind)
    for (const item of items)
      assert.ok(page.includes(`\`${item.class ?? item.name}\``), `${kind} ${item.name}`)
  }
  assert.match(files['foundations/illustrations.md'], /`ddos-protection`/)
  assert.match(
    Object.entries(files)
      .filter(([file]) => file.startsWith('foundations/icons/external'))
      .map(([, text]) => text)
      .join('\n'),
    /`az-color az-react`/
  )
  assert.match(files['foundations/icons.md'], /\]\(icons\/external\.md\)/)
})

test('a component that draws a registry asset links its asset page', () => {
  for (const [kind, meta] of Object.entries(catalog.assets)) {
    for (const name of meta.usedBy) {
      const page = files[`components/${name}.md`]
      assert.ok(page.includes('## Assets'), `${name}: ${kind}`)
      assert.ok(page.includes(`../${assetPagePath(kind)}`), `${name}: ${kind}`)
      const api = JSON.parse(files[`components/${name}.json`])
      assert.ok(
        api.assets.some((a) => a.kind === kind),
        `${name}.json: ${kind}`
      )
    }
  }
})

test('every public component export is documented in llms/components', () => {
  const view = buildLlms()
  assert.ok(files['components/chart-card.md'])
  assert.equal(catalog.imports['chart-card'].kind, 'component')
  const imports = JSON.parse(JSON.stringify(catalog.imports))
  imports['chart-card'] = { ...imports['chart-card'], kind: 'subcomponent', parent: 'chart' }
  const missing = undocumentedExports({ imports }, view)
  assert.ok(
    missing.some((m) => m.startsWith('chart-card')),
    missing.join('\n')
  )
  assert.deepEqual(undocumentedExports({ imports: catalog.imports }, files), [])
})

test('every composable export has an llms page built from its typed options', () => {
  const composables = Object.keys(catalog.imports).filter((n) => /^use-[a-z0-9-]+$/.test(n))
  assert.ok(composables.includes('use-collection'))
  for (const n of composables) {
    assert.ok(files[`composables/${n}.md`], n)
    assert.match(files['llms.txt'], new RegExp(`\\(composables/${n}\\.md\\)`))
  }
  const page = files['composables/use-collection.md']
  assert.match(page, /^# useCollection\n/)
  assert.match(page, /import \{ useCollection[^}]*\} from '@aziontech\/ui\/use-collection'/)
  assert.match(page, /```ts\nfunction useCollection<[^\n]*\(options: UseCollectionOptions<T, C>\)/)
  assert.match(
    page,
    /## `UseCollectionOptions<T extends object, C extends CollectionColumn = CollectionColumn>`/
  )
  assert.match(page, /\| `items` \| `MaybeRefOrGetter<readonly T\[\]>` \| Client mode: every item/)
  assert.match(
    page,
    /\| `pagination` \| `\{ pageSize\?: number; pageSizeOptions\?: number\[\] \}` \| (?!\*\*Required)/
  )
  assert.ok(page.indexOf('## `useCollection`') < page.indexOf('## `UseCollectionOptions'))
  assert.ok(page.indexOf('## `UseCollectionOptions') < page.indexOf('## `UseCollectionReturn'))
})

test('a preview component and block are marked on their pages, their JSON and in llms.txt', async () => {
  const { catalogView } = await import('../../scripts/build-llms.mjs')
  const copy = structuredClone(catalog)
  for (const entry of Object.values(copy.imports)) delete entry.stability
  for (const block of Object.values(copy.blocks)) delete block.stability
  copy.imports.button.stability = 'preview'
  copy.blocks['view/view-table'].stability = 'preview'
  const read = (file) =>
    JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf-8'))
  const out = buildLlms(catalogView(copy, read))
  assert.match(out['components/button.md'], /^- Stability: preview\./m)
  assert.equal(JSON.parse(out['components/button.json']).stability, 'preview')
  assert.match(out['blocks/view/view-table.md'], /^- Stability: preview\./m)
  assert.match(
    Object.entries(out)
      .filter(([file]) => /^components(?:-[a-z0-9-]+)?\.md$/.test(file))
      .map(([, text]) => text)
      .join('\n'),
    /^- \[Button\]\(components\/button\.md\): Preview\. /m
  )
  assert.match(
    out['blocks.md'],
    /^- \[view\/view-table\]\(blocks\/view\/view-table\.md\): Preview\. /m
  )
  assert.match(out['llms.txt'], /\]\(components(?:-actions)?\.md(?:#actions)?\): [^\n]*\bButton\b/)
  assert.doesNotMatch(out['components/badge.md'], /Stability/)
  assert.equal('stability' in JSON.parse(out['components/badge.json']), false)
})

test('the generator splits every page at its target: none of the package or site pages is over it', async () => {
  const { compareBaseline, packageSizes, siteSizes } =
    await import('../../scripts/check-llms-size.mjs')
  const result = compareBaseline({ ...packageSizes(files), ...siteSizes(inlineFiles) }, {})
  assert.deepEqual(
    result.warnings.map((w) => `${w.key} ${w.size} > ${w.target}`),
    []
  )
  assert.deepEqual(result.over, [])
})

test('every component page keeps its frontmatter, title, purpose, import and tag-class line in the first 2,000 characters', async () => {
  const { STYLE_SEAM_RULE, TAG_CLASS_RULE } =
    await import('../../scripts/lib/lean-component-doc.mjs')
  for (const [file, text] of Object.entries(files)) {
    if (!/^components\/[a-z0-9-]+\.md$/.test(file)) continue
    const head = text.slice(0, 2000)
    assert.match(head, /^---\n[\s\S]*?\n---\n\n# \S/, file)
    assert.match(head, /^> \S/m, file)
    assert.match(head, /^- Import(?: \(dot notation\))?: `import /m, file)
    assert.ok(head.includes(TAG_CLASS_RULE) || head.includes(STYLE_SEAM_RULE), file)
  }
})

test('a group page of an index never takes the name of a component, a block or another page', () => {
  const groups = Object.keys(files).filter((file) =>
    /^(?:components|blocks)-[a-z0-9-]+\.md$/.test(file)
  )
  for (const file of groups) {
    const [kind, ...rest] = file.slice(0, -3).split('-')
    const name = rest.join('-')
    assert.ok(!files[`${kind}/${name}.md`], `${file} reads like the page of ${kind}/${name}`)
    assert.ok(files['llms.txt'].includes(`](${file})`), `${file} is not linked from llms.txt`)
    assert.ok(files[`${kind}.md`].includes(`](${file})`), `${file} is not linked from ${kind}.md`)
  }
})

test('a split page keeps its guidance and the names of the API it moves', () => {
  for (const [file, text] of Object.entries(files)) {
    if (!/^foundations\/[a-z0-9-]+\/[a-z0-9-]+\.md$/.test(file)) continue
    assert.doesNotMatch(
      text.split('\n')[0],
      /: (?:Usage|When to use|When not to use|Do|Don't|Common mistakes|Related)$/,
      file
    )
  }
  for (const [file, text] of Object.entries(files)) {
    if (!/^components\/[a-z0-9-]+\.md$/.test(file)) continue
    if (!text.includes('\nProps, events and slots, with their types and defaults: [')) continue
    const name = file.slice('components/'.length, -3)
    const api = JSON.parse(files[`components/${name}.json`])
    for (const prop of api.props)
      assert.ok(text.includes(`\`${prop.name}\``), `${file} ${prop.name}`)
  }
})

test('a demo flow with a content file has a page, and the index lists every flow', () => {
  const demos = JSON.parse(
    readFileSync(new URL('../../catalog/demos.json', import.meta.url), 'utf-8')
  )
  const index = files['product-ui/demos.md']
  for (const flow of demos.flows) assert.ok(index.includes(`add flow/${flow.name}\``), flow.name)
  assert.match(files['llms.txt'], /^- \[Every demo flow[^\]]*\]\(product-ui\/demos\.md\): /m)
  const written = demos.flows.filter((flow) => flow.guide)
  assert.equal(written.length, demos.flows.length)
  assert.equal(
    Object.keys(files).filter((file) => file.startsWith('product-ui/demos/')).length,
    written.length
  )
  for (const flow of written) {
    const page = files[`product-ui/demos/${flow.name}.md`]
    const headings = [...page.matchAll(/^## (.+)$/gm)].map((match) => match[1])
    assert.deepEqual(headings, [
      'When to use',
      'When not to use',
      'Steps',
      ...(flow.guide.states.length ? ['States'] : []),
      'Adapt it',
      ...(flow.blocks.length ? ['Blocks'] : []),
      'Files'
    ])
    for (const step of flow.guide.steps) assert.ok(page.includes(step.text), step.path)
    for (const line of flow.guide.adapt) assert.ok(page.includes(line), line)
    for (const file of [...flow.pages, ...flow.shared]) assert.ok(page.includes(file), file)
  }
})
