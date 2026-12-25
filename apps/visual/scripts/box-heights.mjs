#!/usr/bin/env node

import { chromium, devices } from '@playwright/test'
import { parseArgs } from 'node:util'

import { findOffScaleHeights } from '../tests/box-heights.ts'
import { blocks, exampleGroups, stem } from '../tests/lib.ts'

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:4173' },
    filter: { type: 'string', default: '' },
    workers: { type: 'string', default: '10' }
  }
})

const { defaultBrowserType: _engine, ...phone } = devices['iPhone 14 Pro']
const PROFILES = { phone, desktop: { viewport: { width: 1280, height: 900 } } }

const routes = [
  '/',
  '/components',
  '/blocks',
  '/foundations/color',
  '/components/button',
  '/blocks/view/view-table',
  ...exampleGroups().flatMap((group) =>
    group.examples.map((example) => `/frame/example/${group.dir}/${stem(example.file)}`)
  ),
  ...blocks().flatMap((block) =>
    block.states.map((state) => `/frame/block/${block.id}/${state.slug}`)
  )
].filter((route) => new RegExp(values.filter).test(route))

const jobs = Object.keys(PROFILES).flatMap((profile) => routes.map((route) => ({ profile, route })))
const browser = await chromium.launch()
const found = new Map()
let next = 0

async function worker() {
  while (next < jobs.length) {
    const { profile, route } = jobs[next++]
    const context = await browser.newContext({ ...PROFILES[profile], reducedMotion: 'reduce' })
    const page = await context.newPage()
    try {
      await page.goto(`${values.base}${route}`, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      for (const { type, box, height } of await page.evaluate(findOffScaleHeights)) {
        const key = `${type} ${box} ${height}px ${profile}`
        const entry = found.get(key) ?? { count: 0, route }
        entry.count += 1
        found.set(key, entry)
      }
    } catch (error) {
      console.error(`${route}: ${error.message.split('\n')[0]}`)
    }
    await context.close()
  }
}

await Promise.all(Array.from({ length: Number(values.workers) }, worker))
await browser.close()

for (const [key, { count, route }] of [...found].sort((a, b) => b[1].count - a[1].count))
  console.log(`${key} ×${count} ${route}`)
console.log(`${jobs.length} pages, ${found.size} boxes off the height scale`)
process.exitCode = found.size ? 1 : 0
