import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { type Page, test } from '@playwright/test'

export const DOCS = process.env.VISUAL_DOCS_URL ?? 'http://localhost:4173'
export const DEMOS = (process.env.VISUAL_DEMOS_URL ?? 'http://localhost:4174').replace(/\/+$/, '')

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const AZION_UI = join(ROOT, 'packages/ui')
const DOCS_DIST = join(ROOT, 'apps/docs/dist')

/** Whether a built docs folder holds only the forward an old address serves. */
export function isRedirectPage(dir: string): boolean {
  const file = join(dir, 'index.html')
  return existsSync(file) && readFileSync(file, 'utf8').includes('http-equiv="refresh"')
}

/** Every built Foundations page, without the forwards of old addresses. */
export function foundationPages(): string[] {
  const dir = join(DOCS_DIST, 'foundations')
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !isRedirectPage(join(dir, entry.name)))
    .map((entry) => `/foundations/${entry.name}`)
    .sort()
}

export type Theme = 'light' | 'dark'
export type Mode = { theme: Theme; width: number; dir?: 'ltr' | 'rtl'; locale?: string }

export const label = (mode: Mode) =>
  [mode.theme, mode.width, mode.dir === 'rtl' ? 'rtl' : '', mode.locale ?? '']
    .filter(Boolean)
    .join('-')

const NOW = new Date('2026-11-10T12:00:00Z')

export async function prepare(page: Page, mode: Mode, { freeze = false } = {}) {
  await page.setViewportSize({ width: mode.width, height: mode.width < 600 ? 844 : 900 })
  if (freeze) await page.clock.install({ time: NOW })
  else await page.clock.setFixedTime(NOW)
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort()
  )
  await page.emulateMedia({ colorScheme: mode.theme, reducedMotion: 'reduce' })
  await page.addInitScript(
    ({ theme, dir, locale }) => {
      try {
        localStorage.setItem('azion-ui-color-mode', theme)
        for (const key of ['azion-ui-docs:', 'azion-ui-demos:']) {
          localStorage.setItem(`${key}theme`, theme)
          localStorage.setItem(`${key}dir`, dir)
          localStorage.setItem(`${key}locale`, locale)
        }
      } catch {}
    },
    { theme: mode.theme, dir: mode.dir ?? 'ltr', locale: mode.locale ?? 'en' }
  )
}

/** Waits until a preview frame has drawn its example or block; any other page passes at once. */
async function frameReady(page: Page) {
  if (new URL(page.url()).pathname.startsWith('/frame/'))
    await page.locator('[data-frame][data-ready]').waitFor({ state: 'attached' })
}

export async function advance(page: Page, ms: number) {
  await frameReady(page)
  await page.waitForLoadState('networkidle')
  await page.clock.runFor(ms)
  await page.evaluate(() => document.fonts.ready)
}

export async function settle(page: Page) {
  await frameReady(page)
  await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined)
  await page
    .locator('[data-slot="response-loading"][data-pending]')
    .first()
    .waitFor({ state: 'detached', timeout: 5000 })
    .catch(() => undefined)
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    const positions = () =>
      [document.scrollingElement, ...document.querySelectorAll('*')]
        .filter((el): el is Element => !!el && el.scrollHeight > el.clientHeight + 1)
        .map((el) => `${el.scrollTop},${el.scrollLeft},${el.scrollHeight}`)
        .join('|')
    let last = positions()
    let still = 0
    const until = performance.now() + 5000
    while (still < 20 && performance.now() < until) {
      await frame()
      const now = positions()
      still = now === last ? still + 1 : 0
      last = now
    }
    for (const root of document.querySelectorAll('[data-pinned]')) {
      for (const el of [root, ...root.querySelectorAll('*')]) {
        if (
          el.scrollHeight > el.clientHeight + 1 &&
          /auto|scroll/.test(getComputedStyle(el).overflowY)
        )
          el.scrollTop = el.scrollHeight
      }
    }
    await frame()
    await frame()
  })
}

export function query(mode: Mode) {
  const params = new URLSearchParams({ theme: mode.theme, dir: mode.dir ?? 'ltr' })
  if (mode.locale) params.set('lang', mode.locale)
  return `?${params}`
}

export type ExampleGroup = {
  component: string
  title: string
  dir: string
  examples: { name: string; file: string }[]
}

function walk(dir: string, match: (name: string) => boolean, out: string[] = []): string[] {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name)
  )) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path, match, out)
    else if (match(entry.name)) out.push(path)
  }
  return out
}

export function exampleGroups(): ExampleGroup[] {
  return walk(join(AZION_UI, 'examples'), (name) => name === 'examples.json').map((file) => {
    const data = JSON.parse(readFileSync(file, 'utf8')) as {
      component: string
      title: string
      examples: { name: string; file: string }[]
    }
    return {
      component: data.component,
      title: data.title,
      dir: relative(join(AZION_UI, 'examples'), dirname(file)),
      examples: data.examples
    }
  })
}

function slugify(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export type Block = { id: string; states: { name: string; slug: string; visual: boolean }[] }

export function blocks(): Block[] {
  return walk(join(AZION_UI, 'blocks'), (name) => name === 'block.json').map((file) => {
    const manifest = JSON.parse(readFileSync(file, 'utf8')) as {
      id?: string
      primary: { name: string }
      variants?: { name: string; visual?: boolean }[]
    }
    const dir = relative(join(AZION_UI, 'blocks'), dirname(file))
    return {
      id: manifest.id ?? dir,
      states: [{ ...manifest.primary, visual: true }, ...(manifest.variants ?? [])].map(
        (state) => ({
          name: state.name,
          slug: slugify(state.name),
          visual: state.visual === true
        })
      )
    }
  })
}

type ProbeScope = { all: boolean; examples: string[]; blocks: string[] }

function probeScope(): ProbeScope | null {
  const file = process.env.VISUAL_PROBE_SCOPE
  if (!file || !existsSync(file)) return null
  const scope = JSON.parse(readFileSync(file, 'utf8')) as ProbeScope
  return scope.all ? null : scope
}

export function probedExampleGroups(): ExampleGroup[] {
  const scope = probeScope()
  const groups = exampleGroups()
  return scope ? groups.filter((group) => scope.examples.includes(group.dir)) : groups
}

export function probedBlocks(): Block[] {
  const scope = probeScope()
  const all = blocks()
  return scope ? all.filter((block) => scope.blocks.includes(block.id)) : all
}

export const stem = (file: string) => file.replace(/\.vue$/, '')

export const shot = (path: string) => path.split('/')

const BASELINES = join(ROOT, 'apps/visual/baselines')

/** Whether a new shot has no recorded baseline yet, outside a run that records every baseline. */
export const pendingBaseline = (path: string) =>
  !existsSync(join(BASELINES, path)) &&
  !['all', 'changed'].includes(test.info().config.updateSnapshots)

/** The committed baselines of one folder that no registered shot compares any more. */
export const unusedBaselines = (folder: string, used: Set<string>) =>
  walk(join(BASELINES, folder), (name) => name.endsWith('.png'))
    .map((file) => relative(BASELINES, file).split('\\').join('/'))
    .filter((path) => !used.has(path))

/** Marks a new shot pending, not failed, until /baselines-regenerate records its baseline. */
export const skipPendingBaseline = (path: string) =>
  test.fixme(
    pendingBaseline(path),
    `baseline pending: run /baselines-regenerate on a pushed branch to record ${path}`
  )
