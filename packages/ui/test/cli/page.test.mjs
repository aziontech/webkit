import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, symlinkSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  allowedHosts,
  checkPageUrl,
  formatPageResult,
  formatStep,
  operatePage,
  parseStep,
  tokenizeStep
} from '../../src/cli/page.js'
import { cleanup, makeProject, PKG_ROOT } from './lib/cli-project.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const FIXTURE = join(HERE, 'fixtures/page/form.html')
const CLI = join(PKG_ROOT, 'src/cli/cli.js')

test('the hand-written page-check declarations name every runtime export', async () => {
  const runtime = Object.keys(await import('../../src/cli/page.js'))
  const declared = readFileSync(join(PKG_ROOT, 'src/cli/page.d.ts'), 'utf8')
  const missing = runtime.filter(
    (name) => !new RegExp(`^export (?:const|function) ${name}\\b`, 'm').test(declared)
  )
  assert.deepEqual(missing, [], 'add these to src/cli/page.d.ts')
})

test('tokenizeStep keeps quoted names and regex names whole', () => {
  assert.deepEqual(
    tokenizeStep('type textbox "Domain name" \'shop.example.com\'').map((t) => t.value),
    ['type', 'textbox', 'Domain name', 'shop.example.com']
  )
  const [, , regex] = tokenizeStep('click button /^Copy/i')
  assert.equal(regex.regex, true)
  assert.equal(regex.value, '/^Copy/i')
  assert.deepEqual(
    tokenizeStep('expect text "a \\"quoted\\" word"').map((t) => t.value),
    ['expect', 'text', 'a "quoted" word']
  )
  assert.throws(() => tokenizeStep('click button "Save'), /unclosed quote/)
})

test('parseStep reads every action, and formatStep writes it back', () => {
  const cases = [
    ['goto /resources/new', { action: 'goto', url: '/resources/new' }],
    ['click button "Save"', { action: 'click', role: 'button', name: 'Save' }],
    ['open button "Account menu"', { action: 'open', role: 'button', name: 'Account menu' }],
    [
      'type textbox "Name" "shop-api"',
      { action: 'type', role: 'textbox', name: 'Name', text: 'shop-api' }
    ],
    [
      'select combobox "Plan" "Business"',
      { action: 'select', role: 'combobox', name: 'Plan', option: 'Business' }
    ],
    ['press Escape', { action: 'press', key: 'Escape' }],
    [
      'press textbox "Prompt" Enter',
      { action: 'press', role: 'textbox', name: 'Prompt', key: 'Enter' }
    ],
    ['close', { action: 'close' }],
    ['expect heading "shop-api"', { action: 'expect', role: 'heading', name: 'shop-api' }],
    ['expect text "was created"', { action: 'expect', text: 'was created' }],
    [
      'expect no link "resource-01"',
      { action: 'expect', absent: true, role: 'link', name: 'resource-01' }
    ],
    ['expect no text "Required"', { action: 'expect', absent: true, text: 'Required' }]
  ]
  for (const [text, step] of cases) {
    assert.deepEqual(parseStep(text), step, text)
    assert.deepEqual(parseStep(formatStep(step)), step, `round trip of ${text}`)
  }
  assert.deepEqual(parseStep('fill textbox "Name" x'), {
    action: 'type',
    role: 'textbox',
    name: 'Name',
    text: 'x'
  })
  assert.deepEqual(parseStep('click link /^resource-0\\d$/').name, {
    source: '^resource-0\\d$',
    flags: ''
  })
  assert.deepEqual(parseStep({ action: 'click', role: 'button', name: 'Save' }).name, 'Save')
})

test('parseStep explains a malformed step', () => {
  assert.throws(() => parseStep(''), /empty step/)
  assert.throws(() => parseStep('tap button "Save"'), /unknown action "tap"/)
  assert.throws(() => parseStep('click "Save"'), /needs a role and a name/)
  assert.throws(() => parseStep('click button'), /needs a name in quotes/)
  assert.throws(() => parseStep('type textbox "Name"'), /needs the text to type/)
  assert.throws(() => parseStep('select combobox "Plan"'), /needs the option/)
  assert.throws(() => parseStep('press textbox "Prompt"'), /takes a key/)
  assert.throws(() => parseStep('expect text'), /needs the text/)
  assert.throws(() => parseStep({ action: 'hover' }), /unknown action "hover"/)
})

test('operatePage says how to install Playwright when the project has none', async () => {
  const dir = makeProject()
  try {
    const result = await operatePage(dir, 'http://127.0.0.1:9/', [], { chromium: null })
    assert.equal(result.ok, false)
    assert.match(result.error, /npm i -D playwright/)
    assert.match(formatPageResult(result), /^FAIL page drives a browser/)
  } finally {
    cleanup(dir)
  }
})

test('operatePage opens only http(s) pages on a local or listed host', async () => {
  for (const url of [
    'file:///etc/passwd',
    'data:text/html,<p>hi</p>',
    'javascript:alert(1)',
    'ftp://127.0.0.1/'
  ]) {
    const result = await operatePage(PKG_ROOT, url, [], { chromium: null })
    assert.equal(result.ok, false)
    assert.match(result.error, /only http:\/\/ and https:\/\//, url)
  }
  for (const url of ['https://example.com/', 'http://169.254.169.254/latest/meta-data/']) {
    const result = await operatePage(PKG_ROOT, url, [], { chromium: null })
    assert.match(result.error, /is not a local host/, url)
  }
  assert.match(
    (await operatePage(PKG_ROOT, 'not a url', [], { chromium: null })).error,
    /not a URL/
  )
  for (const url of ['http://localhost:5173/a', 'http://127.0.0.1/', 'http://[::1]:4173/']) {
    assert.equal(checkPageUrl(url).href, new URL(url).href)
  }
  const hosts = allowedHosts(['preview.example.com'], {
    AZION_UI_PAGE_HOSTS: 'Staging.Example.Org'
  })
  assert.equal(checkPageUrl('https://preview.example.com/x', hosts).hostname, 'preview.example.com')
  assert.equal(checkPageUrl('https://staging.example.org/', hosts).hostname, 'staging.example.org')
  assert.throws(() => checkPageUrl('https://example.net/', hosts), /not a local host/)
})

const require = createRequire(join(PKG_ROOT, 'package.json'))
const { chromium } = await import('playwright')
const noBrowser = existsSync(chromium.executablePath())
  ? false
  : 'Chromium is not installed (npx playwright install chromium)'
const LOADED_TIMEOUT = 5000

async function serveFixture() {
  const server = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html' }).end(readFileSync(FIXTURE))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return { server, url: `http://127.0.0.1:${server.address().port}/` }
}

test('a form is filled, submitted and its success state seen', { skip: noBrowser }, async () => {
  const { server, url } = await serveFixture()
  try {
    const result = await operatePage(PKG_ROOT, url, [
      'expect heading "Create resource"',
      'type textbox "Name" "shop-api"',
      'select combobox "Region" "Europe"',
      'select combobox "Plan" "Business"',
      'select combobox "Owner" "Sam Lee"',
      'open button "Help"',
      'expect dialog "Help"',
      'close',
      'expect no text "was created"',
      'click button "Save"',
      'expect text "shop-api was created in Europe on Business for Sam Lee."',
      'expect no dialog "Help"'
    ])
    assert.equal(result.ok, true, formatPageResult(result))
    assert.equal(result.title, 'Create resource')
    assert.match(result.snapshot, /- heading "Create resource" \[level=1\]/)
    assert.match(result.snapshot, /- textbox "Name": shop-api/)
    assert.match(
      result.snapshot,
      /- status: shop-api was created in Europe on Business for Sam Lee\./
    )
    assert.doesNotMatch(result.snapshot, /dialog "Help"/)
  } finally {
    server.close()
  }
})

test(
  'a click inside an open dialog targets its button, not a trigger of the same name behind it',
  { skip: noBrowser },
  async () => {
    const { server, url } = await serveFixture()
    try {
      const result = await operatePage(
        PKG_ROOT,
        url,
        [
          'click button "Delete"',
          'expect alertdialog "Delete resource"',
          'click button "Delete"',
          'expect text "Resource deleted."'
        ],
        { strict: true }
      )
      assert.equal(result.ok, true, formatPageResult(result))
    } finally {
      server.close()
    }
  }
)

test(
  'a step that cannot run stops the run and keeps the snapshot',
  { skip: noBrowser },
  async () => {
    const { server, url } = await serveFixture()
    try {
      const missing = await operatePage(
        PKG_ROOT,
        url,
        ['click button "Publish"', 'click button "Save"'],
        { timeout: 300 }
      )
      assert.equal(missing.ok, false)
      assert.equal(missing.steps.length, 1)
      assert.match(missing.steps[0].error, /Timeout|waiting/)
      assert.match(missing.snapshot, /- button "Save"/)
      assert.match(formatPageResult(missing), /^FAIL click button "Publish": /)

      const inert = await operatePage(PKG_ROOT, url, ['open button "Does nothing"'], {
        timeout: 3000
      })
      assert.match(inert.steps[0].error, /opened nothing/)

      const present = await operatePage(PKG_ROOT, url, ['expect no button "Save"'], {
        timeout: 300
      })
      assert.match(present.steps[0].error, /still visible after 300 ms/)

      const nothingOpen = await operatePage(PKG_ROOT, url, ['close'], { timeout: 300 })
      assert.match(nothingOpen.steps[0].error, /no overlay is open/)
    } finally {
      server.close()
    }
  }
)

test(
  'an ambiguous name uses the first match, and fails the step in strict mode',
  { skip: noBrowser },
  async () => {
    const { server, url } = await serveFixture()
    try {
      const loose = await operatePage(PKG_ROOT, url, ['click button "Copy"'], {
        timeout: LOADED_TIMEOUT
      })
      assert.equal(loose.ok, true, formatPageResult(loose))
      assert.equal(loose.steps[0].matches, 2)
      assert.match(
        formatPageResult(loose),
        /^ok {3}click button "Copy" \(2 matches, used the first\)$/m
      )

      for (const step of ['click button "Copy"', 'expect button "Copy"']) {
        const strict = await operatePage(PKG_ROOT, url, [step, 'click button "Save"'], {
          timeout: LOADED_TIMEOUT,
          strict: true
        })
        assert.equal(strict.ok, false, step)
        assert.equal(strict.steps.length, 1, step)
        assert.match(
          strict.steps[0].error,
          /2 visible button elements are named "Copy"; strict mode/
        )
      }

      const unique = await operatePage(
        PKG_ROOT,
        url,
        ['click button "Save"', 'expect text "Name is required."'],
        {
          timeout: LOADED_TIMEOUT,
          strict: true
        }
      )
      assert.equal(unique.ok, true, formatPageResult(unique))
    } finally {
      server.close()
    }
  }
)

function runCli(dir, ...args) {
  return new Promise((resolve) => {
    const env = { ...process.env, NO_COLOR: '1' }
    delete env.FORCE_COLOR
    const child = spawn(process.execPath, [CLI, ...args], { cwd: dir, env })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk) => (stdout += chunk))
    child.stderr.on('data', (chunk) => (stderr += chunk))
    child.on('close', (code) => resolve({ code, stdout, stderr }))
  })
}

test('azion-ui page runs the steps through the CLI', { skip: noBrowser }, async () => {
  const { server, url } = await serveFixture()
  const dir = makeProject()
  try {
    mkdirSync(join(dir, 'node_modules'), { recursive: true })
    symlinkSync(
      dirname(require.resolve('playwright/package.json')),
      join(dir, 'node_modules', 'playwright'),
      'dir'
    )
    const passing = await runCli(
      dir,
      'page',
      url,
      'type textbox "Name" "shop-api"',
      'click button "Save"',
      'expect text "was created"'
    )
    assert.equal(passing.code, 0, passing.stdout + passing.stderr)
    assert.match(passing.stdout, /^ok {3}type textbox "Name" "shop-api"$/m)
    assert.match(passing.stdout, /^page: http:\/\/127\.0\.0\.1:\d+\/ \(Create resource\)$/m)

    const failing = await runCli(
      dir,
      'page',
      url,
      'click button "Publish"',
      '--timeout',
      '300',
      '--json'
    )
    assert.equal(failing.code, 1)
    const json = JSON.parse(failing.stdout)
    assert.equal(json.ok, false)
    assert.equal(json.steps[0].step, 'click button "Publish"')

    const help = await runCli(dir, 'page', '--help')
    assert.equal(help.code, 0)
    assert.match(help.stdout, /select <role> "<name>" "<option>"/)
    assert.match(help.stdout, /--strict/)

    const strict = await runCli(dir, 'page', url, 'click button "Copy"', '--strict', '--json')
    assert.equal(strict.code, 1)
    assert.match(JSON.parse(strict.stdout).steps[0].error, /strict mode/)

    const noUrl = await runCli(dir, 'page')
    assert.equal(noUrl.code, 1)
    assert.match(noUrl.stderr, /page needs a URL/)
  } finally {
    server.close()
    cleanup(dir)
  }
})

test('goto and navigations stay on the starting origin', { skip: noBrowser }, async () => {
  const away = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html' }).end('<title>Away</title><h1>Secret</h1>')
  })
  await new Promise((resolve) => away.listen(0, '127.0.0.1', resolve))
  const awayUrl = `http://localhost:${away.address().port}/`
  const home = createServer((req, res) => {
    res
      .writeHead(200, { 'content-type': 'text/html' })
      .end(`<title>Home</title><h1>Home</h1><a href="${awayUrl}">Away</a>`)
  })
  await new Promise((resolve) => home.listen(0, '127.0.0.1', resolve))
  const url = `http://127.0.0.1:${home.address().port}/`
  try {
    const jump = await operatePage(PKG_ROOT, url, [`goto ${awayUrl}`], { timeout: 500 })
    assert.equal(jump.ok, false)
    assert.match(jump.steps[0].error, /leaves http:\/\/127\.0\.0\.1:\d+; use a path on it/)

    const same = await operatePage(PKG_ROOT, url, ['goto /', 'expect heading "Home"'], {
      timeout: 500
    })
    assert.equal(same.ok, true, formatPageResult(same))

    const link = await operatePage(
      PKG_ROOT,
      url,
      ['click link "Away"', 'expect heading "Secret"'],
      {
        timeout: 500
      }
    )
    assert.equal(link.ok, false)
    assert.match(link.error, /the page left http:\/\/127\.0\.0\.1:\d+ for http:\/\/localhost:\d+/)
    assert.equal(link.snapshot, '')
    assert.doesNotMatch(JSON.stringify(link), /Secret/)
  } finally {
    home.close()
    away.close()
  }
})
