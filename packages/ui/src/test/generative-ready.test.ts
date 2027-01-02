import { render } from '@testing-library/vue'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { type Component, defineComponent, h, markRaw, nextTick, type VNodeChild } from 'vue'

import { contentScenes } from '../assets/content-scenes'
import {
  type GenerativeCatalog,
  type GenerativeCatalogEntry,
  type GenerativeNode,
  loadGenerativeCatalog,
  validateGenerativeTree
} from '../utils/generative'
import { expectNoA11yViolations } from './axe'
import { keepConsoleLog } from './console-noise'

type Schema = Record<string, unknown>
type Mode = 'required' | 'streaming-first' | 'streaming-start' | 'hostile'
type Loader = () => Promise<{ default: Component }>

const componentFiles = import.meta.glob<{ default: Component }>([
  '../components/**/*.vue',
  '!../components/**/parts/**',
  '!../components/**/examples/**'
])

const sceneLoaders = new Map<string, Loader>(Object.entries(contentScenes))

const HOSTILE = [
  '<img src=x onerror=alert(1)>',
  'javascript:alert(1)',
  '<script>alert(1)</script>',
  '"><svg onload=alert(1)>'
]
const ICON = 'az az-check'
const LONG_WORD = 'Supercalifragilisticexpialidocious'.repeat(12)
const SENTENCE = 'Requests served from the edge in the last hour across every region'
const DATE_KEY = /(time|date|timestamp|At|start|end)$/

const isSchema = (value: unknown): value is Schema =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const pathOf = (name: string): string | undefined =>
  Object.keys(componentFiles).find((file) => file.endsWith(`/${name}/${name}.vue`)) ??
  Object.keys(componentFiles).find(
    (file) =>
      file.replace('../components/', '').split('/').length === 3 && file.endsWith(`/${name}.vue`)
  )

const isPart = (file: string): boolean => {
  const steps = file.replace('../components/', '').split('/')
  return steps.length === 4 || steps.at(-1) !== `${steps.at(-2)}.vue`
}

let counter = 0
const nextKey = (): string => `k${++counter}`

function typeOf(schema: Schema): string | undefined {
  const type = schema.type
  if (Array.isArray(type)) return type.find((entry) => entry !== 'null')
  return typeof type === 'string' ? type : undefined
}

function capped(text: string, schema: Schema): string {
  const max = typeof schema.maxLength === 'number' ? schema.maxLength : text.length
  return text.slice(0, max)
}

function stringFor(schema: Schema, mode: Mode, key: string, index: number): string | undefined {
  if (mode === 'streaming-start') return ''
  if (typeof schema.pattern === 'string') {
    // A pattern is a media URL or an az icon name: hostile text reaches a URL only encoded, and
    // an icon only as a real name, since the guard drops anything else before it is drawn.
    const tail = mode === 'hostile' ? encodeURIComponent(HOSTILE[index % HOSTILE.length]!) : key
    const pattern = new RegExp(schema.pattern)
    const url = capped(`https://cdn.example.com/${tail || 'file'}`, schema)
    return pattern.test(url) ? url : ICON
  }
  if (mode === 'hostile') {
    const hostile = [...HOSTILE, LONG_WORD]
    return capped(hostile[index % hostile.length]!, schema)
  }
  if (DATE_KEY.test(key)) return '2026-12-01T10:00:00Z'
  if (mode === 'streaming-first') return capped(SENTENCE, schema).slice(0, 26)
  return capped(`Sample ${key || 'value'}`, schema)
}

function numberFor(schema: Schema, index: number): number {
  const min = typeof schema.minimum === 'number' ? schema.minimum : 0
  const max = typeof schema.maximum === 'number' ? schema.maximum : min + 100
  return Math.min(max, min + 3 + index)
}

let hostileIndex = 0

function valueOf(schema: Schema, mode: Mode, key = '', index = 0): unknown {
  if (Array.isArray(schema.anyOf)) {
    const branch = schema.anyOf.find((entry) => isSchema(entry) && typeOf(entry))
    return isSchema(branch) ? valueOf(branch, mode, key, index) : null
  }
  if ('const' in schema) return schema.const
  if (Array.isArray(schema.enum)) {
    if (mode !== 'streaming-start') return schema.enum[0]
    return typeof schema.enum[0] === 'string' ? '' : undefined
  }
  switch (typeOf(schema)) {
    case 'string':
      return stringFor(schema, mode, key, mode === 'hostile' ? hostileIndex++ : index)
    case 'number':
    case 'integer':
      return mode === 'streaming-start' ? undefined : numberFor(schema, index)
    case 'boolean':
      return mode === 'streaming-start' ? undefined : false
    case 'array': {
      if (mode === 'required' || mode === 'streaming-start') return []
      const items = isSchema(schema.items) ? schema.items : {}
      const max = typeof schema.maxItems === 'number' ? schema.maxItems : 3
      const count = mode === 'streaming-first' ? 1 : Math.min(3, max)
      return Array.from({ length: count }, (_, at) => valueOf(items, mode, key, at))
    }
    case 'object':
      return objectOf(schema, mode, index)
    default:
      return null
  }
}

function objectOf(schema: Schema, mode: Mode, index = 0): Record<string, unknown> {
  const properties = isSchema(schema.properties) ? schema.properties : {}
  const required = Array.isArray(schema.required) ? schema.required : []
  const result: Record<string, unknown> = {}
  const keys = Object.keys(properties).filter(
    (key) => mode !== 'required' || required.includes(key)
  )
  for (const key of keys) {
    const property = properties[key]
    if (!isSchema(property)) continue
    const value = valueOf(property, mode, key, index)
    if (value !== undefined) result[key] = value
  }
  return result
}

function textFor(mode: Mode): string {
  if (mode === 'hostile') return HOSTILE[hostileIndex++ % HOSTILE.length]!
  if (mode === 'streaming-first') return 'Cache hit ra'
  return 'Sample text'
}

function takesText(entry: GenerativeCatalogEntry): boolean {
  const kind = entry.children
  return kind === 'text' || (typeof kind === 'object' && kind.components.includes('text'))
}

function nodeOf(
  catalog: GenerativeCatalog,
  name: string,
  mode: Mode,
  depth: number
): GenerativeNode {
  const entry = catalog.components[name]!
  const node: GenerativeNode = { component: name, key: nextKey() }
  const props = objectOf(entry.props, mode)
  if (Object.keys(props).length) node.props = props
  const children: (GenerativeNode | string)[] = []
  if (takesText(entry)) children.push(textFor(mode))
  if (mode !== 'required' && depth < 4 && typeof entry.children === 'object') {
    for (const child of entry.children.components.filter((c) => c !== 'text').slice(0, 3)) {
      children.push(nodeOf(catalog, child, mode, depth + 1))
    }
  }
  if (children.length) node.children = children
  return node
}

function parentsOf(catalog: GenerativeCatalog, name: string, roots: Set<string>): string[] {
  const queue: string[][] = [...roots].map((root) => [root])
  const seen = new Set(roots)
  while (queue.length) {
    const chain = queue.shift()!
    const last = catalog.components[chain.at(-1)!]!
    if (typeof last.children !== 'object') continue
    for (const child of last.children.components) {
      if (child === name) return chain
      if (seen.has(child) || !catalog.components[child]) continue
      seen.add(child)
      queue.push([...chain, child])
    }
  }
  return []
}

function treeFor(
  catalog: GenerativeCatalog,
  name: string,
  mode: Mode,
  roots: Set<string>
): GenerativeNode[] {
  let node = nodeOf(catalog, name, mode, roots.has(name) ? 1 : 2)
  if (roots.has(name)) return [node]
  for (const parent of parentsOf(catalog, name, roots).reverse()) {
    const wrapper = nodeOf(catalog, parent, 'required', 1)
    wrapper.children = [...(wrapper.children ?? []), node]
    node = wrapper
  }
  return [node]
}

function namesIn(nodes: (GenerativeNode | string)[], into = new Set<string>()): Set<string> {
  for (const node of nodes) {
    if (typeof node === 'string') continue
    into.add(node.component)
    if (node.children) namesIn(node.children, into)
  }
  return into
}

function loaderFor(catalog: GenerativeCatalog, name: string): Loader | undefined {
  const scene = sceneLoaders.get(name)
  if (scene) return scene
  const file = pathOf(catalog.components[name]!.name)
  return file ? componentFiles[file] : undefined
}

async function loadAll(
  catalog: GenerativeCatalog,
  tree: GenerativeNode[]
): Promise<Map<string, Component>> {
  const loaded = new Map<string, Component>()
  for (const name of namesIn(tree)) {
    const loader = loaderFor(catalog, name)
    if (!loader) throw new Error(`no loader for ${name}`)
    loaded.set(name, markRaw((await loader()).default))
  }
  return loaded
}

function draw(node: GenerativeNode | string, loaded: Map<string, Component>): VNodeChild {
  if (typeof node === 'string') return node
  const children = node.children
  return h(
    loaded.get(node.component)!,
    { ...node.props, key: node.key },
    children?.length ? { default: () => children.map((child) => draw(child, loaded)) } : undefined
  )
}

function frame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()))
}

const MARKUP =
  'img[src="x"], script, svg[onload], [onerror], [onload], [onclick], a[href^="javascript:" i], iframe'

async function mount(
  catalog: GenerativeCatalog,
  tree: GenerativeNode[],
  loaded?: Map<string, Component>
) {
  const components = loaded ?? (await loadAll(catalog, tree))
  const errors: string[] = []
  const warnings: string[] = []
  const consoleError = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    const text = args.map(String).join(' ')
    if (keepConsoleLog(text)) errors.push(text)
  })
  const View = defineComponent({
    name: 'GenerativeReadyView',
    setup: () => () =>
      h(
        'div',
        tree.map((node) => draw(node, components))
      )
  })
  const result = render(View, {
    global: {
      config: {
        errorHandler: (error) => {
          errors.push(error instanceof Error ? error.message : String(error))
        },
        warnHandler: (message) => {
          warnings.push(message)
        }
      }
    }
  })
  await nextTick()
  await frame()
  await frame()
  consoleError.mockRestore()
  return { ...result, errors, warnings }
}

const catalog = await loadGenerativeCatalog()
const names = Object.keys(catalog.components).sort()
const roots = new Set(
  names.filter((name) => {
    const file = pathOf(catalog.components[name]!.name)
    return file !== undefined && !isPart(file)
  })
)
const alert = vi.fn()

const Unsafe = defineComponent({
  name: 'UnsafeProbe',
  props: { label: { type: String, default: '' } },
  setup: (props) => () => h('p', { innerHTML: props.label })
})

beforeAll(() => {
  vi.stubGlobal('alert', alert)
})

afterEach(() => {
  alert.mockClear()
})

describe('generative ready · the catalog', () => {
  it('lists components', () => {
    expect(names.length).toBeGreaterThan(20)
  })

  it.each(names.map((name) => [name]))('%s has a loader', (name) => {
    expect(loaderFor(catalog, name), `${name}: no scene loader and no component file`).toBeDefined()
  })
})

describe('generative ready · the harness', () => {
  it('finds markup a component builds from a string', async () => {
    const tree: GenerativeNode[] = [{ component: 'Unsafe', props: { label: HOSTILE[0] } }]
    const { container } = await mount(catalog, tree, new Map([['Unsafe', markRaw(Unsafe)]]))
    expect(container.querySelectorAll(MARKUP).length).toBeGreaterThan(0)
    await vi.waitFor(() => expect(alert).toHaveBeenCalled(), { timeout: 10_000 })
  })

  it('collects Vue warnings for a prop of the wrong type', async () => {
    const tree: GenerativeNode[] = [{ component: 'Unsafe', props: { label: 42 } }]
    const { warnings } = await mount(catalog, tree, new Map([['Unsafe', markRaw(Unsafe)]]))
    expect(warnings.join(' ')).toMatch(/Invalid prop/)
  })
})

describe.each(names.map((name) => [name]))('generative ready · %s', (name) => {
  it('renders with only its required props, and passes axe', { timeout: 30_000 }, async () => {
    const tree = treeFor(catalog, name, 'required', roots)
    expect(validateGenerativeTree(tree, catalog)).toEqual([])
    const { container, errors, warnings } = await mount(catalog, tree)
    if (roots.has(name)) {
      expect(
        container.querySelector(`[data-testid="${catalog.components[name]!.name}"]`),
        'renders its root'
      ).not.toBeNull()
    }
    expect(errors, 'console errors').toEqual([])
    expect(warnings, 'Vue warnings').toEqual([])
    await expectNoA11yViolations(container)
  })

  it.each([['streaming-first'], ['streaming-start']] as const)(
    'renders a partial value while streaming (%s)',
    { timeout: 30_000 },
    async (mode) => {
      const tree = treeFor(catalog, name, mode, roots)
      expect(validateGenerativeTree(tree, catalog, { partial: true })).toEqual([])
      const { errors, warnings } = await mount(catalog, tree)
      expect(errors, 'console errors').toEqual([])
      expect(warnings, 'Vue warnings').toEqual([])
    }
  )

  it('draws model-hostile strings as text', { timeout: 30_000 }, async () => {
    const tree = treeFor(catalog, name, 'hostile', roots)
    expect(validateGenerativeTree(tree, catalog)).toEqual([])
    const { container, errors, warnings } = await mount(catalog, tree)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(errors, 'console errors').toEqual([])
    expect(warnings, 'Vue warnings').toEqual([])
    expect(
      Array.from(container.querySelectorAll(MARKUP), (el) => el.outerHTML.slice(0, 120)),
      'elements built from markup in a string'
    ).toEqual([])
    expect(alert).not.toHaveBeenCalled()
  })
})
