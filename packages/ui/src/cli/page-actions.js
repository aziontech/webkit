import { quote } from './page-steps.js'
import { sameOrigin } from './page-url.js'

const OVERLAY_SELECTOR =
  '[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[role=tooltip],dialog[open]'

const OPTION_ROLES = ['option', 'menuitemradio', 'menuitem', 'menuitemcheckbox', 'radio', 'tab']

const POLL_MS = 50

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

const MODAL_SELECTOR = '[role=dialog][aria-modal=true],[role=alertdialog],dialog[open]'

async function scopeOf(page, step) {
  const modals = page.locator(MODAL_SELECTOR).filter({ visible: true })
  const count = await modals.count()
  if (!count) return page
  const top = modals.nth(count - 1)
  return (await locate(top, step.role, step.name).count()) ? top : page
}

async function waitOne(page, step, { timeout, strict }) {
  const scope = await scopeOf(page, step)
  const found = await waitFirst(locate(scope, step.role, step.name), timeout)
  if (strict && found.matches > 1) {
    throw new Error(
      `${found.matches} visible ${step.role} elements are named ${quote(step.name)}; ` +
        'strict mode needs one: use the exact name the tree shows, or give the controls distinct names'
    )
  }
  return found
}

const visibleOverlays = (page) => page.locator(OVERLAY_SELECTOR).filter({ visible: true }).count()

async function until(page, timeout, done, message) {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    if (await done()) return
    await page.waitForTimeout(POLL_MS)
  }
  throw new Error(message)
}

async function findOption(page, value, exact) {
  for (const role of OPTION_ROLES) {
    const candidate = page.getByRole(role, { name: value, exact }).filter({ visible: true })
    if (await candidate.count()) return candidate.first()
  }
  return null
}

async function pickOption(page, option, timeout) {
  const value = matcher(option)
  const tries = typeof value === 'string' ? [true, false] : [false]
  let found = null
  await until(
    page,
    timeout,
    async () => {
      for (const exact of tries) {
        found = found ?? (await findOption(page, value, exact))
      }
      return Boolean(found)
    },
    `no visible option named ${quote(option)} after opening the control`
  )
  await found.click({ timeout })
}

async function selectNative(element, option, timeout) {
  const value = matcher(option)
  const labels = await element.evaluate((el) => [...el.options].map((o) => o.label))
  const label =
    typeof value === 'string' ? value : labels.find((candidate) => value.test(candidate))
  if (label === undefined) throw new Error(`no option matches ${quote(option)}`)
  await element.selectOption({ label }, { timeout })
}

const ACTIONS = {
  async goto(page, step, { timeout, baseUrl }) {
    const url = baseUrl ? new URL(step.url, baseUrl).href : step.url
    if (baseUrl && !sameOrigin(url, baseUrl)) {
      throw new Error(`goto ${quote(step.url)} leaves ${new URL(baseUrl).origin}; use a path on it`)
    }
    await page.goto(url, { waitUntil: 'networkidle', timeout: timeout * 6 })
    return {}
  },
  async click(page, step, options) {
    const { timeout } = options
    const { element, matches } = await waitOne(page, step, options)
    await element.click({ timeout })
    return { matches }
  },
  async open(page, step, options) {
    const { timeout } = options
    const before = await visibleOverlays(page)
    const { element, matches } = await waitOne(page, step, options)
    await element.click({ timeout })
    const expanded = async () =>
      (await element.getAttribute('aria-expanded').catch(() => null)) === 'true'
    await until(
      page,
      timeout,
      async () => (await expanded()) || (await visibleOverlays(page)) > before,
      `${quote(step.name)} opened nothing (no aria-expanded, no new overlay)`
    )
    return { matches }
  },
  async type(page, step, options) {
    const { timeout } = options
    const { element, matches } = await waitOne(page, step, options)
    await element.fill(step.text, { timeout })
    return { matches }
  },
  async select(page, step, options) {
    const { timeout } = options
    const { element, matches } = await waitOne(page, step, options)
    const tag = await element.evaluate((el) => el.tagName)
    if (tag === 'SELECT') {
      await selectNative(element, step.option, timeout)
      return { matches }
    }
    if (tag === 'INPUT' && typeof step.option === 'string') {
      await element.fill(step.option, { timeout })
    } else {
      await element.click({ timeout })
    }
    await pickOption(page, step.option, timeout)
    return { matches }
  },
  async press(page, step, options) {
    const { timeout } = options
    if (!step.role) {
      await page.keyboard.press(step.key)
      return {}
    }
    const { element, matches } = await waitOne(page, step, options)
    await element.press(step.key, { timeout })
    return { matches }
  },
  async close(page, step, { timeout }) {
    const before = await visibleOverlays(page)
    if (!before) throw new Error('no overlay is open')
    await page.keyboard.press('Escape')
    await until(
      page,
      timeout,
      async () => (await visibleOverlays(page)) < before,
      'Escape did not close the open overlay'
    )
    return {}
  },
  async expect(page, step, options) {
    const { timeout } = options
    const locator = step.role
      ? locate(page, step.role, step.name)
      : page.getByText(matcher(step.text), { exact: false }).filter({ visible: true })
    if (!step.absent) {
      const { matches } = step.role
        ? await waitOne(page, step, options)
        : await waitFirst(locator, timeout)
      return { matches }
    }
    await until(
      page,
      timeout,
      async () => (await locator.count()) === 0,
      `still visible after ${timeout} ms`
    )
    return {}
  }
}

export async function runStep(page, step, { timeout = 5000, baseUrl, strict = false } = {}) {
  const action = ACTIONS[step.action]
  if (!action) throw new Error(`unknown action "${step.action}"`)
  return action(page, step, { timeout, baseUrl, strict })
}
