import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { PACKAGE_NAME } from './source.js'

export const PAGE_ACTIONS = ['goto', 'click', 'type', 'press', 'select', 'open', 'close', 'expect']

const OVERLAY_SELECTOR =
  '[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[role=tooltip],dialog[open]'

const OPTION_ROLES = ['option', 'menuitemradio', 'menuitem', 'menuitemcheckbox', 'radio', 'tab']

const firstLine = (error) => String(error?.message || error).split('\n')[0]

export function tokenizeStep(text) {
  const tokens = []
  const source = String(text ?? '').trim()
  let i = 0
  while (i < source.length) {
    const ch = source[i]
    if (/\s/.test(ch)) {
      i += 1
      continue
    }
    if (ch === '"' || ch === "'") {
      let value = ''
      let j = i + 1
      while (j < source.length && source[j] !== ch) {
        if (source[j] === '\\' && j + 1 < source.length) j += 1
        value += source[j]
        j += 1
      }
      if (j >= source.length) throw new Error(`unclosed quote in step: ${source}`)
      tokens.push({ value, quoted: true })
      i = j + 1
      continue
    }
    if (ch === '/') {
      const end = source.slice(i + 1).search(/(?<!\\)\/[a-z]*(\s|$)/)
      if (end >= 0) {
        const close = i + 1 + end
        const flags = source.slice(close + 1).match(/^[a-z]*/)[0]
        tokens.push({ value: source.slice(i, close + 1 + flags.length), regex: true })
        i = close + 1 + flags.length
        continue
      }
    }
    let j = i
    while (j < source.length && !/\s/.test(source[j])) j += 1
    tokens.push({ value: source.slice(i, j) })
    i = j
  }
  return tokens
}

function nameOf(token) {
  if (!token) return undefined
  if (token.regex) {
    const m = token.value.match(/^\/(.*)\/([a-z]*)$/)
    return { source: m[1], flags: m[2] }
  }
  return token.value
}

const isTextTarget = (token) => token && !token.quoted && !token.regex && token.value === 'text'

export function parseStep(input) {
  if (input && typeof input === 'object') return validateStep({ ...input })
  const tokens = tokenizeStep(input)
  if (!tokens.length) throw new Error('empty step')
  const [head, ...rest] = tokens
  const action = head.value.toLowerCase()
  const arg = (n) => rest[n]
  const needTarget = () => {
    if (!arg(0) || arg(0).quoted || arg(0).regex)
      throw new Error(`"${action}" needs a role and a name, as in: ${action} button "Save"`)
    if (!arg(1)) throw new Error(`"${action} ${arg(0).value}" needs a name in quotes`)
    return { role: arg(0).value, name: nameOf(arg(1)) }
  }
  switch (action) {
    case 'goto':
      if (!arg(0)) throw new Error('"goto" needs a URL or a path')
      return validateStep({ action, url: arg(0).value })
    case 'click':
    case 'open':
      return validateStep({ action, ...needTarget() })
    case 'type':
    case 'fill': {
      const target = needTarget()
      if (!arg(2))
        throw new Error(`"type" needs the text to type, as in: type textbox "Name" "shop-api"`)
      return validateStep({ action: 'type', ...target, text: arg(2).value })
    }
    case 'select': {
      const target = needTarget()
      if (!arg(2))
        throw new Error(`"select" needs the option, as in: select combobox "Region" "Europe"`)
      return validateStep({ action, ...target, option: nameOf(arg(2)) })
    }
    case 'press':
      if (rest.length === 1) return validateStep({ action, key: arg(0).value })
      if (rest.length === 3) return validateStep({ action, ...needTarget(), key: arg(2).value })
      throw new Error(
        '"press" takes a key, or a role, a name and a key: press textbox "Prompt" Enter'
      )
    case 'close':
      return validateStep({ action })
    case 'expect': {
      const absent = arg(0) && !arg(0).quoted && !arg(0).regex && arg(0).value === 'no'
      if (absent) rest.shift()
      const flag = absent ? { absent: true } : {}
      if (isTextTarget(arg(0))) {
        if (!arg(1)) throw new Error('"expect text" needs the text in quotes')
        return validateStep({ action, ...flag, text: nameOf(arg(1)) })
      }
      return validateStep({ action, ...flag, ...needTarget() })
    }
    default:
      throw new Error(`unknown action "${head.value}"; use one of ${PAGE_ACTIONS.join(', ')}`)
  }
}

function validateStep(step) {
  if (!PAGE_ACTIONS.includes(step.action)) {
    throw new Error(`unknown action "${step.action}"; use one of ${PAGE_ACTIONS.join(', ')}`)
  }
  return step
}

const quote = (value) => {
  if (value && typeof value === 'object') return `/${value.source}/${value.flags ?? ''}`
  return JSON.stringify(String(value))
}

export function formatStep(step) {
  const target = step.role ? `${step.role} ${quote(step.name)}` : ''
  switch (step.action) {
    case 'goto':
      return `goto ${step.url}`
    case 'type':
      return `type ${target} ${quote(step.text)}`
    case 'select':
      return `select ${target} ${quote(step.option)}`
    case 'press':
      return target ? `press ${target} ${step.key}` : `press ${step.key}`
    case 'close':
      return 'close'
    case 'expect': {
      const no = step.absent ? 'no ' : ''
      return step.role ? `expect ${no}${target}` : `expect ${no}text ${quote(step.text)}`
    }
    default:
      return `${step.action} ${target}`
  }
}

const matcher = (name) =>
  name && typeof name === 'object' ? new RegExp(name.source, name.flags ?? '') : name

function locate(page, role, name) {
  const value = matcher(name)
  return page
    .getByRole(role, { name: value, exact: typeof value === 'string' })
    .filter({ visible: true })
}

async function waitFirst(locator, timeout) {
  const first = locator.first()
  await first.waitFor({ state: 'visible', timeout })
  return { element: first, matches: await locator.count() }
}

async function visibleOverlays(page) {
  return page.locator(OVERLAY_SELECTOR).filter({ visible: true }).count()
}

async function pickOption(page, option, timeout) {
  const value = matcher(option)
  const tries = typeof value === 'string' ? [true, false] : [false]
  const until = Date.now() + timeout
  while (Date.now() < until) {
    for (const exact of tries) {
      for (const role of OPTION_ROLES) {
        const candidate = page.getByRole(role, { name: value, exact }).filter({ visible: true })
        if (await candidate.count()) {
          await candidate.first().click({ timeout })
          return
        }
      }
    }
    await page.waitForTimeout(100)
  }
  throw new Error(`no visible option named ${quote(option)} after opening the control`)
}

export async function runStep(page, step, { timeout = 5000, baseUrl } = {}) {
  switch (step.action) {
    case 'goto': {
      const url = baseUrl ? new URL(step.url, baseUrl).href : step.url
      await page.goto(url, { waitUntil: 'networkidle', timeout: timeout * 6 })
      return {}
    }
    case 'click': {
      const { element, matches } = await waitFirst(locate(page, step.role, step.name), timeout)
      await element.click({ timeout })
      return { matches }
    }
    case 'open': {
      const before = await visibleOverlays(page)
      const { element, matches } = await waitFirst(locate(page, step.role, step.name), timeout)
      await element.click({ timeout })
      const until = Date.now() + timeout
      while (Date.now() < until) {
        const expanded = await element.getAttribute('aria-expanded').catch(() => null)
        if (expanded === 'true' || (await visibleOverlays(page)) > before) return { matches }
        await page.waitForTimeout(50)
      }
      throw new Error(`${quote(step.name)} opened nothing (no aria-expanded, no new overlay)`)
    }
    case 'type': {
      const { element, matches } = await waitFirst(locate(page, step.role, step.name), timeout)
      await element.fill(step.text, { timeout })
      return { matches }
    }
    case 'select': {
      const { element, matches } = await waitFirst(locate(page, step.role, step.name), timeout)
      const tag = await element.evaluate((el) => el.tagName)
      if (tag === 'SELECT') {
        const value = matcher(step.option)
        const labels = await element.evaluate((el) => [...el.options].map((o) => o.label))
        const label =
          typeof value === 'string' ? value : labels.find((candidate) => value.test(candidate))
        if (label === undefined) throw new Error(`no option matches ${quote(step.option)}`)
        await element.selectOption({ label }, { timeout })
      } else if (tag === 'INPUT' && typeof step.option === 'string') {
        await element.fill(step.option, { timeout })
        await pickOption(page, step.option, timeout)
      } else {
        await element.click({ timeout })
        await pickOption(page, step.option, timeout)
      }
      return { matches }
    }
    case 'press': {
      if (!step.role) {
        await page.keyboard.press(step.key)
        return {}
      }
      const { element, matches } = await waitFirst(locate(page, step.role, step.name), timeout)
      await element.press(step.key, { timeout })
      return { matches }
    }
    case 'close': {
      const before = await visibleOverlays(page)
      if (!before) throw new Error('no overlay is open')
      await page.keyboard.press('Escape')
      const until = Date.now() + timeout
      while (Date.now() < until) {
        if ((await visibleOverlays(page)) < before) return {}
        await page.waitForTimeout(50)
      }
      throw new Error('Escape did not close the open overlay')
    }
    case 'expect': {
      const target = step.role
        ? locate(page, step.role, step.name)
        : page.getByText(matcher(step.text), { exact: false }).filter({ visible: true })
      if (!step.absent) {
        const { matches } = await waitFirst(target, timeout)
        return { matches }
      }
      const until = Date.now() + timeout
      while ((await target.count()) > 0) {
        if (Date.now() > until) throw new Error(`still visible after ${timeout} ms`)
        await page.waitForTimeout(50)
      }
      return {}
    }
    default:
      throw new Error(`unknown action "${step.action}"`)
  }
}

export async function snapshotPage(page) {
  return page.locator('body').ariaSnapshot({ timeout: 10000 })
}

export async function runSteps(page, inputs, options = {}) {
  const results = []
  for (const input of inputs) {
    let step
    try {
      step = parseStep(input)
    } catch (error) {
      results.push({ step: String(input), ok: false, error: firstLine(error) })
      break
    }
    try {
      const { matches } = await runStep(page, step, options)
      results.push({ step: formatStep(step), ok: true, ...(matches > 1 ? { matches } : {}) })
    } catch (error) {
      results.push({ step: formatStep(step), ok: false, error: firstLine(error) })
      break
    }
  }
  return results
}

export async function loadChromium(projectDir) {
  for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
    try {
      const require = createRequire(join(projectDir, 'package.json'))
      const mod = await import(pathToFileURL(require.resolve(name)).href)
      const chromium = mod.chromium ?? mod.default?.chromium
      if (chromium) return chromium
    } catch {}
  }
  return null
}

export const NO_PLAYWRIGHT_MESSAGE =
  `page drives a browser and needs Playwright in this project: install it with ` +
  `\`npm i -D playwright && npx playwright install chromium\`, then run \`npx ${PACKAGE_NAME} ` +
  `page <url>\` again.`

export async function operatePage(
  projectDir,
  url,
  steps = [],
  { chromium, width = 1280, height = 900, timeout = 5000, colorScheme } = {}
) {
  const result = { ok: false, url, title: '', steps: [], snapshot: '', errors: [] }
  const engine = chromium ?? (await loadChromium(projectDir))
  if (!engine) {
    result.error = NO_PLAYWRIGHT_MESSAGE
    return result
  }
  let browser
  try {
    browser = await engine.launch()
  } catch (error) {
    result.error = `Chromium did not start (${firstLine(error)}): run \`npx playwright install chromium\`.`
    return result
  }
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      ...(colorScheme ? { colorScheme } : {})
    })
    page.on('pageerror', (error) => result.errors.push(firstLine(error)))
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: timeout * 6 })
    } catch (error) {
      result.error = `could not open ${url}: ${firstLine(error)}`
      return result
    }
    result.steps = await runSteps(page, steps, { timeout, baseUrl: url })
    result.url = page.url()
    result.title = await page.title()
    result.snapshot = await snapshotPage(page).catch(
      (error) => `(no snapshot: ${firstLine(error)})`
    )
    result.ok = result.steps.every((s) => s.ok) && !result.errors.length
    return result
  } finally {
    await browser.close()
  }
}

export function formatPageResult(result) {
  const lines = []
  for (const s of result.steps) {
    const extra = s.ok
      ? s.matches
        ? ` (${s.matches} matches, used the first)`
        : ''
      : `: ${s.error}`
    lines.push(`${s.ok ? 'ok  ' : 'FAIL'} ${s.step}${extra}`)
  }
  if (result.error) lines.push(`FAIL ${result.error}`)
  for (const e of result.errors ?? []) lines.push(`FAIL page error: ${e}`)
  if (result.snapshot) {
    if (lines.length) lines.push('')
    lines.push(`page: ${result.url}${result.title ? ` (${result.title})` : ''}`, result.snapshot)
  }
  return lines.join('\n')
}

export const PAGE_HELP = `Usage: npx ${PACKAGE_NAME} page <url> [step...] [--json] [--width <px>] [--timeout <ms>]

Opens <url> in Chromium (this project's Playwright), runs the steps in order and prints the
page's accessibility tree (role, name, state, text). Exits 1 when a step fails.

Steps (a role is an ARIA role; a name is the accessible name in quotes, or /a regex/):
  click <role> "<name>"                 click button "Save"
  type <role> "<name>" "<text>"         type textbox "Name" "shop-api"
  press <key>                           press Escape
  press <role> "<name>" <key>           press textbox "Prompt" Enter
  select <role> "<name>" "<option>"     select combobox "Region" "Europe"
  open <role> "<name>"                  open button "Account menu"
  close                                 close the open dialog, menu or listbox with Escape
  expect <role> "<name>"                expect heading "shop-api"
  expect text "<text>"                  expect text "was created"
  expect no <role> "<name>"             expect no link "resource-01"
  expect no text "<text>"               expect no text "This field is required."
  goto <url-or-path>                    goto /resources/new
`

export async function runPageCommand(projectDir, parsed, { out, err, chromium } = {}) {
  const [url, ...steps] = parsed.args
  if (!url) {
    err(`page needs a URL.\n\n${PAGE_HELP}`)
    return 1
  }
  const width = parsed.width ? Number(parsed.width) : 1280
  const timeout = parsed.timeout ? Number(parsed.timeout) : 5000
  if (!Number.isInteger(width) || width < 200) {
    err('--width must be a whole number of pixels, 200 or more.\n')
    return 1
  }
  if (!Number.isInteger(timeout) || timeout < 100) {
    err('--timeout must be a whole number of milliseconds, 100 or more.\n')
    return 1
  }
  const result = await operatePage(projectDir, url, steps, {
    chromium,
    width,
    height: width < 600 ? 844 : 900,
    timeout
  })
  out(`${parsed.json ? JSON.stringify(result, null, 2) : formatPageResult(result)}\n`)
  return result.ok ? 0 : 1
}
