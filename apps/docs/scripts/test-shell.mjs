import { readFile } from 'node:fs/promises'

import { chromium } from 'playwright'

import { probeScript } from './lib/shell-probes.mjs'
import { serve } from './serve.mjs'

const server = await serve(0)
const origin = `http://localhost:${server.address().port}`
const browser = await chromium.launch()
const failures = []
const results = []

async function check(name, viewport, run, options = {}) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce', ...options })
  await context.addInitScript({ content: probeScript })
  const page = await context.newPage()
  const open = async (path, waitUntil = 'networkidle') => {
    await page.goto(origin + path, { waitUntil })
    await page.waitForTimeout(1200)
  }
  try {
    const problem = await run(page, open)
    if (problem) failures.push(`${name}: ${problem}`)
    results.push(`${problem ? '✗' : '✓'} ${name}`)
  } catch (error) {
    failures.push(`${name}: ${error.message.split('\n')[0]}`)
    results.push(`✗ ${name}`)
  }
  await context.close()
}

const DESKTOP = { width: 1280, height: 800 }
const PHONE = { width: 390, height: 844 }
const TOUCH = { isMobile: true, hasTouch: true }

await check('landmarks of one role never share a name', DESKTOP, async (page, open) => {
  await open('/components/data-table')
  const list = await page.evaluate(() => window.__docsProbe.landmarks())
  const seen = new Map()
  for (const { role, name } of list)
    seen.set(`${role} "${name}"`, (seen.get(`${role} "${name}"`) ?? 0) + 1)
  const shared = [...seen].filter(([key, count]) => count > 1 && !key.endsWith('""'))
  const generic = list.filter((entry) => entry.name === 'Documentation')
  if (shared.length) return `shared names ${shared.map(([key]) => key).join(', ')}`
  if (generic.length) return `${generic.length} landmarks still named "Documentation"`
})

await check(
  'a client navigation focuses the new page and announces it',
  DESKTOP,
  async (page, open) => {
    await open('/')
    await page.keyboard.press('ControlOrMeta+k')
    await page.keyboard.type('dialog')
    await page
      .getByRole('option', { name: /^Dialog\b/ })
      .first()
      .waitFor()
    await page.keyboard.press('Enter')
    await page.waitForURL('**/components/dialog')
    await page.waitForTimeout(500)
    const state = await page.evaluate(() => ({
      inMain: Boolean(document.activeElement?.closest('#main')),
      said: document.querySelector('[data-docs-announcer]')?.textContent?.trim() ?? ''
    }))
    if (!state.inMain) return 'focus stayed outside the main region'
    if (!/Dialog/.test(state.said)) return `the live region said "${state.said}"`
  }
)

await check(
  'in right-to-left the drawer opens on the edge of its button',
  { width: 768, height: 800 },
  async (page, open) => {
    await open('/components/button')
    await page.locator('header [data-docs-direction]').click()
    await page.getByRole('button', { name: 'Open navigation' }).click()
    await page.waitForTimeout(400)
    const box = await page.getByRole('dialog').boundingBox()
    const header = await page.locator('header').first().boundingBox()
    if (!box || !header || box.x + box.width < header.x + header.width - 8)
      return `drawer at x=${box?.x} w=${box?.width}, header ends at ${header && header.x + header.width}`
  }
)

await check(
  'the phone drawer holds the direction and theme switches',
  PHONE,
  async (page, open) => {
    await open('/')
    await page.getByRole('button', { name: 'Open navigation' }).click()
    const settings = page.getByRole('dialog').locator('[data-docs-drawer-settings]')
    await settings.waitFor()
    if (await settings.locator('[data-testid="language-select"]').count())
      return 'a language switch, and the site is English only'
    if (!(await settings.locator('[data-docs-direction]').count())) return 'no direction switch'
  }
)

await check(
  'at 320 the brand never runs under the header controls',
  { width: 320, height: 640 },
  async (page, open) => {
    await open('/')
    const brand = await page.locator('header a[href="/"]').first().boundingBox()
    const search = await page.locator('header [data-testid="search-trigger"]').first().boundingBox()
    if (brand && search && brand.x + brand.width > search.x)
      return `brand ends at ${brand.x + brand.width}, search starts at ${search.x}`
  }
)

await check('a blocks filter with no match says so', PHONE, async (page, open) => {
  await open('/blocks')
  await page.getByRole('textbox', { name: 'Filter' }).fill('zzqx')
  if (!(await page.locator('[data-docs-empty][role="status"]').count())) return 'no empty state'
})

await check('block cards carry a short purpose', DESKTOP, async (page, open) => {
  await open('/blocks')
  const words = await page.$$eval('[data-testid="doc-card"]', (cards) =>
    Math.max(...cards.map((card) => (card.textContent ?? '').trim().split(/\s+/).length))
  )
  if (words > 26) return `a card holds ${words} words`
})

await check('the sidebar shows the page you are on', DESKTOP, async (page, open) => {
  await open('/components/hero-section')
  await page.waitForTimeout(500)
  const box = await page
    .locator('[data-testid="sidebar"] [aria-current="page"]')
    .first()
    .boundingBox()
  if (!box || box.y < 0 || box.y + box.height > DESKTOP.height) return `active item at y=${box?.y}`
})

await check('a block page opens on its states', DESKTOP, async (page, open) => {
  await open('/blocks/dashboard/dashboard-alerts', 'load')
  await page.locator('#main iframe').waitFor()
  const box = await page.locator('#states').boundingBox()
  if (!box || box.y > DESKTOP.height) return `states start at y=${box?.y}`
})

await check('a block page is as wide as a component page', DESKTOP, async (page, open) => {
  const widths = []
  for (const path of ['/blocks/view/view-table', '/components/button']) {
    await open(path, 'load')
    await page.waitForTimeout(1500)
    widths.push(Math.round((await page.locator('#main article').first().boundingBox()).width))
  }
  if (widths[0] !== widths[1]) return `block ${widths[0]}px, component ${widths[1]}px`
})

for (const path of ['/blocks/view/view-table', '/product-ui/demos/home']) {
  await check(
    `Next changes the step on ${path} and never moves the page`,
    PHONE,
    async (page, open) => {
      await open(path, 'load')
      const header = page.locator('[data-stage-header]')
      await page.locator('[data-stage] iframe').waitFor()
      await header.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await page.waitForTimeout(800)
      const next = header.getByRole('button', { name: /next/i })
      const top = async () => Math.round((await header.boundingBox()).y)
      const [before, title] = [await top(), await header.innerText()]
      await next.click()
      await page.waitForTimeout(1200)
      if ((await header.innerText()) === title) return 'the step did not change'
      const after = await top()
      if (Math.abs(after - before) > 1) return `the stage moved from y=${before} to y=${after}`
    }
  )
}

for (const path of ['/components/button', '/blocks/view/view-table', '/product-ui/demos/home']) {
  await check(`Copy for AI on ${path} says whether it copied`, DESKTOP, async (page, open) => {
    await open(path, 'load')
    const copy = page.getByRole('button', { name: 'Copy for AI' }).first()
    const says = (text) =>
      page
        .locator('[data-toast-region]')
        .getByText(text)
        .first()
        .waitFor({ timeout: 5000 })
        .then(() => true)
        .catch(() => false)
    await copy.click()
    if (!(await says('Copied to the clipboard'))) return 'a copy was not confirmed'
    await page.evaluate(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error('denied'))
      document.execCommand = () => false
    })
    await copy.click()
    if (!(await says('Could not copy'))) return 'a refused copy was not reported'
  })
}

await check('an example card leaves its summary to View code', DESKTOP, async (page, open) => {
  await open('/components/button')
  await page.locator('[data-gallery-example]').first().waitFor()
  const extra = await page.$$eval(
    '[data-gallery-example]',
    (cards) => cards.filter((card) => card.lastElementChild?.childElementCount !== 1).length
  )
  if (extra) return `${extra} card(s) print more than their title row`
})

await check('foundation prose keeps a reading measure', DESKTOP, async (page, open) => {
  await open('/foundations/accessibility')
  const widest = await page.$$eval('#main [data-testid="doc-prose"] p', (list) => {
    const probe = document.createElement('span')
    probe.textContent = '0'
    return Math.max(
      ...list.map((p) => {
        p.append(probe)
        const ch = probe.getBoundingClientRect().width
        probe.remove()
        return p.getBoundingClientRect().width / ch
      })
    )
  })
  if (widest > 70) return `a paragraph is ${widest.toFixed(0)}ch wide`
})

await check(
  'a long foundation page has an outline, anchors and copyable code',
  { width: 1600, height: 900 },
  async (page, open) => {
    await open('/product-ui')
    const outline = await page.locator('[data-docs-toc] a').count()
    const anchors = await page.locator('#main h2[id]').count()
    const blocks = await page.locator('[data-docs-code]').count()
    const copies = await page.locator('[data-docs-code] [data-slot="copy-button"]').count()
    if (outline < 3 || anchors < 3) return `${outline} outline links, ${anchors} h2 anchors`
    if (!blocks || copies < blocks) return `${blocks} code blocks, ${copies} copy buttons`
  }
)

await check(
  'below xl the outline is a collapsed accordion in the page flow',
  PHONE,
  async (page, open) => {
    for (const path of [
      '/components/data-table',
      '/blocks/view/view-table',
      '/foundations/motion',
      '/patterns/tables',
      '/ai',
      '/product-ui'
    ]) {
      await open(path, path.startsWith('/blocks/') ? 'load' : 'networkidle')
      const outline = page.locator('[data-docs-toc-disclosure]')
      if ((await outline.count()) !== 1) return `${path}: not one outline accordion`
      const trigger = outline.getByRole('button', { name: 'On this page' })
      if ((await trigger.getAttribute('aria-expanded')) !== 'false') return `${path}: starts open`
      const placed = await outline.evaluate(
        (el) =>
          getComputedStyle(el).position === 'static' &&
          el.parentElement?.children[1] === el &&
          Boolean(el.previousElementSibling?.querySelector('h1'))
      )
      if (!placed) return `${path}: not in the flow right under the header`
      await trigger.click()
      const link = outline.getByRole('link').nth(1)
      const id = decodeURIComponent((await link.getAttribute('href')).slice(1))
      await link.click()
      await page.waitForFunction(
        (key) => document.activeElement === document.getElementById(key),
        id
      )
      if ((await trigger.getAttribute('aria-expanded')) !== 'false') return `${path}: stays open`
      if (
        new URL(page.url()).hash !== `#${encodeURIComponent(id)}` &&
        !page.url().endsWith(`#${id}`)
      )
        return `${path}: the hash is not #${id}`
      await page.waitForTimeout(1800)
      const rest = await page.evaluate((key) => {
        const header = document.querySelector('header').getBoundingClientRect().bottom
        const root = document.documentElement
        const heading = document.getElementById(key)
        const text =
          heading.getBoundingClientRect().top + parseFloat(getComputedStyle(heading).paddingTop)
        return {
          gap: text - header,
          end: scrollY >= root.scrollHeight - root.clientHeight - 2
        }
      }, id)
      if (rest.gap < 0 || (rest.gap > 32 && !rest.end))
        return `${path}: #${id} rests ${rest.gap}px from the sticky header`
    }
  }
)

await check('icon names break only at hyphens', DESKTOP, async (page, open) => {
  await open('/foundations/icons')
  const bad = await page.$$eval('[data-docs-icon-name]', (list) =>
    list.filter((el) => !window.__docsProbe.breaksOnlyAtHyphens(el)).map((el) => el.textContent)
  )
  if (bad.length) return `split mid-word: ${bad.slice(0, 3).join(', ')}`
})

await check(
  'an icon downloads as an SVG in the chosen color and as a PNG',
  DESKTOP,
  async (page, open) => {
    await open('/foundations/icons')
    const save = async (action) => {
      await page.getByRole('combobox', { name: 'On select' }).click()
      await page.getByRole('option', { name: action }).click()
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('main li button').first().click()
      ])
      return { name: file.suggestedFilename(), bytes: await readFile(await file.path()) }
    }
    await page.getByRole('radio', { name: 'Brand' }).check({ force: true })
    const svg = await save('Download SVG')
    if (!svg.name.endsWith('.svg') || !/fill="#[0-9a-f]{6}"/.test(svg.bytes.toString()))
      return `SVG ${svg.name}: ${svg.bytes.toString().slice(0, 120)}`
    const png = await save('Download PNG')
    if (!png.name.endsWith('.png') || png.bytes.readUInt32BE(16) !== 512)
      return `PNG ${png.name}, ${png.bytes.length} bytes`
  }
)

await check(
  'code in a phone table breaks only at hyphens',
  { width: 320, height: 640 },
  async (page, open) => {
    await open('/foundations/devices')
    const bad = await page.$$eval('#main td code', (list) =>
      list.filter((el) => !window.__docsProbe.breaksOnlyAtHyphens(el)).map((el) => el.textContent)
    )
    if (bad.length) return `split mid-word: ${bad.slice(0, 3).join(', ')}`
  }
)

await check('every z-index token says when to use it', DESKTOP, async (page, open) => {
  await open('/foundations/z-index')
  if (!(await page.getByText('The layer of overlays', { exact: false }).count()))
    return 'no purpose text'
})

await check('shadow samples show the light and the dark theme', DESKTOP, async (page, open) => {
  await open('/foundations/shadow')
  const themes = await page.$$eval('[data-docs-shadow-sample] [data-theme]', (list) =>
    list.map((el) => el.dataset.theme)
  )
  if (!themes.includes('light') || !themes.includes('dark')) return `themes ${themes.join(',')}`
})

await check(
  'touch controls keep one 32px height and answer across 44px',
  PHONE,
  async (page, open) => {
    for (const [path, selector] of [
      ['/components', '[data-docs-category-chip]'],
      ['/blocks/account/account-activity-history', '[data-docs-toc-disclosure] button']
    ]) {
      await open(path, 'load')
      const { face, hit } = await page
        .locator(selector)
        .first()
        .evaluate((el) => {
          const box = el.getBoundingClientRect()
          const x = box.left + box.width / 2
          let hit = 0
          for (let y = box.top - 12; y < box.bottom + 12; y += 0.5)
            if (el.contains(document.elementFromPoint(x, y))) hit += 0.5
          return { face: box.height, hit }
        })
      if (face !== 32 || hit < 43.5) return `${path}: ${face}px tall, answers across ${hit}px`
    }
  },
  TOUCH
)

await check(
  'phone search uses the height of the sheet',
  PHONE,
  async (page, open) => {
    await open('/')
    await page.locator('header [data-testid="search-trigger"]').first().click()
    await page.keyboard.type('a')
    await page.waitForTimeout(300)
    const box = await page.locator('[data-testid="command-list"]').boundingBox()
    if (!box || box.height < PHONE.height * 0.6) return `list ${box?.height}px of ${PHONE.height}px`
  },
  TOUCH
)

await check(
  'below 1280px the areas move into the menu drawer',
  { width: 1024, height: 800 },
  async (page, open) => {
    await open('/foundations')
    if (await page.locator('header nav a').first().isVisible())
      return 'the header still shows the areas'
    if (!(await page.getByRole('button', { name: 'Open navigation' }).isVisible()))
      return 'no menu button'
  }
)

for (const width of [1280, 1440]) {
  await check(
    `the five areas and Releases fit the header at ${width}px`,
    { width, height: 800 },
    async (page, open) => {
      await open('/foundations')
      const links = page.locator('header nav a')
      const count = await links.count()
      if (count !== 6) return `${count} header links`
      const last = await links.last().boundingBox()
      const search = await page
        .locator('header [data-testid="search-trigger"]')
        .first()
        .boundingBox()
      if (!last || !search) return 'header not measured'
      if (last.x + last.width > search.x)
        return `the last area ends at ${last.x + last.width}px, search starts at ${search.x}px`
      const tops = new Set(
        await links.evaluateAll((list) =>
          list.map((el) => Math.round(el.getBoundingClientRect().top))
        )
      )
      if (tops.size > 1) return 'the areas wrap onto two lines'
    }
  )
}

for (const viewport of [DESKTOP, PHONE])
  await check(
    `a preview component shows its Preview tag beside the name at ${viewport.width}px`,
    viewport,
    async (page, open) => {
      await open('/components/agent-activity')
      const trailing = page.locator('[data-testid="doc-page-header__title-trailing"]')
      if (!(await trailing.count())) return 'no Preview tag beside the name'
      if (!(await trailing.isVisible())) return 'the Preview tag is out of view'
      const tag = await trailing.boundingBox()
      if (!tag || tag.x + tag.width > viewport.width) return 'the Preview tag is past the edge'
    }
  )

await check('the phone drawer lists the five areas', PHONE, async (page, open) => {
  await open('/')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.waitForTimeout(400)
  const drawer = page.getByRole('dialog')
  const labels = await drawer
    .locator('a[href^="/"]')
    .evaluateAll((list) => list.map((el) => el.getAttribute('href')))
  const text = await drawer.innerText()
  for (const area of ['Brand', 'Foundations', 'Product UI', 'Marketing', 'Azion UI for AI'])
    if (!new RegExp(`^${area}$`, 'm').test(text)) return `no ${area} in the drawer`
  for (const to of ['/content', '/website', '/templates'])
    if (labels.includes(to)) return `the retired ${to} is still in the drawer`
})

await check('an old address forwards to its new area', DESKTOP, async (page, open) => {
  for (const [from, to] of [
    ['/assets/icons', '/foundations/icons'],
    ['/foundations/getting-started', '/product-ui'],
    ['/patterns/microcopy', '/brand/interface-text'],
    ['/patterns/azion-resources', '/patterns/product-screens/console-screens'],
    ['/assets#illustrations', '/marketing/assets/illustrations'],
    ['/brand/illustration', '/brand/imagery'],
    ['/brand/downloads', '/brand/logo'],
    ['/brand/colour', '/brand/color'],
    ['/content', '/brand/voice-and-tone'],
    ['/content/messaging', '/brand/messaging'],
    ['/content/sample-data', '/foundations/sample-data'],
    ['/website', '/marketing/website'],
    ['/website/sections', '/marketing/website/sections'],
    ['/website/docs', '/marketing/docs'],
    ['/templates', '/marketing/website'],
    ['/marketing', '/marketing/website'],
    ['/marketing/assets', '/marketing/assets/product-visuals'],
    ['/marketing/website/page-files', '/marketing/website'],
    ['/templates/slides', '/marketing/slides'],
    ['/templates/fonts', '/brand/typography']
  ]) {
    await open(from)
    if (new URL(page.url()).pathname.replace(/\/$/, '') !== to)
      return `${from} landed on ${page.url()}`
  }
})

await check(
  'a pattern lists its reference files, and each renders as a page',
  DESKTOP,
  async (page, open) => {
    await open('/patterns/product-screens')
    const card = page.locator(
      '[data-pattern-references] a[href="/patterns/product-screens/console-screens"]'
    )
    if (!(await card.count())) return 'Building a console screen lists no Console screens to blocks'
    await open('/patterns/product-screens/console-screens')
    if ((await page.locator('#main h1').innerText()).trim() !== 'Console screens to blocks')
      return 'the reference page has no Console screens to blocks heading'
    if (!(await page.locator('#main table').count())) return 'the reference page renders no table'
    const current = page.locator('[data-testid="sidebar"] [aria-current="page"]', {
      hasText: 'Console screens to blocks'
    })
    if (!(await current.count())) return 'the reference page is not the current item of its sidebar'
  }
)

await check(
  'a page still being written sits in its area sidebar and says Coming soon',
  DESKTOP,
  async (page, open) => {
    for (const [path, title, team] of [
      ['/marketing/social', 'Social', true],
      ['/marketing/events', 'Events', true]
    ]) {
      await open(path)
      if ((await page.locator('#main h1').innerText()).trim() !== title)
        return `${path}: no ${title}`
      const current = page.locator('[data-testid="sidebar"] [aria-current="page"]', {
        hasText: title
      })
      if (!(await current.count())) return `${path}: not the current item of its sidebar`
      const notice = (await page.locator('[data-docs-planned]').innerText()).trim()
      if (!/Coming soon/.test(notice)) return `${path}: no Coming soon state`
      const robots = await page.evaluate(
        () => document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? ''
      )
      if (team !== /noindex/.test(robots ?? '')) return `${path}: robots ${robots}`
      if (team && (await page.locator('#main a[download], #main button').count()))
        return `${path}: a template page offers a file`
    }
  }
)

await check(
  'a Brand or Foundations page with content renders its source, not Coming soon',
  DESKTOP,
  async (page, open) => {
    for (const [path, title, heading] of [
      ['/brand/color', 'Color', 'Checked pairings'],
      ['/brand/typography', 'Typography', 'Building a hierarchy'],
      ['/brand/logo', 'Logo', 'Clear space'],
      ['/brand', 'Brand', 'What Azion is'],
      ['/brand/voice-and-tone', 'Voice and tone', 'Four traits'],
      ['/foundations/messages', 'Messages and errors', 'Empty states']
    ]) {
      await open(path)
      if ((await page.locator('#main h1').innerText()).trim() !== title)
        return `${path}: no ${title}`
      if (await page.locator('[data-docs-planned]').count()) return `${path}: still Coming soon`
      const headings = await page.locator('#main h2').allInnerTexts()
      if (!headings.some((text) => text.trim() === heading)) return `${path}: no ${heading} heading`
    }
    await open('/brand/color')
    if ((await page.locator('[data-brand-color]').count()) !== 9) return 'not nine swatches'
    if (!(await page.locator('[data-brand-pairing]').count())) return 'no pairings'
    await open('/brand/logo')
    if (!(await page.locator('[data-variant="tagline"]').count())) return 'no tagline lockup'
  }
)

await check(
  'Brand › Logo offers every lockup file but the tagline for download',
  DESKTOP,
  async (page, open) => {
    await open('/brand/logo')
    const links = await page
      .locator('#main a[download]')
      .evaluateAll((items) => items.map((item) => item.getAttribute('href') ?? ''))
    if (links.length < 10) return `only ${links.length} download links`
    for (const href of links) {
      if (!/^\/logos\/azion-logo-(default|reduced|extended)-[a-z-]+\.svg$/.test(href))
        return `unexpected link ${href}`
      const response = await page.request.get(origin + href)
      if (!response.ok()) return `${href} answered ${response.status()}`
      if (!/image\/svg\+xml/.test(response.headers()['content-type'] ?? ''))
        return `${href} is not served as SVG`
    }
  }
)

await check(
  'the old language addresses are gone, and Imagery has a photography placeholder',
  DESKTOP,
  async (page, open) => {
    for (const path of ['/pt-BR/components/', '/es/brand/logo/']) {
      const response = await page.request.get(origin + path)
      if (response.status() !== 404) return `${path} answered ${response.status()}`
    }
    await open('/brand/imagery')
    const photo = page.locator('#main h2', { hasText: 'Photography' })
    if (!(await photo.count())) return 'no photography placeholder'
  }
)

await browser.close()
server.close()
console.log(results.join('\n'))
if (failures.length) console.log(`\n${failures.join('\n')}`)
process.exit(failures.length ? 1 : 0)
