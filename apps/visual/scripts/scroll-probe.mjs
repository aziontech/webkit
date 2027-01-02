#!/usr/bin/env node

import { writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { chromium, devices } from '@playwright/test'

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:4173' },
    pages: { type: 'string', default: '/components/data-table' },
    budget: { type: 'string', default: '100' },
    cpu: { type: 'string', default: '4' },
    step: { type: 'string', default: '480' },
    pause: { type: 'string', default: '200' },
    runs: { type: 'string', default: '1' },
    desktop: { type: 'boolean', default: false },
    json: { type: 'string', default: '' },
    fail: { type: 'boolean', default: false }
  }
})

const budget = Number(values.budget)
const step = Number(values.step)
const pause = Number(values.pause)

function observeFrames() {
  window.__scrollProbe = []
  window.__scrollMounts = []
  new MutationObserver((records) => {
    const at = performance.now()
    for (const record of records) {
      if (!record.addedNodes.length) continue
      const host = record.target instanceof Element ? record.target : record.target.parentElement
      const section = host?.closest('section[id]')
      if (section) window.__scrollMounts.push({ at, id: section.id })
    }
  }).observe(document, { childList: true, subtree: true })
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__scrollProbe.push({
        start: Math.round(entry.startTime),
        duration: Math.round(entry.duration),
        blocking: Math.round(entry.blockingDuration ?? 0),
        scrollY: Math.round(window.scrollY),
        scripts: (entry.scripts ?? [])
          .slice()
          .sort((a, b) => b.duration - a.duration)
          .slice(0, 3)
          .map((script) => ({
            duration: Math.round(script.duration),
            invoker: script.invoker,
            source: script.sourceURL ? new URL(script.sourceURL).pathname : '',
            fn: script.sourceFunctionName
          }))
      })
    }
  }).observe({ type: 'long-animation-frame', buffered: false })
}

async function settle(page) {
  await page.evaluate(
    () =>
      new Promise((done) => {
        const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 50))
        idle(() => requestAnimationFrame(() => done()), { timeout: 2000 })
      })
  )
}

async function probe(browser, path) {
  const context = await browser.newContext(
    values.desktop
      ? { viewport: { width: 1280, height: 800 } }
      : { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } }
  )
  await context.addInitScript(observeFrames)
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(values.cpu) })
  await page.goto(new URL(path, values.base).href, { waitUntil: 'load' })
  await settle(page)
  await page.evaluate(() => {
    window.__scrollProbe = []
    window.__scrollMounts = []
  })
  for (;;) {
    const moved = await page.evaluate((dy) => {
      const before = window.scrollY
      window.scrollBy(0, dy)
      return window.scrollY !== before
    }, step)
    await page.waitForTimeout(pause)
    await settle(page)
    if (!moved) break
  }
  await page.waitForTimeout(500)
  await settle(page)
  const frames = await page.evaluate(() =>
    window.__scrollProbe.map((frame) => ({
      ...frame,
      sections: [
        ...new Set(
          window.__scrollMounts
            .filter((mount) => mount.at >= frame.start && mount.at <= frame.start + frame.duration)
            .map((mount) => mount.id)
        )
      ]
    }))
  )
  await context.close()
  const slow = frames.filter((frame) => frame.duration > budget)
  return {
    path,
    frames: frames.length,
    slow: slow.length,
    worst: Math.max(0, ...frames.map((frame) => frame.duration)),
    over: slow.sort((a, b) => b.duration - a.duration).slice(0, 10)
  }
}

const browser = await chromium.launch()
const results = []
for (const path of values.pages.split(',').filter(Boolean)) {
  for (let run = 0; run < Number(values.runs); run++) results.push(await probe(browser, path))
}
await browser.close()

for (const result of results) {
  console.log(
    `${result.slow ? '✗' : '✓'} ${result.path}: ${result.slow} frame(s) over ${budget} ms of ${result.frames} long frames, worst ${result.worst} ms`
  )
  for (const frame of result.over) {
    const top = frame.scripts[0]
    console.log(
      `    ${frame.duration} ms at scrollY ${frame.scrollY}${frame.sections.length ? ` [${frame.sections.join(', ')}]` : ''}${top ? ` · ${top.invoker} ${top.source} ${top.duration} ms` : ''}`
    )
  }
}
if (values.json) writeFileSync(values.json, JSON.stringify({ budget, results }, null, 2))
process.exit(values.fail && results.some((result) => result.slow) ? 1 : 0)
