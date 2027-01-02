import { type Browser, expect, test } from '@playwright/test'

import {
  AUDIT_PASSES,
  AUDIT_RULE_HELP,
  auditElement,
  auditKey,
  auditPage,
  type AuditPass,
  freshHits,
  openAuditPage,
  probeAudit,
  readAuditBaseline
} from './audit-probe'
import { DEMO_ROUTES } from './keyboard'
import { DEMOS, DOCS, foundationPages, probedBlocks, probedExampleGroups, stem } from './lib'

const BASELINE = readAuditBaseline()
const PASSES = Object.keys(AUDIT_PASSES) as AuditPass[]

async function expectAudit(
  browser: Browser,
  path: string,
  url: string,
  pass: AuditPass,
  example = false
) {
  const { page, close } = await openAuditPage(browser, url, pass, { example })
  try {
    const key = auditKey(path, pass)
    const hits = await auditPage(page, pass)
    const fresh = freshHits(hits, BASELINE.pages[key])
    const fixed = (BASELINE.pages[key] ?? []).filter(
      (known) => !hits.some((hit) => auditElement(hit.key) === auditElement(known))
    )
    if (fixed.length > 0)
      test.info().annotations.push({
        type: 'audit baseline can shrink',
        description: `${key}: ${fixed.join('; ')} (run scripts/audit-probe.mjs --write-baseline)`
      })
    const messages = fresh.map((hit) => `${hit.key} (${hit.detail}): ${AUDIT_RULE_HELP[hit.rule]}`)
    if (!BASELINE.armed) {
      if (messages.length > 0)
        test
          .info()
          .annotations.push({ type: 'audit probe (not armed)', description: messages.join('\n') })
      return
    }
    expect(messages, `new audit findings on ${key}`).toEqual([])
  } finally {
    await close()
  }
}

const docsPages = ['/', '/components', '/blocks', '/foundations', ...foundationPages()]

for (const path of docsPages)
  for (const pass of PASSES)
    test(`audit probe docs ${path} ${pass}`, async ({ browser }) => {
      await expectAudit(browser, path, `${DOCS}${path}`, pass)
    })

for (const group of probedExampleGroups()) {
  const [first] = group.examples
  if (!first) continue
  const path = `/frame/example/${group.dir}/${stem(first.file)}`
  for (const pass of PASSES)
    test(`audit probe example ${group.dir}/${stem(first.file)} ${pass}`, async ({ browser }) => {
      await expectAudit(browser, path, `${DOCS}${path}`, pass, true)
    })
}

for (const block of probedBlocks()) {
  const [state] = block.states
  if (!state) continue
  const path = `/frame/block/${block.id}/${state.slug}`
  for (const pass of PASSES)
    test(`audit probe block ${block.id} ${state.slug} ${pass}`, async ({ browser }) => {
      await expectAudit(browser, path, `${DOCS}${path}`, pass)
    })
}

for (const route of DEMO_ROUTES)
  for (const pass of PASSES)
    test(`audit probe demo ${route.name} ${pass}`, async ({ browser }) => {
      await expectAudit(browser, `demos${route.path}`, `${DEMOS}${route.path}`, pass)
    })

const BROKEN = `
<main style="font: 16px/1.5 sans-serif; margin: 0">
  <button id="tiny" style="width: 16px; height: 16px; padding: 0">x</button>
  <button id="small" style="width: 32px; height: 32px; padding: 0">y</button>
  <div style="width: 600px; height: 8px; background: gray"></div>
  <a id="far" href="/far" style="position: absolute; left: 700px; top: 0">Far</a>
  <p style="font-size: 10px">Fine print</p>
  <p>Deployed by <span style="display: inline-flex"><a href="/people/john">John</a></span> two hours ago.</p>
  <input id="field" aria-label="Name" style="font-size: 14px">
  <button style="height: 48px">Search <kbd>Ctrl K</kbd></button>
  <h2 style="width: 80px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">A heading far too long to fit</h2>
  <a href="https://example.com/docs" target="_blank" style="display: inline-block; height: 48px">Docs</a>
  <a href="/same-tab" style="display: inline-block; height: 48px">Guide <i class="az-external-link" style="display: inline-block; width: 12px; height: 12px"></i></a>
  <div dir="rtl"><span>+10.5%</span> <span>110 GB</span> <bdi>03:02 PM</bdi></div>
  <div style="position: relative; width: 300px"><pre style="margin: 0">npm install @aziontech/ui and more text</pre><button style="position: absolute; top: 0; left: 0; width: 48px; height: 48px">Copy</button></div>
  <img src="data:image/png;base64,AAAA" alt="Logo" width="40" height="40">
  <div style="width: 120px; overflow: hidden"><span style="white-space: nowrap">jane.doe@example.com</span></div>
  <div style="mask-image: linear-gradient(to right, black 80%, transparent)"><div style="width: 120px; overflow: hidden"><span style="white-space: nowrap">john.smith@example.com</span></div></div>
  <section style="content-visibility: auto; contain-intrinsic-block-size: auto 40px"><div style="height: 40px; overflow: hidden"><p style="margin: 0">Region one</p><p style="margin: 0">Region two</p></div></section>
</main>`

const SOUND = `
<main style="font: 16px/1.5 sans-serif; margin: 0; width: 360px">
  <button style="width: 48px; height: 48px">Go</button>
  <p>Read the <a href="/guide">guide</a> first.</p>
  <p>Deployed by <span><a href="/people/jane">Jane</a></span> two hours ago.</p>
  <input aria-label="Name" style="font-size: 16px; height: 48px">
  <h2 style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Short</h2>
  <a href="https://example.com" target="_blank" style="display: inline-block; height: 48px">Docs <span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)">(opens in a new tab)</span> <i class="az-external-link" style="display: inline-block; width: 12px; height: 12px"></i></a>
  <div dir="rtl"><bdi>+10.5%</bdi> <span dir="ltr">110 GB</span> <span>42</span></div>
  <div style="position: relative; width: 300px; padding-inline-end: 56px"><pre style="margin: 0">npm i</pre><button style="position: absolute; top: 0; right: 0; width: 48px; height: 48px">Copy</button></div>
  <div style="position: relative; height: 112px"><div style="height: 56px; overflow: auto"><div style="height: 64px"></div><p style="margin: 0">Scrolled out</p></div><button style="position: absolute; bottom: 0; left: 0; width: 48px; height: 48px">Hide</button></div>
  <span style="position: relative; display: inline-flex; height: 30px"><span data-slot="touch-target" style="position: absolute; inset: -7px 0"></span><input aria-label="Key" style="position: relative; height: 30px; padding: 0; border: 0; font-size: 16px"></span>
  <div style="height: 348px"></div>
  <button style="position: relative; width: 48px; height: 28px; padding: 0">Copy<span data-slot="touch-target" style="position: absolute; inset: -8px 0"></span></button>
  <div style="height: 900px"></div>
  <div style="width: 120px; overflow: auto"><span style="white-space: nowrap">jane.doe@example.com</span></div>
  <div style="width: 120px; overflow: hidden"><span style="display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">jane.doe@example.com</span></div>
  <div style="width: 200px; overflow: hidden">Fits</div>
  <div style="width: 120px; overflow: hidden"><div style="mask-image: linear-gradient(to right, black 80%, transparent)"><span style="white-space: nowrap">jane.doe@example.com</span></div></div>
  <div style="height: 900px"></div>
  <section style="display: flex; flex-direction: column; content-visibility: auto; contain-intrinsic-block-size: auto 40px"><div style="min-height: 0; overflow: hidden"><p style="margin: 0">Region one</p><p style="margin: 0">Region two</p><p style="margin: 0">Region three</p></div></section>
  <nav style="position: fixed; inset-inline: 0; bottom: 0; height: 64px; background: white">Demo bar</nav>
</main>`

const EVERY_RULE = [...new Set(Object.values(AUDIT_PASSES).flatMap((pass) => pass.rules))]

test('audit probe fires on a page broken in every way it checks', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true
  })
  const page = await context.newPage()
  await page.setContent(BROKEN)
  await page.waitForFunction(() => [...document.images].every((img) => img.complete))
  const hits = (await page.evaluate(probeAudit, EVERY_RULE)) ?? []
  const rules = new Set(hits.map((hit) => hit.rule))
  for (const rule of EVERY_RULE.filter((rule) => rule !== 'tap-target'))
    expect(rules, `${rule} should fire on the broken fixture`).toContain(rule)
  expect(hits.filter((hit) => hit.rule === 'unisolated-value')).toHaveLength(2)
  const clippedKeys = hits.filter((hit) => hit.rule === 'clipped-text').map((hit) => hit.key)
  expect(clippedKeys).toContain('clipped-text|span "john.smith@example.com"')
  expect(clippedKeys).toContain('clipped-text|p "Region two"')
  expect(hits.map((hit) => hit.key)).toContain('tap-target-touch|a "John"')
  const desktop = (await page.evaluate(probeAudit, ['tap-target'])) ?? []
  const keys = desktop.map((hit) => hit.key)
  expect(keys).toContain('tap-target|button "x"')
  expect(keys).not.toContain('tap-target|button "y"')
  await context.close()
})

test('audit probe stays silent on a sound page', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true
  })
  const page = await context.newPage()
  await page.setContent(SOUND)
  expect(await page.evaluate(probeAudit, EVERY_RULE)).toEqual([])
  await context.close()
})

test('a calendar cell is known by its element, not by the day it names', () => {
  const cell = (testId: string, name: string) =>
    `tap-target|button[data-testid="${testId}"][role=gridcell] "${name}"`
  const hit = (key: string) => ({ rule: 'tap-target' as const, key, detail: '14x14px' })
  const known = [cell('graph__cell', '3 contributions on Nov 22, 2026'), 'tap-target|button "x"']
  const fresh = [hit(cell('other__cell', '22')), hit('tap-target|button "y"')]
  expect(
    freshHits(
      [
        hit(cell('graph__cell', 'No contributions on Nov 22, 2026')),
        hit('tap-target|button "x"'),
        ...fresh
      ],
      known
    )
  ).toEqual(fresh)
})
