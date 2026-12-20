import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright'

import { readBlocks } from '../plugins/paths.ts'
import { BLOCK_STATE_PICTURE } from '../src/lib/block-thumbnails.ts'
import { samePixels, thumbnailArgs } from './lib/block-thumbnails.mjs'
import { PICTURE_TOLERANCE, pictureDrift, statePictures } from './lib/state-pictures.mjs'
import { serve } from './serve.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const PUBLIC = resolve(HERE, '../public')
const DIST = resolve(HERE, '../dist')
const FOLDER = 'thumbnails/states'
const VIEWPORT = { width: 1280, height: 800 }
const NOW = new Date('2026-11-10T12:00:00Z')
const PAGES = 4

const blocks = readBlocks()
const all = statePictures(blocks)
const argv = process.argv.slice(2)
let options
try {
  options = thumbnailArgs(
    argv.filter((arg) => arg !== '--check'),
    blocks.map((block) => block.id)
  )
} catch (error) {
  console.error(`✖ ${error.message}`)
  console.error('usage: generate-state-pictures.mjs [--only <id>[,<id>…]] [--force] [--check]')
  process.exit(2)
}

function existingPictures() {
  const root = join(PUBLIC, FOLDER)
  if (!existsSync(root)) return []
  return readdirSync(root, { recursive: true })
    .map((file) => `${FOLDER}/${String(file).split('\\').join('/')}`)
    .filter((file) => file.endsWith('.webp'))
}

if (argv.includes('--check')) {
  const { missing, orphans } = pictureDrift(all, existingPictures())
  for (const file of missing) console.error(`✖ missing: ${file}`)
  for (const file of orphans) console.error(`✖ no such state: ${file}`)
  if (missing.length || orphans.length) process.exit(1)
  console.log(`✓ ${all.length} state pictures`)
  process.exit(0)
}

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('✖ no built docs site: run pnpm build:docs first')
  process.exit(1)
}

const server = await serve(0)
const origin = `http://localhost:${server.address().port}`
const browser = await chromium.launch()
const encoder = await browser.newPage()

const decode = (source) =>
  encoder.evaluate(async (source) => {
    const image = new Image()
    image.src = source
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    context.drawImage(image, 0, 0)
    return Array.from(context.getImageData(0, 0, canvas.width, canvas.height).data)
  }, source)

const encode = async (png) => {
  const webp = await encoder.evaluate(
    async ({ source, to }) => {
      const image = new Image()
      image.src = source
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = to.width
      canvas.height = to.height
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      context.drawImage(image, 0, 0, to.width, to.height)
      return canvas.toDataURL('image/webp', to.quality)
    },
    { source: `data:image/png;base64,${png.toString('base64')}`, to: BLOCK_STATE_PICTURE }
  )
  return Buffer.from(webp.split(',')[1], 'base64')
}

async function keepsExisting(out, bytes) {
  if (options.force || !existsSync(out)) return false
  const existing = readFileSync(out)
  if (existing.equals(bytes)) return true
  const [before, after] = await Promise.all(
    [existing, bytes].map((data) => decode(`data:image/webp;base64,${data.toString('base64')}`))
  )
  return samePixels(before, after, PICTURE_TOLERANCE)
}

async function settleScroll() {
  const frame = () => new Promise((done) => requestAnimationFrame(done))
  const positions = () =>
    [document.scrollingElement, ...document.querySelectorAll('*')]
      .filter((el) => el && el.scrollHeight > el.clientHeight + 1)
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
  for (const root of document.querySelectorAll('[data-pinned]'))
    for (const el of [root, ...root.querySelectorAll('*')])
      if (
        el.scrollHeight > el.clientHeight + 1 &&
        /auto|scroll/.test(getComputedStyle(el).overflowY)
      )
        el.scrollTop = el.scrollHeight
  await frame()
  await frame()
}

async function shoot(picture) {
  const streaming = picture.slug === 'streaming'
  const context = await browser.newContext({
    viewport: VIEWPORT,
    colorScheme: picture.theme,
    reducedMotion: 'reduce',
    timezoneId: 'UTC',
    locale: 'en-US'
  })
  try {
    const page = await context.newPage()
    if (streaming) await page.clock.install({ time: NOW })
    else await page.clock.setFixedTime(NOW)
    await page.route(
      (url) => url.hostname !== 'localhost',
      (route) => route.abort()
    )
    await page.goto(
      `${origin}/frame/block/${picture.id}/${picture.slug}/?theme=${picture.theme}&dir=ltr`
    )
    await page.locator('[data-frame][data-ready]').waitFor({ state: 'attached' })
    await page.waitForLoadState('networkidle')
    if (streaming) await page.clock.runFor(1500)
    await page.evaluate(() => document.fonts.ready)
    if (!streaming) await page.evaluate(settleScroll)
    return await page.screenshot()
  } finally {
    await context.close()
  }
}

const queue = all.filter((picture) => options.ids.includes(picture.id))
const failed = []
let written = 0
let unchanged = 0

async function work() {
  for (let picture = queue.shift(); picture; picture = queue.shift()) {
    try {
      const bytes = await encode(await shoot(picture).catch(() => shoot(picture)))
      const out = join(PUBLIC, picture.file)
      if (await keepsExisting(out, bytes)) {
        unchanged += 1
        continue
      }
      mkdirSync(dirname(out), { recursive: true })
      writeFileSync(out, bytes)
      written += 1
    } catch (error) {
      failed.push(`${picture.file}: ${error.message.split('\n')[0]}`)
    }
  }
}

await Promise.all(Array.from({ length: PAGES }, work))
await browser.close()
server.close()

const { orphans } = pictureDrift(all, existingPictures())
for (const file of orphans) rmSync(join(PUBLIC, file))

for (const line of failed) console.error(`✖ ${line}`)
console.log(
  `✓ ${written} state pictures written, ${unchanged} unchanged, ${orphans.length} removed, in ${join(PUBLIC, FOLDER)}`
)
process.exit(failed.length ? 1 : 0)
