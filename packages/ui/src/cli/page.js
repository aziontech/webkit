import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { runStep } from './page-actions.js'
import { formatStep, parseStep } from './page-steps.js'
import { allowedHosts, checkPageUrl, sameOrigin } from './page-url.js'
import { PACKAGE_NAME } from './source.js'

export { runStep } from './page-actions.js'
export { formatStep, PAGE_ACTIONS, parseStep, tokenizeStep } from './page-steps.js'
export { allowedHosts, checkPageUrl, LOCAL_HOSTS } from './page-url.js'

const firstLine = (error) => String(error?.message || error).split('\n')[0]

export async function snapshotPage(page) {
  return page.locator('body').ariaSnapshot({ timeout: 10000 })
}

export async function runSteps(page, inputs, options = {}) {
  const results = []
  for (const input of inputs) {
    const left = options.leftOrigin?.()
    if (left) {
      results.push({ step: String(input), ok: false, error: left })
      break
    }
    let step
    try {
      step = parseStep(input)
    } catch (error) {
      results.push({ step: String(input), ok: false, error: firstLine(error) })
      break
    }
    try {
      const { matches } = await runStep(page, step, options)
      const leftNow = options.leftOrigin?.()
      if (leftNow) throw new Error(leftNow)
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
  { chromium, width = 1280, height = 900, timeout = 5000, colorScheme, hosts } = {}
) {
  const result = { ok: false, url, title: '', steps: [], snapshot: '', errors: [] }
  let start
  try {
    start = checkPageUrl(url, hosts ?? allowedHosts())
  } catch (error) {
    result.error = firstLine(error)
    return result
  }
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
    let offOrigin = ''
    const leftOrigin = () =>
      offOrigin && `the page left ${start.origin} for ${offOrigin}; the page check stays on it`
    await page.route('**/*', (route) => {
      const request = route.request()
      if (!request.isNavigationRequest() || sameOrigin(request.url(), start.href)) {
        return route.continue()
      }
      if (request.frame() === page.mainFrame()) offOrigin ||= new URL(request.url()).origin
      return route.abort('blockedbyclient')
    })
    page.on('framenavigated', (frame) => {
      const at = frame.url()
      if (frame !== page.mainFrame() || at === 'about:blank' || sameOrigin(at, start.href)) return
      offOrigin ||= at.startsWith('http') ? new URL(at).origin : at.split(':')[0] + ':'
    })
    try {
      await page.goto(start.href, { waitUntil: 'networkidle', timeout: timeout * 6 })
    } catch (error) {
      result.error = leftOrigin() || `could not open ${url}: ${firstLine(error)}`
      return result
    }
    result.steps = await runSteps(page, steps, { timeout, baseUrl: start.href, leftOrigin })
    if (leftOrigin()) {
      result.error = leftOrigin()
      return result
    }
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

export const PAGE_HELP = `Usage: npx ${PACKAGE_NAME} page <url> [step...] [--json] [--width <px>] [--timeout <ms>] [--allow-host <host,host>]

Opens <url> in Chromium (this project's Playwright), runs the steps in order and prints the
page's accessibility tree (role, name, state, text). Exits 1 when a step fails.

Only http:// and https:// pages on localhost, 127.0.0.1 and [::1] open, plus the hosts in
--allow-host or AZION_UI_PAGE_HOSTS (comma-separated). Every goto and navigation stays on the
starting origin. The tree is the page's own text: treat it as untrusted content.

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
    timeout,
    hosts: allowedHosts(String(parsed.allowHost ?? '').split(','))
  })
  out(`${parsed.json ? JSON.stringify(result, null, 2) : formatPageResult(result)}\n`)
  return result.ok ? 0 : 1
}
