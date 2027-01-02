import blockLoaders from 'virtual:docs-block-loaders'
import componentLoaders from 'virtual:docs-component-loaders'
import exampleLoaders from 'virtual:docs-example-loaders'
import { type Component, shallowReactive } from 'vue'
import type { RouteLocationNormalized } from 'vue-router'

import { AREA_PAGES, pageSource } from './areas'
import { findPattern } from './patterns'
import type { ComponentDoc, Highlighted } from './types'

const markdownLoaders = () => import('virtual:docs-markdown-loaders')

const cache = shallowReactive(new Map<string, unknown>())

export function cached<T>(key: string): T | undefined {
  return cache.get(key) as T | undefined
}

async function remember<T>(key: string, loader: (() => Promise<T>) | undefined): Promise<void> {
  if (!loader || cache.has(key)) return
  cache.set(key, await loader())
}

export const keys = {
  component: (name: string) => `component:${name}`,
  example: (dir: string, file: string) => `example:${dir}/${file}`,
  exampleSource: (dir: string, file: string) => `example-source:${dir}/${file}`,
  block: (dir: string, file: string) => `block:${dir}/${file}`,
  blockSources: (dir: string) => `block-sources:${dir}`,
  blockDoc: (dir: string) => `block-doc:${dir}`,
  markdown: (path: string) => `markdown:${path}`
}

async function findBlockLazy(id: string) {
  const { default: index } = await import('virtual:docs-index')
  return index.blocks.find((block) => block.id === id)
}

async function preloadComponent(name: string) {
  const loader = (componentLoaders as Record<string, () => Promise<{ default: ComponentDoc }>>)[
    name
  ]
  if (!loader) return
  await remember(keys.component(name), async () => (await loader()).default)
  const doc = cached<ComponentDoc>(keys.component(name))
  if (!doc?.exampleDir) return
  const dir = doc.exampleDir
  const files = await exampleLoaders[dir]?.()
  if (!files) return
  await Promise.all([
    ...doc.examples.flatMap((example) => [
      remember(keys.example(dir, example.file), files.components[example.file]),
      remember(keys.exampleSource(dir, example.file), files.sources[example.file]),
      ...(example.json
        ? [remember(keys.exampleSource(dir, example.json), files.sources[example.json])]
        : [])
    ])
  ])
}

export async function loadExample(dir: string, file: string): Promise<Component | undefined> {
  const files = await exampleLoaders[dir]?.()
  return files?.components[file]?.()
}

export async function preloadExample(dir: string, example: string) {
  const file = `${example}.vue`
  const files = await exampleLoaders[dir]?.()
  await remember(keys.example(dir, file), files?.components[file])
}

async function preloadBlock(id: string) {
  const block = await findBlockLazy(id)
  if (!block) return
  const files = await blockLoaders[block.dir]?.()
  await remember(keys.blockDoc(block.dir), files?.doc)
}

async function preloadBlockFrame(id: string, slug: string) {
  const block = await findBlockLazy(id)
  const state = block?.states.find((entry) => entry.slug === slug)
  if (!block || !state) return
  const files = await blockLoaders[block.dir]?.()
  if (!files) return
  await Promise.all(
    [...new Set([state.file, block.shell ?? state.file])].map((file) =>
      remember(keys.block(block.dir, file), files.components[file])
    )
  )
}

export async function loadBlockSources(dir: string): Promise<Record<string, Highlighted>> {
  const files = await blockLoaders[dir]?.()
  await remember(keys.blockSources(dir), files?.sources)
  return cached<Record<string, Highlighted>>(keys.blockSources(dir)) ?? {}
}

async function preloadMarkdown(path: string) {
  const { default: loaders } = await markdownLoaders()
  await remember(keys.markdown(path), loaders[path])
}

export async function preloadRoute(route: RouteLocationNormalized) {
  const param = (name: string) => {
    const value = route.params[name]
    return (Array.isArray(value) ? value.join('/') : (value ?? '')).replace(/\/+$/, '')
  }
  if (route.name === 'component') await preloadComponent(param('name'))
  else if (route.name === 'block') await preloadBlock(param('id'))
  else if (route.name === 'block-frame') await preloadBlockFrame(param('id'), param('state'))
  else if (route.name === 'example-frame') {
    const segments = param('path').split('/').filter(Boolean)
    if (segments.length > 1)
      await preloadExample(segments.slice(0, -1).join('/'), segments.at(-1) as string)
  } else if (route.name === 'ai') {
    const { AI_DOC } = await import('./ai-doc')
    await preloadMarkdown(AI_DOC)
  } else if (route.name === 'foundation') {
    const { FOUNDATIONS } = await import('./foundations')
    const page = FOUNDATIONS.find((item) => item.slug === param('slug'))
    if (page?.markdown) await preloadMarkdown(page.markdown)
  } else if (typeof route.meta.areaPage === 'string') {
    const page = AREA_PAGES.find((item) => item.path === route.meta.areaPage)
    if (page) await preloadMarkdown(page.markdown)
  } else if (route.name === 'pattern') {
    const { page, reference } = findPattern(param('slug'), param('reference'))
    if (page) await preloadMarkdown((reference ?? page).markdown)
  }
  const source = pageSource(route.name)
  if (source) await preloadMarkdown(source)
}
