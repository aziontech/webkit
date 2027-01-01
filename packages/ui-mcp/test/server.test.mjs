import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const PKG_ROOT = fileURLToPath(new URL('..', import.meta.url))
const SERVER = fileURLToPath(new URL('../src/server.js', import.meta.url))
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

function startServer({ cwd = PKG_ROOT } = {}) {
  const env = { ...process.env }
  delete env.AZION_UI_CATALOG_PATH
  const child = spawn(process.execPath, [SERVER], {
    cwd,
    env,
    stdio: ['pipe', 'pipe', 'pipe']
  })
  const pending = new Map()
  let buffer = ''
  let stderr = ''
  child.stderr.on('data', (chunk) => (stderr += chunk))
  child.stdout.on('data', (chunk) => {
    buffer += chunk
    let newline
    while ((newline = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, newline).trim()
      buffer = buffer.slice(newline + 1)
      if (!line) continue
      const message = JSON.parse(line)
      pending.get(message.id)?.(message)
      pending.delete(message.id)
    }
  })
  let nextId = 1
  const request = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++
      const timer = setTimeout(() => reject(new Error(`${method} timed out\n${stderr}`)), 15000)
      pending.set(id, (message) => {
        clearTimeout(timer)
        resolve(message)
      })
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`)
    })
  const notify = (method, params = {}) =>
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method, params })}\n`)
  return { child, request, notify, stderr: () => stderr }
}

test('the bin points at the server and the package depends on @aziontech/ui', () => {
  assert.equal(pkg.bin['azion-ui-mcp'], './src/server.js')
  assert.ok(pkg.dependencies['@aziontech/ui'])
  assert.ok(pkg.dependencies['@modelcontextprotocol/sdk'])
  assert.ok(pkg.dependencies.zod)
})

test('the server and README name one live host, with no /llms/ prefix on site pages', () => {
  const source = readFileSync(SERVER, 'utf8')
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  assert.equal(source.match(/https:\/\/design\.azion\.run/g)?.length, 1)
  for (const text of [source, readme]) {
    assert.doesNotMatch(text, /design\.azion\.com/)
    assert.doesNotMatch(text, /azion\.run\/llms\//)
  }
})

test('the server imports the query engine from the published @aziontech/ui export', () => {
  const source = readFileSync(SERVER, 'utf8')
  assert.match(source, /from '@aziontech\/ui\/catalog-queries'/)
  assert.doesNotMatch(source, /\.\.\/[^']*src\//)
})

test('the server answers over stdio from the installed @aziontech/ui catalog', async (t) => {
  const server = startServer()
  t.after(() => server.child.kill())

  const init = await server.request('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'azion-ui-mcp-test', version: '0.0.0' }
  })
  assert.equal(init.result.serverInfo.name, '@aziontech/ui-mcp')
  assert.equal(init.result.serverInfo.version, pkg.version)
  server.notify('notifications/initialized')

  const list = await server.request('tools/list')
  const names = list.result.tools.map((tool) => tool.name)
  for (const name of [
    'get_block',
    'get_component',
    'get_import',
    'search_blocks',
    'search_components',
    'search_demos',
    'suggest_component',
    'validate_usage',
    'list_releases',
    'get_generative_catalog',
    'validate_generative_tree',
    'render_ui'
  ]) {
    assert.ok(names.includes(name), `missing tool ${name}`)
  }
  assert.ok(!names.some((name) => /pattern/.test(name)), 'no tool keeps the old pattern name')

  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  const undocumented = []
  for (const tool of list.result.tools) {
    const row = readme.split('\n').find((line) => line.startsWith(`| \`${tool.name}\``))
    if (!row) {
      undocumented.push(`${tool.name}: no row in the README tool table`)
      continue
    }
    for (const arg of Object.keys(tool.inputSchema.properties ?? {})) {
      if (!row.includes(`\`${arg}\``)) undocumented.push(`${tool.name}: argument ${arg}`)
    }
  }
  assert.deepEqual(undocumented, [], 'document every tool and argument in README.md')

  const vocabulary = JSON.parse(
    readFileSync(new URL('../../ui/catalog.json', import.meta.url), 'utf8')
  ).vocabulary.props
  const preferred = []
  for (const tool of list.result.tools) {
    for (const { aliases } of vocabulary) {
      for (const alias of aliases) {
        if (new RegExp(`\\b${alias} over\\b`).test(tool.description)) {
          preferred.push(`${tool.name}: prefers the banned alias "${alias}"`)
        }
      }
    }
  }
  assert.deepEqual(preferred, [], 'a tool description teaches a banned alias')

  const validate = list.result.tools.find((tool) => tool.name === 'validate_usage')
  const componentDoc = validate.inputSchema.properties.component.description
  assert.match(componentDoc, /layout utilities \(w-full, [^)]+\)/)

  const demos = JSON.parse(
    (
      await server.request('tools/call', {
        name: 'search_demos',
        arguments: { query: 'delete dialog', area: 'app' }
      })
    ).result.content[0].text
  )
  assert.equal(demos.ok, true)
  assert.equal(demos.base, 'https://design.azion.run/demos')
  assert.equal(demos.matches[0].path, '/console/resources/:id/delete')
  assert.ok(demos.matches[0].blocks.some((block) => block.id === 'edit/edit-delete-dialog'))
  assert.match(demos.matches[0].starter, /^npx @aziontech\/ui create \S+ --template app$/)
  assert.ok(demos.matches[0].tests.some((entry) => entry.kind === 'visual'))

  const usage = async (args) =>
    JSON.parse(
      (await server.request('tools/call', { name: 'get_usage_example', arguments: args })).result
        .content[0].text
    )
  const firstUsage = await usage({ name: 'button' })
  assert.equal(firstUsage.example.stem, 'default')
  const outlineListing = firstUsage.examples.find((entry) => entry.stem === 'outline')
  assert.equal(outlineListing.title, 'Outline')
  assert.equal(outlineListing.group, 'Variants')
  assert.ok(outlineListing.summary)
  const outline = await usage({ name: 'button', example: 'outline' })
  assert.equal(outline.ok, true)
  assert.deepEqual(outline.example, outlineListing)
  assert.match(outline.sfc, /variant="outline"/)
  assert.equal((await usage({ name: 'button', example: 'WithIcon' })).example.title, 'With icon')
  const missing = await usage({ name: 'button', example: 'nope' })
  assert.equal(missing.ok, false)
  assert.equal(missing.examples.length, firstUsage.examples.length)

  const call = await server.request('tools/call', {
    name: 'get_import',
    arguments: { name: 'button' }
  })
  const answer = JSON.parse(call.result.content[0].text)
  assert.equal(answer.importPath, '@aziontech/ui/button')
  const callTool = async (name, args) =>
    JSON.parse(
      (await server.request('tools/call', { name, arguments: args })).result.content[0].text
    )
  const compound = await callTool('get_import', { name: 'table' })
  assert.equal(compound.importPath, '@aziontech/ui/table')
  assert.equal(compound.binding, 'Table')
  assert.equal(compound.treeShakeable, false)
  assert.equal(compound.rootAlternative.importPath, '@aziontech/ui/table-root')
  assert.equal(compound.rootAlternative.binding, 'TableRoot')
  assert.equal(compound.rootAlternative.treeShakeable, true)
  assert.equal('compoundAlternative' in compound, false)
  assert.ok(compound.subcomponents.includes('@aziontech/ui/table-row'))

  const button = await callTool('get_component', { name: 'button' })
  assert.equal(button.url, 'https://design.azion.run/components/button')
  assert.equal(button.mdUrl, 'https://design.azion.run/components/button.md')
  assert.equal(button.jsonUrl, 'https://design.azion.run/components/button.json')
  assert.equal(button.llmsPath, 'node_modules/@aziontech/ui/llms/components/button.md')
  assert.ok(
    existsSync(
      new URL(
        '../../llms/components/button.md',
        import.meta.resolve('@aziontech/ui/catalog-queries')
      )
    )
  )
  const row = await callTool('get_component', { name: 'table-row' })
  assert.equal(row.page, 'table')
  assert.equal(row.mdUrl, 'https://design.azion.run/components/table.md')
  assert.equal((await callTool('get_component', { name: 'nope-nope' })).ok, false)
  const page = async (args) =>
    JSON.parse(
      (await server.request('tools/call', { name: 'list_components', arguments: args })).result
        .content[0].text
    )
  const first = await page({})
  assert.equal(first.components.length, 60)
  assert.ok(first.count > 60)
  assert.equal(first.nextCursor, '60')
  const second = await page({ cursor: first.nextCursor })
  assert.equal(second.components[0].name > first.components[59].name, true)
  assert.ok(Buffer.byteLength(JSON.stringify(first)) < 20_000)

  const tokens = JSON.parse(
    (
      await server.request('tools/call', {
        name: 'list_tokens',
        arguments: { category: '--chart-diverging-negative-2' }
      })
    ).result.content[0].text
  )
  const [step] = tokens.tokens
  assert.equal(step.name, '--chart-diverging-negative-2')
  assert.match(step.light, /^#[0-9A-F]{6}$/i)
  assert.match(step.dark, /^#[0-9A-F]{6}$/i)
  assert.ok(step.purpose)

  const utilities = JSON.parse(
    (
      await server.request('tools/call', {
        name: 'list_tokens',
        arguments: { category: 'utilities' }
      })
    ).result.content[0].text
  )
  const ring = utilities.tokens.find((t) => t.name === 'focus-ring')
  assert.match(ring.value, /focus-visible:ring-2/)
  assert.ok(ring.purpose)

  const block = JSON.parse(
    (
      await server.request('tools/call', {
        name: 'get_block',
        arguments: { id: 'dashboard/dashboard-analytics', sections: ['guidelines'] }
      })
    ).result.content[0].text
  )
  assert.equal('sfc' in block, false)
  assert.ok(block.guidelines)
  assert.deepEqual(block.omitted, ['sfc'])
  assert.equal(block.url, 'https://design.azion.run/blocks/dashboard/dashboard-analytics')
  assert.equal(block.mdUrl, 'https://design.azion.run/blocks/dashboard/dashboard-analytics.md')
  assert.equal(
    block.llmsPath,
    'node_modules/@aziontech/ui/llms/blocks/dashboard/dashboard-analytics.md'
  )

  const instructions = init.result.instructions
  assert.match(instructions, /https:\/\/design\.azion\.run\/llms\.txt/)
  assert.doesNotMatch(instructions, /design\.azion\.com|\/llms\/(brand|content)/)

  const generative = JSON.parse(
    (await server.request('tools/call', { name: 'get_generative_catalog', arguments: {} })).result
      .content[0].text
  )
  assert.equal(generative.ok, true)
  assert.equal(generative.version, 1)
  assert.equal(generative.components.Button.actionable, true)
  assert.equal(generative.components.StatTile.props, undefined)
  assert.ok(generative.howTo.length > 0)
  const text = async (name, args) =>
    (await server.request('tools/call', { name, arguments: args })).result.content[0].text
  const props = JSON.parse(await text('get_generative_catalog', { components: ['StatTile'] }))
  assert.equal(props.components.StatTile.props.additionalProperties, false)

  for (const [name, args] of [
    ['get_block', { id: 'edit/edit-resource' }],
    ['get_block', { id: 'edit/edit-resource', sections: ['sfc'] }],
    ['get_block', { id: 'ai/ai-chat', file: 'sample.ts' }],
    ['get_component', { name: 'data-table' }],
    ['get_component', { name: 'flow-diagram' }],
    ['list_components', { limit: 300 }],
    ['list_assets', { kind: 'icons' }],
    ['list_assets', { kind: 'productVisuals' }],
    ['search_blocks', { query: '' }],
    ['search_demos', { query: '' }],
    ['list_releases', {}]
  ]) {
    const answer = await text(name, args)
    assert.ok(answer.length <= 40_500, `${name} ${JSON.stringify(args)}: ${answer.length}`)
    assert.equal(JSON.parse(answer).ok, true, `${name} ${JSON.stringify(args)}`)
  }

  const check = async (args) =>
    JSON.parse(
      (await server.request('tools/call', { name: 'validate_generative_tree', arguments: args }))
        .result.content[0].text
    )
  assert.deepEqual(await check({ tree: generative.example }), { ok: true, issues: [] })
  const bad = await check({
    tree: [
      { component: 'Marquee' },
      { component: 'Tag', props: { severity: 'error' }, action: { name: 'go' } }
    ]
  })
  assert.equal(bad.ok, false)
  assert.deepEqual(
    bad.issues.map((issue) => issue.path),
    ['[0].component', '[1].props.severity', '[1].action']
  )
  assert.deepEqual(await check({ tree: [{ component: 'EmptyState' }], partial: true }), {
    ok: true,
    issues: []
  })
  assert.equal((await check({ tree: 'StatTile' })).ok, false)

  assert.match(server.stderr(), /@aziontech\/ui-mcp ready \(Azion UI \d+\.\d+\.\d+, \d+ exports\)/)
})

test('render_ui shows a checked tree through the generative view MCP App', async (t) => {
  const server = startServer()
  t.after(() => server.child.kill())
  await server.request('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'azion-ui-mcp-test', version: '0.0.0' }
  })
  server.notify('notifications/initialized')

  const tools = (await server.request('tools/list')).result.tools
  const render = tools.find((tool) => tool.name === 'render_ui')
  assert.ok(render, 'render_ui is listed')
  assert.equal(render._meta.ui.resourceUri, 'ui://azion-ui/generative-view')
  assert.equal(render._meta['ui/resourceUri'], 'ui://azion-ui/generative-view')
  assert.deepEqual(Object.keys(render.inputSchema.properties).sort(), ['title', 'tree'])

  const resources = (await server.request('resources/list')).result.resources
  const listed = resources.find((resource) => resource.uri === 'ui://azion-ui/generative-view')
  assert.ok(listed, 'the generative view resource is listed')
  assert.equal(listed.mimeType, 'text/html;profile=mcp-app')

  const read = await server.request('resources/read', { uri: 'ui://azion-ui/generative-view' })
  const [content] = read.result.contents
  assert.equal(content.uri, 'ui://azion-ui/generative-view')
  assert.equal(content.mimeType, 'text/html;profile=mcp-app')
  assert.equal(content._meta.ui.prefersBorder, true)
  const html = content.text
  assert.match(html, /^<!doctype html>/i)
  assert.match(html, /<script type="module">/)
  assert.doesNotMatch(html, /<script[^>]+\bsrc=/i, 'no external script')
  assert.doesNotMatch(html, /<link\b/i, 'no external stylesheet or preload')
  assert.doesNotMatch(
    html,
    /url\((?!["']?data:)[^)]*\.(woff2?|ttf|otf|png|svg|jpe?g)/i,
    'assets are inline'
  )
  assert.match(html, /ui\/initialize/)
  assert.match(html, /ui\/notifications\/size-changed/)
  assert.ok(Buffer.byteLength(html) < 1_440_000, `the app is ${Buffer.byteLength(html)} bytes`)

  const call = (args) => server.request('tools/call', { name: 'render_ui', arguments: args })
  const tree = [
    {
      component: 'StatTile',
      key: 'requests',
      props: { label: 'Requests', value: 1284000 }
    },
    {
      component: 'Button',
      key: 'purge',
      props: { label: 'Purge cache' },
      action: { name: 'purge_cache', args: { domain: 'app.example.com' } }
    }
  ]
  const shown = (await call({ tree, title: 'Traffic for acme-store' })).result
  assert.notEqual(shown.isError, true)
  assert.deepEqual(shown.structuredContent, { tree, title: 'Traffic for acme-store' })
  assert.match(shown.content[0].text, /"Traffic for acme-store" \(2 components\)/)

  const refused = (
    await call({
      tree: [{ component: 'Marquee' }, { component: 'Tag', props: { severity: 'error' } }]
    })
  ).result
  assert.equal(refused.isError, true)
  assert.equal(refused.structuredContent, undefined)
  const answer = JSON.parse(refused.content[0].text)
  assert.equal(answer.ok, false)
  assert.deepEqual(
    answer.issues.map((issue) => issue.path),
    ['[0].component', '[1].props.severity']
  )
  assert.equal((await call({ tree: 'StatTile' })).result.isError, true)
})

const UI_ROOT = fileURLToPath(new URL('../../ui/', import.meta.url))
const playwright = await import(
  pathToFileURL(
    createRequire(new URL('../../ui/package.json', import.meta.url)).resolve('playwright')
  ).href
)
const chromium = playwright.chromium ?? playwright.default.chromium
const noBrowser = existsSync(chromium.executablePath())
  ? false
  : 'Chromium is not installed (npx playwright install chromium)'

test(
  'check_page fills a form by role and name and returns the tree',
  { skip: noBrowser },
  async (t) => {
    const fixture = readFileSync(
      new URL('../../ui/test/cli/fixtures/page/form.html', import.meta.url)
    )
    const http = createServer((req, res) =>
      res.writeHead(200, { 'content-type': 'text/html' }).end(fixture)
    )
    await new Promise((resolve) => http.listen(0, '127.0.0.1', resolve))
    const server = startServer({ cwd: UI_ROOT })
    t.after(() => {
      server.child.kill()
      http.close()
    })
    await server.request('initialize', {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'azion-ui-mcp-test', version: '0.0.0' }
    })
    server.notify('notifications/initialized')
    const call = (args) =>
      server
        .request('tools/call', { name: 'check_page', arguments: args })
        .then((message) => JSON.parse(message.result.content[0].text))
    const url = `http://127.0.0.1:${http.address().port}/`

    const read = await call({ url })
    assert.equal(read.ok, true)
    assert.deepEqual(read.steps, [])
    assert.match(read.snapshot, /- combobox "Plan"/)

    const done = await call({
      url,
      steps: ['type textbox "Name" "shop-api"', 'click button "Save"', 'expect text "was created"']
    })
    assert.equal(done.ok, true, JSON.stringify(done.steps))
    assert.match(done.snapshot, /- status: shop-api was created/)

    const failed = await call({ url, steps: ['type textbox "Email" "m@example.com"'], width: 390 })
    assert.equal(failed.ok, false)
    assert.equal(failed.steps[0].ok, false)
  }
)
