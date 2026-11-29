import assert from 'node:assert/strict'
import test from 'node:test'

import {
  exampleDataApplies,
  scanExampleCopy,
  scanExampleData
} from '../../src/eslint-plugin/lib/example-data.js'

const ids = (content) => scanExampleData(content)

test('domain fires on a sample host outside the reserved domains', () => {
  for (const content of [
    "const domain = 'origin.edgeflow.com'",
    'email: "jane@company.com"',
    "href: 'https://www.example.com.br'",
    "{ name: 'resource-01.example.app' }",
    "endpoint: 'https://api.provider.io/v1'"
  ]) {
    assert.ok(ids(content).includes('domain'), `expected domain for: ${content}`)
  }
})

test('domain stays silent on reserved domains, allowed hosts and code', () => {
  for (const content of [
    "email: 'm@example.com'",
    "host: 'api.example.org'",
    "href: 'https://docs.example.net/start'",
    "href: 'https://www.azion.com/en/documentation/'",
    "host: 'k7q2.map.azionedge.net'",
    "repo: 'https://github.com/aziontech/webkit'",
    'toast.info(message)',
    "import config from './tsconfig.app.json'",
    'run ./deploy.sh first'
  ]) {
    assert.ok(!ids(content).includes('domain'), `expected domain silent for: ${content}`)
  }
})

test('regional-format fires on Brazilian formats', () => {
  for (const content of [
    "postalCode: '01310-100'",
    'placeholder="00000-000"',
    "taxId: '00.000.000/0001-00'",
    "cpf: '115.023.039-10'",
    "phone: '+55 11 99999-0000'",
    'label="CNPJ"',
    "price: 'R$ 49'",
    "line1: 'Avenida Paulista, 1000'"
  ]) {
    assert.ok(ids(content).includes('regional-format'), `expected regional-format for: ${content}`)
  }
})

test('regional-format stays silent on the house format', () => {
  for (const content of [
    "postalCode: '94105'",
    "phone: '+1 555-0100'",
    "line1: '100 Market Street'",
    "price: '$49'",
    "label: 'Tax ID'"
  ]) {
    assert.ok(!ids(content).includes('regional-format'), `expected silent for: ${content}`)
  }
})

test('invented-brand fires on invented companies, not on Acme', () => {
  assert.ok(ids("name: 'edgeflow-production'").includes('invented-brand'))
  assert.ok(ids("org: 'Contoso'").includes('invented-brand'))
  assert.ok(!ids("org: 'Acme Inc.'").includes('invented-brand'))
})

test('exampleDataApplies skips tests, translated catalogs and the country list', () => {
  assert.ok(exampleDataApplies('packages/ui/examples/hero-form-section/default.vue'))
  assert.ok(exampleDataApplies('packages/ui/blocks/settings/settings-form/variants/profile.vue'))
  assert.ok(exampleDataApplies('skills/azion-ui-forms/SKILL.md'))
  assert.ok(!exampleDataApplies('packages/ui/src/components/input/chip/chip.test.ts'))
  assert.ok(!exampleDataApplies('packages/ui/src/locales/pt-BR.ts'))
  assert.ok(!exampleDataApplies('rules/azion-ui-example-data.md'))
  assert.ok(!exampleDataApplies('packages/ui/src/components/input/phone-input/lib/country-data.ts'))
})

test('retired-product-name fires on a retired Azion product name', () => {
  for (const content of [
    'title="Edge Functions"',
    ":tags=\"['Console', 'Edge SQL']\"",
    '<Footer.Link>Edge Application</Footer.Link>',
    "label: 'New Edge Function'",
    "description: 'Edge functions run every month'",
    'a same-origin edge function proxy',
    'href="/docs/edge-firewall"',
    'title="Edge Applications"'
  ]) {
    assert.ok(
      ids(content).includes('retired-product-name'),
      `expected retired name for: ${content}`
    )
  }
})

test('retired-product-name stays silent on the official names and Edge DNS', () => {
  for (const content of [
    'title="Functions"',
    'title="SQL Database"',
    'label="Applications"',
    'label="Edge DNS"',
    'label="Edge Nodes"',
    'label="Edge cache"',
    "href: 'https://www.azion.com/en/success-case/acme-using-azion-edge-application/'",
    '"ai-edge-functions": "az-functions"'
  ]) {
    assert.ok(!ids(content).includes('retired-product-name'), `unexpected for: ${content}`)
  }
})

test('the retired names match deprecatedNames in the product list', async () => {
  const { readFile } = await import('node:fs/promises')
  const { RETIRED_PRODUCT_NAMES } = await import('../../src/eslint-plugin/lib/example-data.js')
  const products = JSON.parse(
    await readFile(new URL('../catalog/azion-products.json', import.meta.url), 'utf8')
  )
  assert.deepEqual(
    [...RETIRED_PRODUCT_NAMES].sort(),
    products.deprecatedNames.map((entry) => entry.deprecated).sort()
  )
})

test('specs are scanned for retired names', async () => {
  const { RETIRED_NAME_DIRS, scanRetiredNames } =
    await import('../../src/eslint-plugin/lib/example-data.js')
  assert.deepEqual(RETIRED_NAME_DIRS, ['.specs'])
  assert.deepEqual(scanRetiredNames('Run it in Claude.ai and on Edge SQL'), [
    'retired-product-name'
  ])
})

test('the microcopy skill may name the retired products it bans', () => {
  assert.equal(exampleDataApplies('skills/azion-ui-microcopy/SKILL.md'), false)
})

const EXAMPLE = 'packages/ui/examples/card/default.vue'
const COMPONENT = 'packages/ui/src/components/content/card/card.vue'
const copy = (content, rel = EXAMPLE) => scanExampleCopy(content, rel)

test('dead-link fires on a link that goes nowhere in an example or block', () => {
  for (const content of [
    '<Button href="#">Open</Button>',
    "<a href=''>Home</a>",
    '<Link href="javascript:void(0)">Docs</Link>'
  ]) {
    assert.deepEqual(copy(content), ['dead-link'], content)
    assert.deepEqual(copy(content, 'packages/ui/blocks/view/view-table/view-table.vue'), [
      'dead-link'
    ])
  }
})

test('dead-link stays silent on real routes, anchors and outside examples and blocks', () => {
  for (const content of [
    '<Button href="/resources">Open</Button>',
    '<a href="#pricing">Pricing</a>',
    ':href="link.href"',
    'data-href="#"'
  ]) {
    assert.deepEqual(copy(content), [], content)
  }
  assert.deepEqual(copy('<a href="#">Skip</a>', COMPONENT), [])
})

test('placeholder-copy fires on lorem ipsum, TODO and foo in an example', () => {
  assert.deepEqual(copy('<p>Lorem ipsum dolor</p>'), ['placeholder-copy'])
  for (const content of ['<p>lorem ipsum</p>', "title: 'TODO'", '<Input value="foo" />', 'TBD'])
    assert.ok(copy(content).includes('placeholder-copy'), content)
  for (const content of ['<p>Deploy your first function.</p>', "name: 'food-delivery'", 'today'])
    assert.ok(!copy(content).includes('placeholder-copy'), content)
})

test('misspelled-name fires on a wrongly cased name anywhere and stays silent on the right case', () => {
  for (const content of ["label: 'Javascript'", 'Sign in with Github', 'Typescript'])
    assert.deepEqual(copy(content, COMPONENT), ['misspelled-name'], content)
  for (const content of ["label: 'JavaScript'", 'GitHub', 'TypeScript', 'Node.js', 'javascript'])
    assert.deepEqual(copy(content, COMPONENT), [], content)
})

test('new-tab-unannounced fires on a raw new-tab link with no notice', () => {
  assert.deepEqual(copy('<a href="https://example.com" target="_blank" rel="noopener">Docs</a>'), [
    'new-tab-unannounced'
  ])
  assert.deepEqual(
    copy(
      '<a href="https://example.com" target="_blank">Docs<span class="sr-only">{{ t(\'common.newTab\') }}</span></a>'
    ),
    []
  )
  assert.deepEqual(copy('<Link href="https://example.com" target="_blank">Docs</Link>'), [])
  assert.deepEqual(copy('<a href="/docs">Docs</a>'), [])
})

test('autocomplete-token fires on a value that is not an HTML autofill token', () => {
  for (const value of ['password', 'emails', 'phone', 'on email', 'billing'])
    assert.deepEqual(copy(`<Input autocomplete="${value}" />`), ['autocomplete-token'], value)
})

test('autocomplete-token stays silent on autofill tokens, bound values and aria-autocomplete', () => {
  for (const content of [
    '<Input autocomplete="off" />',
    '<input autocomplete="current-password" />',
    '<Input autocomplete="shipping postal-code" />',
    '<Input autocomplete="section-work billing work tel" />',
    '<Input autocomplete="username webauthn" />',
    '<Input :autocomplete="field.autocomplete" />',
    '<input aria-autocomplete="list" />'
  ])
    assert.deepEqual(copy(content), [], content)
})
