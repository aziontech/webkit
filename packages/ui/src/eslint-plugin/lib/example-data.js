const TLD = '(?:com\\.br|com|net|org|io|app|dev|co|cloud|ai|br|xyz)'

const DOMAIN = new RegExp(`(?<![\\w.-])(?:[a-z0-9-]+\\.)+${TLD}(?![\\w-]|\\.\\w)`, 'gi')

const RESERVED = /(?:^|\.)example\.(?:com|net|org)$/i

const EXAMPLE_DATA_ALLOWED_HOSTS = [
  'azion.com',
  'azion.app',
  'azionedge.net',
  'aziondns.net',
  'aziondns.com',
  'aziondns.org',
  'github.com',
  'githubusercontent.com',
  'npmjs.com',
  'npmjs.org',
  'w3.org',
  'schema.org',
  'x.com',
  'twitter.com',
  'linkedin.com',
  'youtube.com',
  'instagram.com',
  'facebook.com',
  'discord.com',
  'discord.gg',
  'reddit.com',
  'creativecommons.org',
  'figma.com',
  'opencode.ai',
  'monashees.com',
  'qualcommventures.com',
  'vanta.com'
]

export const EXAMPLE_DATA_DIRS = [
  'packages/ui/src',
  'packages/ui/blocks',
  'packages/ui/examples',
  'skills',
  'rules'
]

export const RETIRED_NAME_DIRS = ['.specs']

export function exampleDataApplies(rel) {
  if (!/\.(vue|ts|js|mjs|json|md)$/.test(rel) || rel.endsWith('.d.ts')) return false
  if (/\.(test|spec)\.|\/(test|__tests__|fixtures)\//.test(rel)) return false
  if (/\/locales\/(pt-BR|es)\b/.test(rel)) return false
  if (rel.endsWith('/eslint-plugin/lib/example-data.js')) return false
  if (rel === 'rules/azion-ui-example-data.md') return false
  if (rel === 'skills/azion-ui-microcopy/SKILL.md') return false
  if (rel === 'rules/azion-ui-site-pages.md') return false
  if (rel.endsWith('/phone-input/lib/country-data.ts')) return false
  return !rel.endsWith('/assets/logos/SOURCES.md')
}

const allowedHost = (host) =>
  RESERVED.test(host) ||
  EXAMPLE_DATA_ALLOWED_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))

const REGIONAL = [
  /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g,
  /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g,
  /\b\d{5}-\d{3}\b/g,
  /\+55\b/g,
  /\b(?:CPF|CNPJ)\b/g,
  /R\$\s?\d/g,
  /\b(?:Rua|Avenida)\s\p{Lu}/gu
]

const INVENTED_BRAND = /\b(?:edgeflow|contoso|globex|initech|hooli)\b/gi

export const RETIRED_PRODUCT_NAMES = [
  'Edge Application',
  'Edge Firewall',
  'Edge Connector',
  'Real-Time Manager',
  'Edge AI',
  'Application Acceleration',
  'Edge Cache',
  'Edge Functions',
  'Image Processing',
  'Edge Orchestrator',
  'Edge KV',
  'Edge Storage',
  'Edge SQL',
  'Network Layer Protection',
  'Data Streaming'
]

const CACHE_LAYER_NAME = 'Edge Cache'

const retiredForm = (name) => {
  const stem = name.replace(/s$/, '')
  if (!name.startsWith('Edge ') || name === CACHE_LAYER_NAME) return `${stem}s?`
  const rest = stem.slice(5).replace(/^\w/, (c) => `[${c}${c.toLowerCase()}]`)
  return `[Ee]dge[ -]${rest}s?`
}

const RETIRED_PRODUCT = new RegExp(
  `(?<![-\\w])(?:${RETIRED_PRODUCT_NAMES.map(retiredForm).join('|')})\\b`,
  'g'
)

export const EXAMPLE_DATA_MESSAGES = {
  'dead-link':
    'A link that goes nowhere (href="#", an empty href or javascript:) in an example or block. ' +
    'Point it at a real route (/resources, https://example.com/docs) or use a Button for an ' +
    'action, so a copied screen has no dead control (audit classes dead-or-fake-control, ' +
    'docs/reviews/audit-in-ci.md).',
  'placeholder-copy':
    'Placeholder copy (lorem ipsum, TODO, TBD, FIXME, foo, asdf) in an example or block. Write ' +
    'the real words a person would read; examples are copied into apps as they are.',
  'misspelled-name':
    'A product or language name in the wrong case (Javascript, Typescript, Github, Nodejs, ' +
    'Postgresql…). Write JavaScript, TypeScript, GitHub, Node.js, PostgreSQL.',
  'autocomplete-token':
    'An autocomplete value that is not an HTML autofill token (off, on, email, username, ' +
    'new-password, current-password, one-time-code, tel, postal-code, cc-number…). The browser ' +
    'ignores a value it does not know, so the field fills nothing.',
  'new-tab-unannounced':
    'A raw link with target="_blank" says nothing about the new tab to assistive technology. ' +
    'Use Link (it adds the common.newTab words) or add a visually hidden common.newTab span.',
  'retired-product-name':
    'Retired Azion product name in sample data. Use the official name (Functions, SQL Database, ' +
    'Cache, Applications, Firewall, Object Storage, KV Store...): the map is deprecatedNames in ' +
    'test/catalog/azion-products.json (rules/azion-ui-example-data.md).',
  'invented-brand':
    "Invented company brand in sample data. The one sample company is Acme (shadcn's " +
    'placeholder), on example.com domains; resources are named for what they are (production, ' +
    'site-assets) (rules/azion-ui-example-data.md).',
  domain:
    'Sample data uses a reserved domain: example.com, example.org or example.net and their ' +
    'subdomains (RFC 2606), e.g. m@example.com. Real hosts are allowed only as links to the real ' +
    'resource (rules/azion-ui-example-data.md).',
  'regional-format':
    'Sample data in a national format (CPF, CNPJ, CEP, +55, R$, a Brazilian street). Use the ' +
    'neutral house format: fictional US data (+1 555-01xx, a US address, USD) and no national ID ' +
    'masks (rules/azion-ui-example-data.md).'
}

export function scanRetiredNames(content) {
  return [...content.matchAll(RETIRED_PRODUCT)].map(() => 'retired-product-name')
}

export function scanExampleData(content) {
  const found = []
  for (const match of content.matchAll(DOMAIN)) {
    const host = match[0].toLowerCase()
    if (!allowedHost(host)) found.push('domain')
  }
  for (const _ of content.matchAll(INVENTED_BRAND)) found.push('invented-brand')
  found.push(...scanRetiredNames(content))
  for (const re of REGIONAL) for (const _ of content.matchAll(re)) found.push('regional-format')
  return found
}

const COPY_DIRS = /^packages\/ui\/(?:examples|blocks)\//

const DEAD_LINK = /(?<![\w:-])href=(?:"(?:#|javascript:[^"]*)?"|'(?:#|javascript:[^']*)?')/g

const PLACEHOLDER = /\b(?:lorem|ipsum|TODO|TBD|FIXME|asdf|foo|foobar)\b/g

const MISSPELLED =
  /\b(?:Javascript|Typescript|Github|Gitlab|Nodejs|Vuejs|Postgresql|Mysql|Graphql)\b/g

const RAW_NEW_TAB = /<a\b(?=[^>]*\btarget=(?:"_blank"|'_blank'))[^>]*>([\s\S]*?)<\/a>/g

const AUTOFILL_FIELDS = new Set(
  (
    'name honorific-prefix given-name additional-name family-name honorific-suffix nickname ' +
    'username new-password current-password one-time-code organization-title organization ' +
    'street-address address-line1 address-line2 address-line3 address-level4 address-level3 ' +
    'address-level2 address-level1 country country-name postal-code cc-name cc-given-name ' +
    'cc-additional-name cc-family-name cc-number cc-exp cc-exp-month cc-exp-year cc-csc cc-type ' +
    'transaction-currency transaction-amount language bday bday-day bday-month bday-year sex url ' +
    'photo tel tel-country-code tel-national tel-area-code tel-local tel-local-prefix ' +
    'tel-local-suffix tel-extension email impp'
  ).split(' ')
)

const AUTOFILL_CONTACT = new Set(['home', 'work', 'mobile', 'fax', 'pager'])

function validAutocomplete(value) {
  const tokens = value.trim().toLowerCase().split(/\s+/)
  if (tokens.length === 1 && (tokens[0] === 'on' || tokens[0] === 'off')) return true
  if (tokens.at(-1) === 'webauthn') tokens.pop()
  const field = tokens.pop()
  if (!AUTOFILL_FIELDS.has(field)) return false
  if (AUTOFILL_CONTACT.has(tokens.at(-1))) tokens.pop()
  if (tokens.at(-1) === 'shipping' || tokens.at(-1) === 'billing') tokens.pop()
  if (tokens[0]?.startsWith('section-')) tokens.shift()
  return tokens.length === 0
}

const AUTOCOMPLETE = /(?<![\w:.-])autocomplete=(?:"([^"{}]*)"|'([^'{}]*)')/g

export function scanExampleCopy(content, rel) {
  const found = []
  for (const _ of content.matchAll(MISSPELLED)) found.push('misspelled-name')
  if (rel.endsWith('.vue'))
    for (const match of content.matchAll(AUTOCOMPLETE))
      if (!validAutocomplete(match[1] ?? match[2])) found.push('autocomplete-token')
  if (!COPY_DIRS.test(rel)) return found
  for (const _ of content.matchAll(DEAD_LINK)) found.push('dead-link')
  for (const _ of content.matchAll(PLACEHOLDER)) found.push('placeholder-copy')
  if (rel.endsWith('.vue'))
    for (const match of content.matchAll(RAW_NEW_TAB))
      if (!/newTab|new tab/i.test(match[1])) found.push('new-tab-unannounced')
  return found
}
