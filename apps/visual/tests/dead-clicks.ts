import type { Page } from '@playwright/test'

export type DeadClick = { control: string; reason: string }

const MARK = 'data-dead-click'

const CLOSING = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'

const SHELL = 'body > * nav, header[data-testid], [data-testid^="console-layout__header"]'

export type Area = 'page' | 'shell' | 'dialog'

function list({ mark, shell, area }: { mark: string; shell: string; area: Area }): string[] {
  const CONTROLS = 'button, a[href], [role="button"], [role="switch"], [role="checkbox"]'
  const DONE =
    '[disabled], [aria-disabled="true"], [aria-readonly="true"], [aria-current]:not([aria-current="false"]), [aria-selected="true"], [role="radio"][aria-checked="true"], [aria-pressed="true"], [data-state="active"]'
  const REPEATS = 2
  const clipped = (element: Element) => {
    for (let node = element.parentElement; node; node = node.parentElement)
      if (node.clientWidth <= 1 && getComputedStyle(node).overflow !== 'visible') return true
    return false
  }
  const seen = new Map<string, number>()
  const out: string[] = []
  for (const control of Array.from(document.querySelectorAll(CONTROLS))) {
    control.removeAttribute(mark)
    if (!control.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    if (control.closest('[inert], [aria-hidden="true"], [data-demo-bar]')) continue
    if (control.matches(DONE)) continue
    if (area === 'dialog' && !control.closest('[role="dialog"]')) continue
    if (area !== 'dialog' && Boolean(control.closest(shell)) !== (area === 'shell')) continue
    if (control instanceof HTMLAnchorElement) {
      if (control.target === '_blank' || control.origin !== location.origin) continue
      if (control.pathname === location.pathname && control.search === location.search) continue
    }
    const box = control.getBoundingClientRect()
    if (box.width < 4 || box.height < 4 || clipped(control)) continue
    const label = (control.getAttribute('aria-label') ?? control.textContent ?? '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 60)
    const tag = control.tagName.toLowerCase()
    const row = control.closest('[role="row"], tr')
    if (row?.parentElement) {
      const column = Array.from(row.querySelectorAll(CONTROLS)).indexOf(control)
      const kind = `${tag}|${column}|${control.getAttribute('data-testid')}`
      const rows = seen.get(kind) ?? 0
      seen.set(kind, rows + 1)
      if (rows >= REPEATS) continue
    }
    const name = `${tag} "${label}"`
    const count = seen.get(name) ?? 0
    seen.set(name, count + 1)
    const key = count ? `${name} #${count + 1}` : name
    control.setAttribute(mark, key)
    out.push(key)
  }
  return out
}

function watch(mark: string) {
  type Watched = Window & { deadClick?: { effects: number; observer: MutationObserver } }
  const host = window as Watched
  host.deadClick?.observer.disconnect()
  const IGNORED = new Set([
    'class',
    'style',
    mark,
    'aria-describedby',
    'data-focused',
    'data-hovered'
  ])
  const tooltip = (node: Node) =>
    node instanceof Element &&
    (node.matches('[role="tooltip"]') || Boolean(node.querySelector('[role="tooltip"]')))
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes' && IGNORED.has(record.attributeName ?? '')) continue
      const nodes = [...record.addedNodes, ...record.removedNodes]
      if (nodes.length && nodes.every(tooltip)) continue
      state.effects += 1
    }
  })
  const state = { effects: 0, observer }
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData: true
  })
  const effect = () => {
    state.effects += 1
  }
  window.addEventListener('scroll', effect, { capture: true, once: true })
  window.addEventListener('beforeunload', effect, { once: true })
  window.addEventListener('hashchange', effect, { once: true })
  const focused = document.activeElement
  document.addEventListener(
    'focusin',
    (event) => {
      const target = event.target as Element
      if (target !== focused && !target.hasAttribute(`${mark}-now`)) effect()
    },
    { capture: true }
  )
  host.deadClick = state
}

const NO_EFFECT: Record<string, string> = {
  'button "Decrement"': 'the number is at its minimum',
  'button "New chat"': 'the page is already an empty chat'
}

const expected = (name: string) => Boolean(NO_EFFECT[name.replace(/ #\d+$/, '')])

const HOLD = `[${MARK}-now]`

async function land(page: Page, name: string, relist: () => Promise<string[]>) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const found = await page
      .locator(`[${MARK}=${JSON.stringify(name)}]`)
      .evaluate(
        (element, mark) => {
          for (const held of Array.from(document.querySelectorAll(`[${mark}-now]`)))
            held.removeAttribute(`${mark}-now`)
          element.scrollIntoView({ block: 'center', inline: 'nearest' })
          element.setAttribute(`${mark}-now`, '')
          return true
        },
        MARK,
        { timeout: 1500 }
      )
      .catch(() => false)
    if (found) return true
    await relist()
  }
  return false
}

const hit = (page: Page) =>
  page
    .locator(HOLD)
    .click({ timeout: 4000 })
    .then(() => '')
    .catch((error: Error) => /<[^>]+>.*intercepts/.exec(error.message)?.[0] ?? 'it never lands')

export type Part = { index: number; of: number }

export async function findDeadClicks(
  page: Page,
  open: () => Promise<void>,
  area: Area = 'page',
  part: Part = { index: 0, of: 1 }
): Promise<{ clicked: string[]; dead: DeadClick[] }> {
  const relist = () =>
    page.evaluate(list, { mark: MARK, shell: SHELL, area }).catch((): string[] => [])
  await open()
  const address = page.url()
  const controls = (await relist()).filter((_, at) => at % part.of === part.index)
  const dead: DeadClick[] = []
  const clicked: string[] = []
  let outside = 0
  page.on('popup', (popup) => {
    outside += 1
    void popup.close()
  })
  page.on('download', () => (outside += 1))
  page.on('filechooser', () => (outside += 1))
  let fresh = true
  for (const name of controls) {
    if (!fresh) {
      if (page.url() === address) await page.keyboard.press('Escape')
      const names = await relist()
      const covered =
        area === 'dialog' ||
        (await page
          .locator(CLOSING)
          .count()
          .catch(() => 1))
      if (page.url() !== address || covered || !names.includes(name)) {
        await open()
        await relist()
      }
    }
    fresh = false
    if (!(await land(page, name, relist))) continue
    const before = outside
    await page.evaluate(watch, MARK)
    let refused = await hit(page)
    if (refused) {
      await open()
      await relist()
      if (!(await land(page, name, relist))) continue
      await page.evaluate(watch, MARK)
      refused = await hit(page)
      if (refused && !(await relist()).includes(name)) continue
    }
    clicked.push(name)
    const works = await page
      .waitForFunction(
        (from) => {
          const state = (window as Window & { deadClick?: { effects: number } }).deadClick
          return location.href !== from || !state || state.effects > 0
        },
        address,
        { timeout: refused ? 1 : 1500, polling: 50 }
      )
      .then(() => true)
      .catch(() => page.url() !== address)
    if (refused && !works)
      dead.push({ control: name, reason: `the click does not reach it: ${refused}` })
    else if (!works && outside === before && !expected(name))
      dead.push({ control: name, reason: 'nothing changes' })
  }
  return { clicked, dead }
}
