import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const ROUTE_RULE = 'azion-ui-route'

export const WAIVERS_FILE = 'azion-ui.waivers.json'

const RAW_CODE = '^[a-z]+(_[a-z0-9]+)+$'

function routeVisible(el) {
  if (el.closest('[hidden],[inert],[aria-hidden="true"]')) return false
  const box = el.getBoundingClientRect()
  return box.width > 0 && box.height > 0
}

function routeText(el) {
  return (el.textContent || '').replace(/\s+/g, ' ').trim()
}

function routeLabelOf(el) {
  const own = el.getAttribute('aria-label')
  if (own) return own.trim()
  const ids = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean)
  const named = ids.map((id) => document.getElementById(id)).filter(Boolean)
  if (named.length) return named.map(routeText).join(' ')
  return [...(el.labels || [])].map(routeText).join(' ')
}

function routeTextareas() {
  return [...document.querySelectorAll('textarea')].filter(routeVisible).map((el) => ({
    label: routeLabelOf(el),
    json: /^\s*[[{]/.test(el.value || '') || /json/i.test(el.getAttribute('placeholder') || '')
  }))
}

function routeOptions() {
  return [...document.querySelectorAll('option, [role="option"]')]
    .map((el) => ({
      text: routeText(el),
      value: el.getAttribute('value') ?? el.getAttribute('data-value') ?? routeText(el)
    }))
    .filter((o) => o.text && o.text === o.value && o.text.includes('_'))
    .map((o) => o.text)
}

function routeColumns() {
  return [...document.querySelectorAll('table')].filter(routeVisible).flatMap((table) => {
    const heads = [...table.querySelectorAll('thead th')].map(routeText)
    const rows = [...table.querySelectorAll('tbody tr')].map((tr) =>
      [...tr.querySelectorAll('td, th')].map(routeText)
    )
    return heads.map((head, index) => ({ head, cells: rows.map((row) => row[index] ?? '') }))
  })
}

function routeRail() {
  const rail = [
    ...document.querySelectorAll('[data-testid="sidebar"], [data-testid$="__navigation"]')
  ].find(routeVisible)
  if (!rail) return null
  return [...rail.querySelectorAll('a[href]')].map((a) => new URL(a.href).pathname)
}

function routeBreadcrumbs() {
  return [...document.querySelectorAll('[data-testid="breadcrumb"], nav[aria-label*="readcrumb"]')]
    .filter(routeVisible)
    .map((nav) => nav.querySelectorAll('li').length || nav.querySelectorAll('a').length)
}

function routeCreates() {
  return [...document.querySelectorAll('button, a[href], [role="button"]')]
    .filter(routeVisible)
    .map(routeText)
    .filter((text) => /^create\b/i.test(text))
}

export function collectRoute() {
  return {
    url: location.href,
    lang: document.documentElement.getAttribute('lang') || '',
    active: document.activeElement ? document.activeElement.tagName : 'BODY',
    blocks: [...document.querySelectorAll('[data-block]')].map((el) => el.dataset.block),
    statusCode: Boolean(document.querySelector('[data-slot="status-code"]')),
    rail: routeRail(),
    breadcrumbs: routeBreadcrumbs(),
    creates: routeCreates(),
    textareas: routeTextareas(),
    options: routeOptions(),
    columns: routeColumns()
  }
}

const BROWSER_FUNCTIONS = [
  routeVisible,
  routeText,
  routeLabelOf,
  routeTextareas,
  routeOptions,
  routeColumns,
  routeRail,
  routeBreadcrumbs,
  routeCreates,
  collectRoute
]

export const COLLECT_ROUTE_SCRIPT = `(() => {\n${BROWSER_FUNCTIONS.map(String).join('\n')}\nreturn collectRoute()\n})()`

export const UNKNOWN_PATH = '/__azion-ui-check-unknown-route__'

/** @returns {Record<string, string>} */
export function readWaivers(projectDir) {
  const path = join(projectDir, WAIVERS_FILE)
  if (!existsSync(path)) return {}
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8'))
    return parsed && typeof parsed.routes === 'object' && parsed.routes ? parsed.routes : {}
  } catch {
    return {}
  }
}

const pathOf = (url) => {
  try {
    const parsed = new URL(url)
    return parsed.hash.startsWith('#/') ? parsed.hash.slice(1).split('?')[0] : parsed.pathname
  } catch {
    return url
  }
}

export { RAW_CODE, pathOf as routePathOf }
