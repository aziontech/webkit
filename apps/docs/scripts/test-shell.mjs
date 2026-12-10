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
  const open = async (path) => {
    await page.goto(origin + path, { waitUntil: 'networkidle' })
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
    await page.keyboard.press('Control+k')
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
    if (!box || box.x + box.width < 760) return `drawer at x=${box?.x} w=${box?.width}`
  }
)

await check(
  'the phone drawer holds the language, direction and theme switches',
  PHONE,
  async (page, open) => {
    await open('/')
    await page.getByRole('button', { name: 'Open navigation' }).click()
    const settings = page.getByRole('dialog').locator('[data-docs-drawer-settings]')
    await settings.waitFor()
    if (!(await settings.locator('[data-testid="language-select"]').count()))
      return 'no language switch'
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

await check('a block page opens on its preview', DESKTOP, async (page, open) => {
  await open('/blocks/dashboard/dashboard-alerts')
  const box = await page.locator('#preview').boundingBox()
  if (!box || box.y > DESKTOP.height) return `preview starts at y=${box?.y}`
})

await check('an example heading is not smaller than its summary', DESKTOP, async (page, open) => {
  await open('/components/button')
  const sizes = await page.evaluate(() => {
    const size = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : 0)
    return [
      size(document.querySelector('[data-docs-example-title]')),
      size(document.querySelector('[data-docs-example-summary] p'))
    ]
  })
  if (sizes[0] < sizes[1]) return `heading ${sizes[0]}px, summary ${sizes[1]}px`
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
    const copies = await page.locator('[data-docs-code] [data-testid="copy-button"]').count()
    if (outline < 3 || anchors < 3) return `${outline} outline links, ${anchors} h2 anchors`
    if (!blocks || copies < blocks) return `${blocks} code blocks, ${copies} copy buttons`
  }
)

await check(
  'below 2xl the outline is a collapsible list',
  { width: 768, height: 900 },
  async (page, open) => {
    await open('/components/data-table')
    if (!(await page.locator('[data-docs-toc-compact]').isVisible())) return 'no compact outline'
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
  'touch category chips are at least 40px tall',
  PHONE,
  async (page, open) => {
    await open('/components')
    const box = await page.locator('[data-docs-category-chip]').first().boundingBox()
    if (!box || box.height < 40) return `chip ${box?.height}px`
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
    `the five areas fit the header at ${width}px`,
    { width, height: 800 },
    async (page, open) => {
      await open('/foundations')
      const links = page.locator('header nav a')
      const count = await links.count()
      if (count !== 5) return `${count} header links`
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

await check('the phone drawer lists the five areas', PHONE, async (page, open) => {
  await open('/')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.waitForTimeout(400)
  const labels = await page
    .getByRole('dialog')
    .locator('a[href^="/"]')
    .evaluateAll((list) => list.map((el) => el.getAttribute('href')))
  for (const to of ['/brand', '/foundations', '/product-ui', '/marketing', '/ai'])
    if (!labels.includes(to)) return `no ${to} in the drawer`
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
    ['/templates', '/marketing'],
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
      ['/foundations/messages', 'Messages and errors', false],
      ['/product-ui/releases', 'Releases', false],
      ['/marketing/website/page-files', 'Writing a page file', false],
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
  'a Brand page with content renders its source, not Coming soon',
  DESKTOP,
  async (page, open) => {
    for (const [path, title, heading] of [
      ['/brand/color', 'Color', 'Checked pairings'],
      ['/brand/typography', 'Typography', 'Building a hierarchy'],
      ['/brand/logo', 'Logo', 'Clear space'],
      ['/brand', 'Brand', 'What Azion is'],
      ['/brand/voice-and-tone', 'Voice and tone', 'Four traits']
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
  'Brand and the English-only pages stay in English under another language, with a photography placeholder',
  DESKTOP,
  async (page, open) => {
    for (const [path, title] of [
      ['/pt-BR/brand/logo', 'Logo'],
      ['/es/brand/voice-and-tone', 'Voice and tone'],
      ['/pt-BR/marketing/slides', 'Slide decks'],
      ['/es/foundations/sample-data', 'Sample data'],
      ['/es/brand/color', 'Color']
    ]) {
      await open(path)
      if ((await page.locator('#main h1').innerText()).trim() !== title)
        return `${path}: no ${title}`
      if (!(await page.locator('#main [lang="en"] h1').count())) return `${path}: h1 not lang=en`
    }
    await open('/pt-BR/components')
    if ((await page.locator('#main h1').innerText()).trim() === 'Components')
      return 'a Product UI page stopped following the language'
    await open('/brand/imagery')
    const photo = page.locator('#main h2', { hasText: 'Photography' })
    if (!(await photo.count())) return 'no photography placeholder'
  }
)

await check(
  'a translated start page marks Brand lang="en" in the menus and cards',
  DESKTOP,
  async (page, open) => {
    for (const locale of ['pt-BR', 'es']) {
      await open(`/${locale}/`)
      await page.waitForTimeout(800)
      const marked = (selector) =>
        page
          .locator(selector)
          .evaluateAll((items) =>
            items.map((item) => item.closest('[lang]')?.getAttribute('lang') ?? '')
          )
      for (const to of ['/brand']) {
        const rows = await marked(
          `[data-testid="sidebar-menu-item"] a[href="${to}"] [data-testid$="__label"]`
        )
        if (!rows.length) return `${locale}: no sidebar row for ${to}`
        if (rows.some((lang) => lang !== 'en')) return `${locale}: sidebar ${to} is not lang=en`
      }
      const foundations = await marked(
        '[data-testid="sidebar-menu-item"] a[href="/foundations"] [data-testid$="__label"]'
      )
      if (foundations.some((lang) => lang === 'en')) return `${locale}: Foundations marked lang=en`
      const marketing = await marked('[data-testid="navigation-menu-link"][href="/marketing"]')
      if (marketing.some((lang) => lang === 'en')) return `${locale}: Marketing marked lang=en`
      for (const to of ['/brand']) {
        const links = await marked(`[data-testid="navigation-menu-link"][href="${to}"]`)
        if (!links.length) return `${locale}: no header link for ${to}`
        if (links.some((lang) => lang !== 'en')) return `${locale}: header ${to} is not lang=en`
      }
      const card = await marked('#main [data-slot="doc-card"][href="/brand"]')
      if (!card.length || card.some((lang) => lang !== 'en'))
        return `${locale}: Brand card is not lang=en`
    }
  }
)

await check(
  'a translated phone drawer and Patterns page mark English-only names lang="en"',
  PHONE,
  async (page, open) => {
    const unmarked = (selector) =>
      page
        .locator(selector)
        .evaluateAll((items) =>
          items.length
            ? items.filter((item) => item.closest('[lang]')?.getAttribute('lang') !== 'en').length
            : -1
        )
    await open('/pt-BR/patterns')
    if (await unmarked('#main a[data-slot="doc-card"][href$="/brand/interface-text"]'))
      return 'the Interface text card is missing or not lang=en'
    await page.getByRole('button', { name: 'Abrir navegação' }).click()
    await page.getByRole('dialog').waitFor()
    for (const to of ['/brand'])
      if (await unmarked(`[role="dialog"] a[href$="${to}"]`))
        return `drawer ${to} is missing or not lang=en`
  }
)

await browser.close()
server.close()
console.log(results.join('\n'))
if (failures.length) console.log(`\n${failures.join('\n')}`)
process.exit(failures.length ? 1 : 0)
