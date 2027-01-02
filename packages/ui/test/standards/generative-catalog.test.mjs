import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  CHAT_COMPONENTS,
  channelsOf,
  ICON_NAME,
  isIconField,
  MEDIA_URL
} from '../../scripts/lib/content-channels.mjs'
import {
  buildGenerativeCatalog,
  GENERATIVE_FILE,
  specModels,
  specProps,
  specUnion
} from '../../scripts/lib/generative-catalog.mjs'
import { GENERATIVE_EXAMPLE } from '../../src/catalog/queries/generative.js'
import { validateGenerativeTree } from '../../src/utils/lib/generative-validate.js'

const PKG = join(dirname(fileURLToPath(import.meta.url)), '../..')
const generative = JSON.parse(readFileSync(join(PKG, GENERATIVE_FILE), 'utf8'))
const catalog = JSON.parse(readFileSync(join(PKG, 'catalog.json'), 'utf8'))

const sameSet = (a, b) =>
  a.length === b.length && a.every((value) => b.includes(value)) && b.every((v) => a.includes(v))

function walkSchemas(schema, path, visit) {
  visit(schema, path)
  for (const option of schema.anyOf ?? []) walkSchemas(option, path, visit)
  if (schema.items) walkSchemas(schema.items, `${path}[]`, visit)
  for (const [key, value] of Object.entries(schema.properties ?? {})) {
    walkSchemas(value, `${path}.${key}`, visit)
  }
}

test('the chat channel builds with no problem, and the committed file is current', () => {
  const { catalog: built, problems } = buildGenerativeCatalog()
  assert.deepEqual(problems, [])
  assert.deepEqual(
    generative,
    JSON.parse(JSON.stringify(built)),
    'Run: pnpm --filter @aziontech/ui build:catalog'
  )
})

for (const [name, entry] of Object.entries(generative.components)) {
  test(`${name}: its schema names only spec props, keeps the required ones and the spec unions`, () => {
    const registry = CHAT_COMPONENTS[name]
    assert.ok(registry, `${name} is not in CHAT_COMPONENTS`)
    const documented = specProps(registry)
    assert.ok(documented, `no spec props for ${name}`)
    const props = [
      ...documented,
      ...specModels(registry).filter((model) => registry.models?.includes(model.name))
    ]
    const schema = entry.props
    assert.equal(schema.type, 'object')
    assert.equal(schema.additionalProperties, false)
    for (const [prop, propSchema] of Object.entries(schema.properties)) {
      const spec = props.find((candidate) => candidate.name === prop)
      assert.ok(spec, `${name}.${prop} is not a prop in the spec`)
      assert.doesNotMatch(spec.type, /=>/, `${name}.${prop} is a function prop`)
      const union = specUnion(spec.type)
      if (union) {
        const values = propSchema.enum ?? propSchema.anyOf?.flatMap((option) => option.enum ?? [])
        assert.ok(values, `${name}.${prop} has no enum for the spec union ${spec.type}`)
        assert.ok(
          sameSet(values, union),
          `${name}.${prop}: ${JSON.stringify(values)} ≠ ${spec.type}`
        )
      }
    }
    for (const spec of props.filter((candidate) => candidate.required)) {
      assert.ok(
        schema.required?.includes(spec.name),
        `${name}.${spec.name} is required by the spec but not by the schema`
      )
    }
    for (const required of schema.required ?? []) {
      assert.ok(
        props.find((candidate) => candidate.name === required)?.required ||
          registry.require?.includes(required),
        `${name}.${required} is required by the schema but neither by the spec nor by require`
      )
    }
  })

  test(`${name}: every string and list is capped, and its children are catalog components`, () => {
    walkSchemas(entry.props, name, (schema, path) => {
      const types = [].concat(schema.type ?? [])
      if (types.includes('string') && !schema.enum) {
        assert.equal(typeof schema.maxLength, 'number', `${path} has no maxLength`)
      }
      if (types.includes('array')) {
        assert.equal(typeof schema.maxItems, 'number', `${path} has no maxItems`)
      }
    })
    if (typeof entry.children === 'object') {
      for (const child of entry.children.components) {
        assert.ok(child === 'text' || generative.components[child], `${name} lists ${child}`)
      }
    } else {
      assert.ok(['none', 'text'].includes(entry.children))
    }
    assert.ok(entry.description.length > 20 && entry.description.length < 200)
    assert.ok(catalog.imports[entry.name], `${entry.name} is not an export`)
  })
}

test('Button is actionable, and every other actionable entry gives its reason', () => {
  const actionable = Object.entries(generative.components)
    .filter(([, entry]) => entry.actionable)
    .map(([name]) => name)
  assert.deepEqual(actionable.sort(), ['Button', 'IntegrationCard', 'Link'])
  for (const name of actionable.filter((entry) => entry !== 'Button')) {
    assert.ok(CHAT_COMPONENTS[name].actionableReason, `${name} has no actionableReason`)
  }
})

test('a list capped above the 50-item default carries its reason into the catalog', () => {
  assert.deepEqual(generative.components.LogViewer.capReasons, CHAT_COMPONENTS.LogViewer.capReasons)
  assert.equal(generative.components.LogViewer.props.properties.lines.maxItems, 500)
  assert.equal(generative.components.ContributionGraph.props.properties.items.maxItems, 371)
})

test('a part documented in a table below its line, or in a cell paragraph, has its props', () => {
  assert.ok(specProps(CHAT_COMPONENTS.MessageThreadItem).some((prop) => prop.name === 'author'))
  assert.ok(specProps(CHAT_COMPONENTS.BentoGridCell).some((prop) => prop.name === 'span'))
  assert.ok(specProps(CHAT_COMPONENTS.ItemTitle))
  assert.deepEqual(
    specModels(CHAT_COMPONENTS.Stepper).map((model) => model.name),
    ['modelValue']
  )
})

test('require adds a prop to the required list that the spec leaves optional', () => {
  assert.deepEqual(CHAT_COMPONENTS.Button.require, ['label'])
  assert.equal(
    specProps(CHAT_COMPONENTS.Button).find((prop) => prop.name === 'label')?.required,
    false
  )
  assert.ok(generative.components.Button.props.required.includes('label'))
  const { catalog: built, problems } = buildGenerativeCatalog({
    Button: { ...CHAT_COMPONENTS.Button, require: ['label', 'href'] }
  })
  assert.ok(built.components.Button.props.required.includes('label'))
  assert.ok(!built.components.Button.props.required.includes('href'))
  assert.deepEqual(problems, ['Button: require names "href", which is not in the chat props'])
})

test('a root in the chat channel lists chat among its catalog channels', () => {
  for (const [name, entry] of Object.entries(CHAT_COMPONENTS)) {
    if (entry.part) continue
    const target = catalog.imports[generative.components[name].name].target
    assert.ok(channelsOf(target)?.includes('chat'), `${name} (${target})`)
  }
})

test('a spec union that changes fails the enum check', () => {
  assert.deepEqual(specUnion("'small' \\| 'medium'"), ['small', 'medium'])
  assert.deepEqual(specUnion("`Severity` (`'neutral' | 'info'`)"), ['neutral', 'info'])
  assert.equal(specUnion('string'), null)
})

test('the MCP example tree is valid against the catalog', () => {
  assert.deepEqual(validateGenerativeTree(GENERATIVE_EXAMPLE, generative), [])
})

test('every media URL in the catalog is an https URL or a path on the app', () => {
  const pattern = new RegExp(MEDIA_URL.pattern)
  let fields = 0
  for (const [name, entry] of Object.entries(generative.components)) {
    walkSchemas(entry.props, name, (schema, path) => {
      const field = path
        .split(/[.[\]]/)
        .filter(Boolean)
        .at(-1)
      if (!['src', 'poster'].includes(field)) return
      fields++
      assert.equal(schema.pattern, MEDIA_URL.pattern, path)
    })
  }
  assert.ok(fields >= 5)
  assert.ok(pattern.test('https://cdn.example.com/a.mp4'))
  assert.ok(pattern.test('/media/a.mp4'))
  for (const bad of [
    'http://a.example.com/x',
    '//a.example.com/x',
    '/\t/a.example.com/x',
    '/\\a.example.com/x',
    'data:x',
    'javascript:x'
  ]) {
    assert.ok(!pattern.test(bad), bad)
  }
})

test('every icon in the catalog is an az icon name, since it is bound as a class', () => {
  const pattern = new RegExp(ICON_NAME.pattern)
  let fields = 0
  for (const [name, entry] of Object.entries(generative.components)) {
    walkSchemas(entry.props, name, (schema, path) => {
      const field = path
        .split(/[.[\]]/)
        .filter(Boolean)
        .at(-1)
      if (!isIconField(field) || schema.type !== 'string') return
      fields++
      assert.equal(schema.pattern, ICON_NAME.pattern, path)
    })
  }
  assert.ok(fields >= 6)
  for (const good of ['', 'az az-check', 'az az-triangle-alert'])
    assert.ok(pattern.test(good), good)
  for (const bad of ['fixed inset-0 z-50', 'az az-check fixed', 'az  az-x', 'pi pi-check']) {
    assert.ok(!pattern.test(bad), bad)
  }
})
