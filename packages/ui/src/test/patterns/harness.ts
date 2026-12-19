import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type App, type Component, createSSRApp, nextTick } from 'vue'
import { renderToString, type SSRContext } from 'vue/server-renderer'

export type PatternRun = 'ltr' | 'rtl' | 'hydrated'

export const PATTERN_RUNS: PatternRun[] = ['ltr', 'rtl', 'hydrated']

export interface PatternContext {
  run: PatternRun
  dir: 'ltr' | 'rtl'
  container: HTMLElement
  inlineNext: 'ArrowRight' | 'ArrowLeft'
  inlinePrevious: 'ArrowRight' | 'ArrowLeft'
  fail: (rule: string, detail: string) => void
  press: (keys: string) => Promise<void>
  type: (text: string) => Promise<void>
}

export type PatternCheck<O> = (root: HTMLElement, ctx: PatternContext, options: O) => Promise<void>

export interface PatternFixtureOptions {
  root?: string
  open?: string
  known?: Record<string, string>
}

interface Mounted {
  container: HTMLElement
  unmount: () => void
}

const FRAMES = 2

export async function settle(frames = FRAMES): Promise<void> {
  await nextTick()
  for (let i = 0; i < frames; i++) {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  }
  await nextTick()
}

export async function waitFor<T>(
  probe: () => T | null | undefined | false,
  timeout = 1500
): Promise<T | null> {
  const start = performance.now()
  for (;;) {
    const value = probe()
    if (value) return value
    if (performance.now() - start > timeout) return null
    await new Promise((resolve) => setTimeout(resolve, 16))
  }
}

export function isVisible(el: Element | null | undefined): el is HTMLElement {
  if (!(el instanceof HTMLElement) || !el.isConnected) return false
  if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false
  const style = getComputedStyle(el)
  if (style.display === 'none' || style.visibility === 'hidden') return false
  return el.getClientRects().length > 0
}

export function describeElement(el: Element | null | undefined): string {
  if (!el) return 'nothing'
  if (el === document.body) return 'body'
  const role = el.getAttribute('role')
  const name = accessibleName(el).slice(0, 40)
  return `${el.tagName.toLowerCase()}${role ? `[role=${role}]` : ''}${name ? ` "${name}"` : ''}`
}

function idrefText(el: Element, attribute: string): string {
  const ids = el.getAttribute(attribute)?.trim().split(/\s+/) ?? []
  return ids
    .map((id) => el.ownerDocument.getElementById(id)?.textContent?.trim() ?? '')
    .join(' ')
    .trim()
}

export function accessibleName(el: Element): string {
  const labelledby = idrefText(el, 'aria-labelledby')
  if (labelledby) return labelledby
  const label = el.getAttribute('aria-label')?.trim()
  if (label) return label
  const labels = (el as HTMLButtonElement).labels
  if (
    labels &&
    labels.length &&
    !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)
  ) {
    const viaLabel = Array.from(labels)
      .map((l) => l.textContent?.trim() ?? '')
      .join(' ')
      .trim()
    if (viaLabel) return viaLabel
  }
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const viaLabel = Array.from(el.labels ?? [])
      .map((l) => l.textContent?.trim() ?? '')
      .join(' ')
      .trim()
    if (viaLabel) return viaLabel
    return el.getAttribute('title')?.trim() ?? ''
  }
  return (
    (el.textContent ?? '').replace(/\s+/g, ' ').trim() || el.getAttribute('title')?.trim() || ''
  )
}

export function accessibleDescription(el: Element): string {
  return idrefText(el, 'aria-describedby') || el.getAttribute('aria-description')?.trim() || ''
}

export function isDisabled(el: Element): boolean {
  return (
    el.getAttribute('aria-disabled') === 'true' ||
    (el as HTMLButtonElement).disabled === true ||
    el.hasAttribute('data-disabled')
  )
}

export function idref(el: Element, attribute: string): HTMLElement | null {
  const id = el.getAttribute(attribute)?.trim().split(/\s+/)[0]
  return id ? el.ownerDocument.getElementById(id) : null
}

export function active(): Element | null {
  return document.activeElement
}

export function activeDescendant(): HTMLElement | null {
  const focused = document.activeElement
  if (!focused) return null
  return idref(focused, 'aria-activedescendant')
}

const TABBABLE =
  'a[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable="true"]'

export function tabbables(root: Element): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (el) => el.tabIndex >= 0 && !(el as HTMLButtonElement).disabled && isVisible(el)
  )
}

function host(dir: 'ltr' | 'rtl'): HTMLElement {
  const container = document.createElement('div')
  container.setAttribute('dir', dir)
  container.setAttribute('lang', dir === 'rtl' ? 'ar' : 'en')
  container.setAttribute('data-pattern-host', '')
  document.body.appendChild(container)
  const after = document.createElement('button')
  after.type = 'button'
  after.textContent = 'After the fixture'
  after.setAttribute('data-pattern-after', '')
  after.style.cssText =
    'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'
  container.after(after)
  return container
}

function removeHost(container: HTMLElement): void {
  if (container.nextElementSibling?.hasAttribute('data-pattern-after')) {
    container.nextElementSibling.remove()
  }
  container.remove()
}

async function mountClient(fixture: Component, dir: 'ltr' | 'rtl'): Promise<Mounted> {
  const container = host(dir)
  const view = render(fixture, { container })
  await settle()
  return {
    container,
    unmount: () => {
      view.unmount()
      removeHost(container)
    }
  }
}

async function mountHydrated(fixture: Component): Promise<Mounted> {
  const ctx: SSRContext = {}
  const html = await renderToString(createSSRApp(fixture), ctx)
  const container = host('ltr')
  container.innerHTML = html
  const teleported: Node[] = []
  for (const [to, markup] of Object.entries(ctx.teleports ?? {})) {
    const target = document.querySelector(to) as (Element & { _lpa?: Node | null }) | null
    if (!target) continue
    const parsed = document.createElement('template')
    parsed.innerHTML = markup
    teleported.push(...Array.from(parsed.content.childNodes))
    target._lpa = null
    target.prepend(parsed.content)
  }
  const app: App = createSSRApp(fixture)
  app.config.warnHandler = () => {}
  app.mount(container)
  await settle()
  return {
    container,
    unmount: () => {
      app.unmount()
      removeHost(container)
      for (const node of teleported) node.parentNode?.removeChild(node)
    }
  }
}

export async function runPattern<O>(
  pattern: string,
  check: PatternCheck<O>,
  fixture: Component,
  run: PatternRun,
  options: O & PatternFixtureOptions,
  defaultRoot: string
): Promise<string[]> {
  const dir = run === 'rtl' ? 'rtl' : 'ltr'
  const previousDir = document.documentElement.getAttribute('dir')
  if (dir === 'rtl') document.documentElement.setAttribute('dir', 'rtl')
  const mounted =
    run === 'hydrated' ? await mountHydrated(fixture) : await mountClient(fixture, dir)
  const failures: string[] = []
  const ctx: PatternContext = {
    run,
    dir,
    container: mounted.container,
    inlineNext: dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight',
    inlinePrevious: dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft',
    fail: (rule, detail) => {
      if (!failures.some((f) => f.startsWith(`${rule}:`))) failures.push(`${rule}: ${detail}`)
    },
    press: async (keys) => {
      await userEvent.keyboard(keys)
      await settle()
    },
    type: async (text) => {
      await userEvent.keyboard(text.replace(/[{[]/g, (c) => c + c))
      await settle()
    }
  }
  try {
    const selector = options.root ?? defaultRoot
    const scope: Document | HTMLElement = options.open ? document : mounted.container
    if (options.open) {
      const opener = mounted.container.querySelector<HTMLElement>(options.open)
      opener?.focus()
      await ctx.press('{Enter}')
    }
    const root = await waitFor(() =>
      selector === ':container'
        ? mounted.container
        : Array.from(scope.querySelectorAll<HTMLElement>(selector)).find(isVisible)
    )
    if (!root) ctx.fail(`${pattern}-root`, `no element matches ${selector}`)
    else await check(root, ctx, options)
  } finally {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    await userEvent.keyboard('{Escape}').catch(() => {})
    mounted.unmount()
    if (previousDir === null) document.documentElement.removeAttribute('dir')
    else document.documentElement.setAttribute('dir', previousDir)
    await settle(1)
  }
  return failures
}

export function definePattern<O>(pattern: string, defaultRoot: string, check: PatternCheck<O>) {
  const describePattern = (
    fixture: Component,
    options: O & PatternFixtureOptions = {} as O & PatternFixtureOptions
  ): void => {
    const file = ((fixture as { __file?: string }).__file ?? '').split('/').slice(-2).join('/')
    describe(`follows the WAI-ARIA ${pattern} pattern${file ? ` (${file})` : ''}`, () => {
      it.each(PATTERN_RUNS)('%s', async (run) => {
        const failures = await runPattern(pattern, check, fixture, run, options, defaultRoot)
        const known = options.known ?? {}
        const unexpected = failures.filter((f) => !(f.split(':')[0] in known))
        expect(unexpected, unexpected.join('\n')).toEqual([])
      })
    })
  }
  return Object.assign(describePattern, {
    run: (
      fixture: Component,
      run: PatternRun,
      options: O & PatternFixtureOptions = {} as O & PatternFixtureOptions
    ): Promise<string[]> => runPattern(pattern, check, fixture, run, options, defaultRoot)
  })
}
