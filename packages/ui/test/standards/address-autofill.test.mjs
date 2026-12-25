import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { copyCatalog, copyText } from './lib/block-copy.mjs'

const BLOCKS = join(dirname(fileURLToPath(import.meta.url)), '../../blocks/account')
const PAYMENT_CARD_FORM = join(
  BLOCKS,
  '../../src/components/input/payment-card-form/payment-card-form.vue'
)

const TOKENS = {
  'Postal code': 'postal-code',
  Address: 'address-line1',
  'Address line 2': 'address-line2',
  'Cardholder name': 'cc-name'
}

const FORMS = ['account-change-plan-drawer', 'account-onboarding-form']

const blockSource = (dir) =>
  readdirSync(dir, { recursive: true })
    .filter((file) => String(file).endsWith('.vue') && !String(file).startsWith('variants'))
    .sort()
    .map((file) => readFileSync(join(dir, String(file)), 'utf8'))
    .join('\n')

const labelText = (raw, catalog) => {
  const binding = raw.match(/^\{\{([\s\S]*)\}\}$/)
  return binding ? copyText(binding[1], catalog) : raw
}

const fieldTokens = (source, catalog = new Map()) => {
  const found = {}
  for (const field of source.matchAll(/<Field\b[^.>]*>([\s\S]*?)<\/Field>/g)) {
    const raw = field[1].match(/<Field\.Label[^>]*>([^<]*)<\/Field\.Label>/)?.[1].trim()
    const label = raw && labelText(raw, catalog)
    const input = field[1].match(/<Input\b[^>]*>/)?.[0]
    if (label && input) found[label] = input.match(/autocomplete="([^"]*)"/)?.[1]
  }
  return found
}

const cardFormTokens = () => {
  const source = readFileSync(PAYMENT_CARD_FORM, 'utf8')
  const holder = source.match(
    /<FieldLabel>\{\{ t\('paymentCardForm\.holder'\) \}\}<\/FieldLabel>\s*<Input\b[^>]*>/
  )?.[0]
  return { 'Cardholder name': holder?.match(/autocomplete="([^"]*)"/)?.[1] }
}

for (const form of FORMS) {
  test(`${form} names every address and cardholder field for autofill`, () => {
    const dir = join(BLOCKS, form)
    const source = blockSource(dir)
    const found = fieldTokens(source, copyCatalog(dir))
    if (/<PaymentCardForm\b/.test(source)) Object.assign(found, cardFormTokens())
    for (const [label, token] of Object.entries(TOKENS)) {
      assert.equal(found[label], token, `${label} in ${form}`)
    }
  })
}

test('profile address rows and company name carry autofill tokens', () => {
  const source = blockSource(join(BLOCKS, '../settings/settings-form/parts'))
  for (const token of ['postal-code', 'address-line1', 'address-line2', 'organization']) {
    assert.match(source, new RegExp(`autocomplete="${token}"`))
  }
})

test('a field label is read from the block copy catalog, and a wrong or missing one is caught', () => {
  const dir = mkdtempSync(join(tmpdir(), 'address-autofill-'))
  const field = (key) =>
    `<Field><Field.Label>{{ copy.${key} }}</Field.Label><Input autocomplete="postal-code" /></Field>`
  try {
    writeFileSync(join(dir, 'block.json'), '{}')
    writeFileSync(
      join(dir, 'form-copy.ts'),
      "export const FORM_COPY = { postalCode: 'Postal code', zip: 'ZIP' }\n"
    )
    const catalog = copyCatalog(dir)
    assert.equal(fieldTokens(field('postalCode'), catalog)['Postal code'], 'postal-code')
    assert.equal(fieldTokens(field('zip'), catalog)['Postal code'], undefined)
    assert.equal(fieldTokens(field('missing'), catalog)['Postal code'], undefined)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
