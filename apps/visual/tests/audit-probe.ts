import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Browser, Page } from '@playwright/test'

export const AUDIT_BASELINE = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../audit-probe-baseline.json'
)

export type AuditBaseline = { armed: boolean; pages: Record<string, string[]> }

export function readAuditBaseline(): AuditBaseline {
  return existsSync(AUDIT_BASELINE)
    ? (JSON.parse(readFileSync(AUDIT_BASELINE, 'utf8')) as AuditBaseline)
    : { armed: false, pages: {} }
}

export const auditKey = (path: string, pass: AuditPass) => `${path} @${pass}`

export const auditElement = (key: string) => key.replace(/(\[role=gridcell\]) ".*"$/, '$1')

export function freshHits(hits: AuditHit[], allowed: string[] = []): AuditHit[] {
  const known = new Set(allowed.map(auditElement))
  const seen = new Set<string>()
  return hits.filter((hit) => {
    if (known.has(auditElement(hit.key)) || seen.has(hit.key)) return false
    seen.add(hit.key)
    return true
  })
}

const NOW = new Date('2026-11-10T12:00:00Z')

export async function renderAll(page: Page) {
  await page.addStyleTag({ content: ':not([hidden]) { content-visibility: visible !important }' })
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  )
}

export async function openAuditPage(
  browser: Browser,
  url: string,
  pass: AuditPass,
  { example = false } = {}
): Promise<{ page: Page; close: () => Promise<void> }> {
  const mode = AUDIT_PASSES[pass]
  const context = await browser.newContext({
    viewport: { width: mode.width, height: mode.width < 600 ? 844 : 900 },
    hasTouch: mode.touch,
    colorScheme: mode.theme,
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC',
    deviceScaleFactor: 1
  })
  await context.route(
    (target) => !['localhost', '127.0.0.1'].includes(target.hostname),
    (route) => route.abort()
  )
  await context.addInitScript(
    ({ theme, dir }) => {
      try {
        localStorage.setItem('azion-ui-color-mode', theme)
        for (const key of ['azion-ui-docs:', 'azion-ui-demos:']) {
          localStorage.setItem(`${key}theme`, theme)
          localStorage.setItem(`${key}dir`, dir)
          localStorage.setItem(`${key}locale`, 'en')
        }
      } catch {}
    },
    { theme: mode.theme, dir: mode.dir }
  )
  const page = await context.newPage()
  await page.clock.setFixedTime(NOW)
  const separator = url.includes('?') ? '&' : '?'
  await page.goto(`${url}${separator}theme=${mode.theme}&dir=${mode.dir}`, {
    waitUntil: 'load',
    timeout: 30_000
  })
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined)
  if (example) await page.locator('[data-example][data-ready]').waitFor({ timeout: 15_000 })
  await renderAll(page)
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  })
  return { page, close: () => context.close() }
}

export async function auditPage(page: Page, pass: AuditPass): Promise<AuditHit[]> {
  for (let tries = 0; tries < 100; tries++) {
    const hits = await page.evaluate(probeAudit, AUDIT_PASSES[pass].rules)
    if (hits) return hits
    await page.waitForTimeout(100)
  }
  throw new Error('an example card never took its final size')
}

export type AuditRule =
  | 'tap-target'
  | 'tap-target-touch'
  | 'page-overflow'
  | 'offscreen-control'
  | 'small-text'
  | 'zoom-input'
  | 'kbd-on-touch'
  | 'truncated-label'
  | 'new-tab-unannounced'
  | 'external-glyph-same-tab'
  | 'unisolated-value'
  | 'control-covers-text'
  | 'broken-image'
  | 'clipped-text'

export type AuditPass = 'phone' | 'phone-rtl' | 'desktop'

export type AuditHit = { rule: AuditRule; key: string; detail: string }

export const AUDIT_PASSES: Record<
  AuditPass,
  {
    width: number
    theme: 'light' | 'dark'
    dir: 'ltr' | 'rtl'
    touch: boolean
    rules: AuditRule[]
  }
> = {
  phone: {
    width: 390,
    theme: 'light',
    dir: 'ltr',
    touch: true,
    rules: [
      'tap-target-touch',
      'page-overflow',
      'offscreen-control',
      'small-text',
      'zoom-input',
      'kbd-on-touch',
      'truncated-label',
      'new-tab-unannounced',
      'external-glyph-same-tab',
      'control-covers-text',
      'broken-image',
      'clipped-text'
    ]
  },
  'phone-rtl': {
    width: 390,
    theme: 'dark',
    dir: 'rtl',
    touch: true,
    rules: ['page-overflow', 'offscreen-control', 'unisolated-value']
  },
  desktop: {
    width: 1280,
    theme: 'light',
    dir: 'ltr',
    touch: false,
    rules: ['tap-target', 'page-overflow', 'offscreen-control', 'truncated-label', 'clipped-text']
  }
}

export const AUDIT_RULE_HELP: Record<AuditRule, string> = {
  'tap-target':
    "a control's hit area is under 24 x 24px (WCAG 2.5.8): give it the size of its row or a touch-target hit area",
  'tap-target-touch':
    'a control answers a tap across less than 40px on a coarse pointer (the target is 44px): add the hidden data-slot="touch-target" hit area or grow the row with pointer-coarse:min-h-11 (TT01, F13-RF-S-1)',
  'page-overflow':
    'the page scrolls sideways: the named element is wider than the viewport; let it wrap, shrink or scroll in its own box',
  'offscreen-control': 'a control sits outside the viewport where nothing can scroll to it',
  'small-text': 'text under 11.5px: use a type token of at least text-label-sm',
  'zoom-input':
    'a text field under 16px on a phone makes iOS zoom the page on focus: use the field type tokens',
  'kbd-on-touch':
    'a keyboard hint shows on a touch phone, which has no keyboard: hide it on a coarse pointer (Kbd does this inside a button)',
  'truncated-label':
    'a heading, button, link, tab or label is cut with an ellipsis: let it wrap, shorten it or give it the room',
  'new-tab-unannounced':
    'a link opens a new tab without saying so: use Link (it adds common.newTab) or add the sr-only common.newTab text',
  'external-glyph-same-tab':
    'the external-link glyph sits on a control that stays in the tab: use it only on links that open a new tab',
  'unisolated-value':
    'a number, sign, unit or time reorders in right-to-left: wrap the value in a bdi or give it dir="ltr"',
  'control-covers-text':
    'a floating control (a copy button, a grip) is drawn over text you need to read: reserve its room in the layout',
  'broken-image':
    'an image failed to load and shows the broken-image glyph: ship the file, or render the fallback (initials, a letter) on error',
  'clipped-text':
    'text is cut mid-word by a box that hides its overflow, with no ellipsis and no scroll: let it wrap, truncate it with an ellipsis, or let the box scroll'
}

export function probeAudit(rules: string[]): AuditHit[] | null {
  if (document.querySelector('[data-gallery-example] [data-example] > :not([data-centered]) > *'))
    return null
  const want = new Set(rules)
  const out: AuditHit[] = []
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight

  const visible = (el: Element) => {
    const box = el.getBoundingClientRect()
    if (box.width < 3 || box.height < 3) return null
    for (let node: Element | null = el; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0')
        return null
      if (style.clipPath.startsWith('inset(50%') || style.clip === 'rect(0px, 0px, 0px, 0px)')
        return null
    }
    return box
  }
  const ignored = (el: Element) =>
    !!el.closest('[aria-hidden="true"], [inert], [data-audit-ignore]')
  const text = (el: Element) =>
    (el.getAttribute('aria-label') || el.textContent || '')
      .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40)
  const describe = (el: Element) => {
    const testId = el.getAttribute('data-testid')
    const role = el.getAttribute('role')
    return [
      el.tagName.toLowerCase(),
      testId ? `[data-testid="${testId}"]` : '',
      role ? `[role=${role}]` : '',
      ` "${text(el)}"`
    ].join('')
  }
  const add = (rule: AuditRule, el: Element | null, detail: string, key?: string) =>
    out.push({
      rule,
      key: `${rule}|${key ?? (el ? describe(el) : '')}`,
      detail
    })
  const clipped = (el: Element) => {
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      if (/auto|scroll|hidden|clip/.test(getComputedStyle(node).overflowX)) return true
    }
    return false
  }

  const CONTROLS =
    'a[href], button, input:not([type="hidden"]), select, textarea, summary, [contenteditable="true"], [role="button"], [role="tab"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], [role="checkbox"], [role="switch"], [role="radio"], [role="link"], [role="slider"], [role="treeitem"]'
  const controls = [...document.querySelectorAll<HTMLElement>(CONTROLS)].filter(
    (el) =>
      !ignored(el) &&
      !(el as HTMLButtonElement).disabled &&
      el.getAttribute('aria-disabled') !== 'true' &&
      !el.parentElement?.closest(CONTROLS)
  )

  const inlineLink = (el: Element) => {
    if (!(
      el.tagName === 'A' ||
      el.matches('button[data-inline], [data-slot="hover-card-trigger"] > button')
    ))
      return false
    if (!getComputedStyle(el).display.startsWith('inline')) return false
    let block = el.parentElement
    while (
      block &&
      block !== document.body &&
      (getComputedStyle(block).display === 'inline' ||
        block.matches('[data-slot^="hover-card"], [data-slot="citation"]'))
    )
      block = block.parentElement
    return (
      !!block && (block.textContent ?? '').trim().length > (el.textContent ?? '').trim().length + 8
    )
  }

  const ownHitArea = (found: Element, el: Element) => {
    const frame = found.parentElement
    if (!found.matches('[data-slot="touch-target"]') || !frame?.contains(el)) return false
    if (el.matches('input, textarea') && frame.querySelector('input, textarea') === el) return true
    if (found.closest(CONTROLS)) return false
    const owned = frame.querySelectorAll(CONTROLS)
    return owned.length === 1 && owned[0] === el
  }

  const PIXEL_STEP = 1

  const hitSpan = (el: Element, axis: 'x' | 'y') => {
    const box = el.getBoundingClientRect()
    const cx = box.left + box.width / 2
    const cy = box.top + box.height / 2
    const at = (d: number) => {
      const found =
        axis === 'y' ? document.elementFromPoint(cx, cy + d) : document.elementFromPoint(cx + d, cy)
      return found !== null && (el.contains(found) || ownHitArea(found, el))
    }
    if (!at(0)) return null
    let before = 0
    while (before < 30 && at(-(before + 1))) before += 1
    let after = 0
    while (after < 30 && at(after + 1)) after += 1
    return before + after + 1
  }

  let recheck = () => {}
  if (want.has('tap-target') || want.has('tap-target-touch')) {
    const rule: AuditRule = want.has('tap-target-touch') ? 'tap-target-touch' : 'tap-target'
    const floor = rule === 'tap-target-touch' ? 40 : 24
    const start = { x: window.scrollX, y: window.scrollY }
    const short: { el: Element; target: Element; size: string }[] = []
    for (const el of controls.slice(0, 400)) {
      if (inlineLink(el)) continue
      let target: Element = el
      if (el instanceof HTMLInputElement && /checkbox|radio/.test(el.type)) {
        const label =
          el.closest('label') ??
          (el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null)
        if (label) target = label
      }
      const box = visible(target)
      if (!box || box.width < 3) continue
      if (Math.min(box.width, box.height) >= floor) continue
      if (box.top < 0 || box.bottom > vh || box.left < 0 || box.right > vw)
        target.scrollIntoView({
          block: 'center',
          inline: 'center',
          behavior: 'instant'
        })
      const width = hitSpan(target, 'x')
      const height = hitSpan(target, 'y')
      if (width === null || height === null) continue
      if (Math.min(width, height) < floor - PIXEL_STEP)
        short.push({ el, target, size: `${width}x${height}px` })
    }
    window.scrollTo({ left: start.x, top: start.y, behavior: 'instant' })
    recheck = () => {
      for (const { el, target, size } of short) {
        target.scrollIntoView({
          block: 'center',
          inline: 'center',
          behavior: 'instant'
        })
        const width = hitSpan(target, 'x')
        const height = hitSpan(target, 'y')
        if (width === null || height === null || Math.min(width, height) < floor - PIXEL_STEP)
          add(rule, el, width === null || height === null ? size : `${width}x${height}px`)
      }
      window.scrollTo({ left: start.x, top: start.y, behavior: 'instant' })
    }
  }

  if (want.has('page-overflow')) {
    const root = document.documentElement
    if (root.scrollWidth > root.clientWidth + 1) {
      let widest: Element | null = null
      let reach = 0
      for (const el of document.body.querySelectorAll('*')) {
        if (clipped(el) || ignored(el)) continue
        const box = el.getBoundingClientRect()
        const over = Math.max(box.right - vw, -box.left)
        if (box.width > 0 && over > reach + 0.5) {
          reach = over
          widest = el
        }
      }
      add(
        'page-overflow',
        widest,
        `${root.scrollWidth - root.clientWidth}px wider than ${vw}px`,
        'page'
      )
    }
  }

  if (want.has('offscreen-control')) {
    for (const el of controls) {
      const box = visible(el)
      if (!box) continue
      if ((box.right > vw + 2 || box.left < -2) && !clipped(el))
        add('offscreen-control', el, `${Math.round(box.left)}..${Math.round(box.right)} of ${vw}px`)
    }
  }

  const textNodes = () => {
    const nodes: Text[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const value = node.nodeValue?.trim()
      if (value && node.parentElement && !ignored(node.parentElement)) nodes.push(node as Text)
    }
    return nodes
  }

  if (want.has('small-text')) {
    const seen = new Set<Element>()
    for (const node of textNodes()) {
      const parent = node.parentElement as Element
      if (seen.has(parent)) continue
      seen.add(parent)
      if (parent.closest('script, style, noscript, template')) continue
      const size = parseFloat(getComputedStyle(parent).fontSize)
      if (size < 11.5 && visible(parent)) add('small-text', parent, `${size}px`)
    }
  }

  if (want.has('zoom-input')) {
    for (const el of controls) {
      const field =
        (el instanceof HTMLInputElement &&
          !/checkbox|radio|range|file|color|button|submit|reset|image/.test(el.type)) ||
        el instanceof HTMLTextAreaElement ||
        el instanceof HTMLSelectElement ||
        el.getAttribute('contenteditable') === 'true'
      if (!field || !visible(el)) continue
      const size = parseFloat(getComputedStyle(el).fontSize)
      if (size < 16) add('zoom-input', el, `${size}px`)
    }
  }

  if (want.has('kbd-on-touch')) {
    for (const el of document.querySelectorAll('kbd')) {
      if (el.parentElement?.closest('kbd') || ignored(el) || !visible(el)) continue
      if (el.closest('p, li, td, dd, blockquote')) continue
      add('kbd-on-touch', el, text(el))
    }
  }

  if (want.has('truncated-label')) {
    const LABELS =
      'h1, h2, h3, h4, h5, h6, [role="heading"], button, a, [role="tab"], [role="button"], [role="menuitem"], [role="option"], label, legend, summary, [aria-current]'
    const seen = new Set<Element>()
    for (const el of document.body.querySelectorAll<HTMLElement>('*')) {
      const style = getComputedStyle(el)
      const ellipsis = style.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1
      const clamp =
        style.webkitLineClamp !== 'none' &&
        style.webkitLineClamp !== '' &&
        el.scrollHeight > el.clientHeight + 1
      if (!ellipsis && !clamp) continue
      const owner = el.closest(LABELS)
      if (!owner || owner.closest('td, [role="cell"], [role="gridcell"]') || ignored(el)) continue
      if (owner.matches('[role="combobox"]')) continue
      if (seen.has(owner) || !visible(el)) continue
      seen.add(owner)
      add(
        'truncated-label',
        owner,
        ellipsis ? `${el.scrollWidth} > ${el.clientWidth}px` : 'line clamp'
      )
    }
  }

  if (want.has('new-tab-unannounced')) {
    const NOTICE = /new tab|nova aba|pestaña nueva|nueva pestaña/i
    for (const el of document.querySelectorAll('a[target="_blank"]')) {
      if (ignored(el) || !visible(el)) continue
      const described = (el.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .filter(Boolean)
        .map((id) => document.getElementById(id)?.textContent ?? '')
        .join(' ')
      const said = `${el.getAttribute('aria-label') ?? ''} ${
        el.textContent ?? ''
      } ${el.getAttribute('title') ?? ''} ${described}`
      if (!NOTICE.test(said)) add('new-tab-unannounced', el, el.getAttribute('href') ?? '')
    }
  }

  if (want.has('external-glyph-same-tab')) {
    for (const glyph of document.querySelectorAll('.az-external-link')) {
      if (ignored(glyph) || !visible(glyph)) continue
      const owner = glyph.closest('a, button, [role="button"], [role="link"], [role="menuitem"]')
      if (!owner) continue
      if (owner.tagName === 'A' && owner.getAttribute('target') === '_blank') continue
      add(
        'external-glyph-same-tab',
        owner,
        owner.getAttribute('href') ?? owner.tagName.toLowerCase()
      )
    }
  }

  if (want.has('unisolated-value')) {
    const RTL_LETTER = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/
    const LEADS = /^[+\-\u2212$\u20AC\u00A3\u00A5#(]?\s*\d/
    const BARE = /^[\d.,\s]+$/
    const VALUE = /^[^A-Za-z]*\d[^A-Za-z]*(?:[A-Za-z]{1,4}[^A-Za-z]*)?$/
    const seen = new Set<Element>()
    for (const node of textNodes()) {
      const value = (node.nodeValue ?? '').trim()
      if (!/\d/.test(value) || RTL_LETTER.test(value) || BARE.test(value)) continue
      if (value.length > 24 || !VALUE.test(value) || !LEADS.test(value)) continue
      const parent = node.parentElement as Element
      if (seen.has(parent) || parent.closest('svg, pre, code, bdi, [dir="ltr"], [dir="auto"]'))
        continue
      seen.add(parent)
      if (getComputedStyle(parent).direction !== 'rtl' || !visible(parent)) continue
      const sentence = parent.closest('[data-slot="doc-prose"] :is(p, li)')
      if (sentence && /[A-Za-z]{3}/.test((sentence.textContent ?? '').replace(value, ''))) continue
      add(
        'unisolated-value',
        parent,
        value.slice(0, 40),
        `${parent.tagName.toLowerCase()} "${value.replace(/\d/g, '0').slice(0, 24)}"`
      )
    }
  }

  if (want.has('control-covers-text')) {
    const floating = controls.filter((el) => {
      for (
        let node: Element | null = el, depth = 0;
        node && depth < 3;
        node = node.parentElement, depth++
      )
        if (/absolute|fixed|sticky/.test(getComputedStyle(node).position)) return true
      return false
    })
    const rects: { rect: DOMRect; owner: Element }[] = []
    const clipOf = (owner: Element) => {
      const clip = {
        left: -Infinity,
        top: -Infinity,
        right: Infinity,
        bottom: Infinity
      }
      for (
        let node = owner.parentElement;
        node && node !== document.body;
        node = node.parentElement
      ) {
        const style = getComputedStyle(node)
        if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
          const box = node.getBoundingClientRect()
          clip.left = Math.max(clip.left, box.left)
          clip.top = Math.max(clip.top, box.top)
          clip.right = Math.min(clip.right, box.right)
          clip.bottom = Math.min(clip.bottom, box.bottom)
        }
        if (style.position === 'fixed') break
      }
      return clip
    }
    if (floating.length > 0)
      for (const node of textNodes()) {
        const owner = node.parentElement as Element
        if (owner.closest(CONTROLS)) continue
        const clip = clipOf(owner)
        const range = document.createRange()
        range.selectNodeContents(node)
        for (const rect of range.getClientRects()) {
          const left = Math.max(rect.left, clip.left)
          const top = Math.max(rect.top, clip.top)
          const right = Math.min(rect.right, clip.right)
          const bottom = Math.min(rect.bottom, clip.bottom)
          if (right - left > 2 && bottom - top > 2)
            rects.push({
              rect: new DOMRect(left, top, right - left, bottom - top),
              owner
            })
        }
      }
    const barOver = (el: Element, owner: Element, x: number, y: number) => {
      for (let node = el.parentElement; node && !node.contains(owner); node = node.parentElement) {
        const style = getComputedStyle(node)
        const box = node.getBoundingClientRect()
        if (
          /fixed|sticky/.test(style.position) &&
          /^rgb\(/.test(style.backgroundColor) &&
          x >= box.left &&
          x <= box.right &&
          y >= box.top &&
          y <= box.bottom
        )
          return true
      }
      return false
    }
    for (const el of floating) {
      const box = visible(el)
      if (!box) continue
      const covered = rects.find(({ rect, owner }) => {
        if (el.contains(owner) || owner.contains(el)) return false
        const left = Math.max(rect.left, box.left)
        const right = Math.min(rect.right, box.right)
        const top = Math.max(rect.top, box.top)
        const bottom = Math.min(rect.bottom, box.bottom)
        if (right - left < 4 || bottom - top < 4) return false
        const x = (left + right) / 2
        const y = (top + bottom) / 2
        const found = document.elementFromPoint(x, y)
        return found !== null && el.contains(found) && !barOver(el, owner, x, y)
      })
      if (covered) add('control-covers-text', el, `over "${text(covered.owner)}"`)
    }
  }

  if (want.has('broken-image')) {
    for (const img of document.querySelectorAll('img')) {
      if (ignored(img) || !img.complete || img.naturalWidth > 0 || !visible(img)) continue
      add(
        'broken-image',
        img,
        img.getAttribute('src') ?? '',
        `img "${img.getAttribute('alt') ?? ''}"`
      )
    }
  }

  if (want.has('clipped-text')) {
    const cutsText = (el: Element) => {
      const style = getComputedStyle(el)
      return (
        style.textOverflow === 'ellipsis' ||
        (style.webkitLineClamp !== 'none' && style.webkitLineClamp !== '')
      )
    }
    const clipBoxes = (from: Element) => {
      const boxes: DOMRect[] = []
      let scrollsX = false
      let scrollsY = false
      let fades = false
      for (
        let node: Element | null = from;
        node && node !== document.body;
        node = node.parentElement
      ) {
        if (cutsText(node)) return []
        const style = getComputedStyle(node)
        fades ||= style.maskImage !== 'none' && style.maskImage !== ''
        const clipX = !scrollsX && /hidden|clip/.test(style.overflowX)
        const clipY = !scrollsY && /hidden|clip/.test(style.overflowY)
        scrollsX ||= /auto|scroll/.test(style.overflowX)
        scrollsY ||= /auto|scroll/.test(style.overflowY)
        if ((clipX || clipY) && !fades) {
          const outer = node.getBoundingClientRect()
          if (outer.width < 3 || outer.height < 3) return []
          const html = node as HTMLElement
          boxes.push(
            new DOMRect(
              clipX ? outer.left + html.clientLeft : -1e6,
              clipY ? outer.top + html.clientTop : -1e6,
              clipX ? html.clientWidth : 2e6,
              clipY ? html.clientHeight : 2e6
            )
          )
        }
        if (scrollsX && scrollsY) break
      }
      return boxes
    }
    const seen = new Set<Element>()
    for (const node of textNodes()) {
      const parent = node.parentElement as Element
      if (seen.has(parent) || parent.closest('svg, script, style, noscript, template')) continue
      if (!visible(parent) || !parent.checkVisibility({ contentVisibilityAuto: true })) continue
      const boxes = clipBoxes(parent)
      if (boxes.length === 0) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const cut = [...range.getClientRects()]
        .filter((rect) => rect.width > 2 && rect.height > 2)
        .flatMap((rect) =>
          boxes.map((box) => {
            const inside =
              Math.min(rect.right, box.right) - Math.max(rect.left, box.left) > 0 &&
              Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top) > 0
            if (!inside) return 0
            const x = Math.max(0, box.left - rect.left) + Math.max(0, rect.right - box.right)
            const y = Math.max(0, box.top - rect.top) + Math.max(0, rect.bottom - box.bottom)
            const xCut = x > Math.max(2, rect.width * 0.15) ? x : 0
            const yCut = y > Math.max(3, rect.height * 0.2) ? y : 0
            return Math.max(xCut, yCut)
          })
        )
      const most = Math.max(0, ...cut)
      if (most === 0) continue
      seen.add(parent)
      add('clipped-text', parent, `${Math.round(most)}px cut`)
    }
  }

  recheck()
  return out
}
