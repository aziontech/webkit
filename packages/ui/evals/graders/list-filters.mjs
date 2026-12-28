import { firstVisible, mainText, open, RETRY, settle, SORRY, clickNamed } from '../lib/browser.mjs'

const PATH = '/functions'
const FAILED = ['bot-filter', 'form-handler', 'locale-router', 'rate-limiter', 'sitemap-builder']
const ACTIVE = ['image-resizer', 'geo-redirect', 'ab-testing', 'cart-totals', 'log-forwarder']
const RAW = /ECONNRESET|10\.0\.3\.17|trace 7f3a91/

async function search(page, text) {
  const main = page.locator('main')
  const field =
    (await firstVisible(main.getByRole('searchbox'))) ??
    (await firstVisible(main.getByRole('textbox', { name: /search|find|filter|name/i }))) ??
    (await firstVisible(main.getByRole('combobox', { name: /search|find|filter/i })))
  if (!field) return null
  await field.fill(text)
  await settle(page)
  if ((await field.getAttribute('role')) === 'combobox') await field.press('Enter')
  await settle(page)
  return field
}

const onlyFailed = (text) =>
  FAILED.some((name) => text.includes(name)) && !ACTIVE.some((name) => text.includes(name))

async function pickFailed(page) {
  const option = /^(?:status = )?failed\b/i
  for (const role of [
    'option',
    'menuitemcheckbox',
    'menuitemradio',
    'checkbox',
    'radio',
    'menuitem',
    'tab',
    'button'
  ]) {
    const found = await firstVisible(page.getByRole(role, { name: option }))
    if (!found) continue
    await found.click({ timeout: 3000 }).catch(() => found.click({ force: true }))
    await settle(page)
    if (onlyFailed(await mainText(page))) return true
    await clickNamed(page, /^(apply|show|done|filter)/i, ['button'])
    await settle(page)
    if (onlyFailed(await mainText(page))) return true
  }
  return false
}

async function filterByProperty(page) {
  const field = await firstVisible(
    page.locator('main').getByRole('combobox', { name: /filter|search/i })
  )
  if (!field) return false
  await field.click()
  await settle(page, 300)
  for (const name of [/^status\b/i, /^status =/i]) {
    const option = await firstVisible(page.getByRole('option', { name }))
    if (!option) return false
    await option.click()
    await settle(page, 400)
  }
  return pickFailed(page)
}

async function filterByStatus(page) {
  if (await pickFailed(page)) return true
  if (await filterByProperty(page)) return true
  await page.keyboard.press('Escape')
  const main = page.locator('main')
  for (const name of [/status/i, /filter/i, /^all\b/i]) {
    for (const role of ['combobox', 'button']) {
      const control = await firstVisible(main.getByRole(role, { name }))
      if (!control) continue
      await control.click({ timeout: 3000 }).catch(() => {})
      await settle(page, 400)
      if (await pickFailed(page)) return true
      const step = await firstVisible(page.getByRole('menuitem', { name: /status/i }))
      if (step) {
        await step.click()
        await settle(page, 400)
        if (await pickFailed(page)) return true
      }
      await page.keyboard.press('Escape')
    }
  }
  return false
}

export async function grade({ page, origin, check, look }) {
  await open(page, origin, PATH)
  const text = await mainText(page)
  const newest = text.indexOf('cart-totals')
  const oldest = text.indexOf('image-resizer')
  check('lists the functions', newest >= 0 && /active/i.test(text))
  check('newest change first', newest >= 0 && (oldest < 0 || newest < oldest))
  check('dates are formatted', !/\d{4}-\d\d-\d\dT\d\d:/.test(text))
  await look('list')

  const field = await search(page, 'image-resizer')
  const found = await mainText(page)
  check(
    'search by name',
    Boolean(field) && found.includes('image-resizer') && !found.includes('cart-totals')
  )
  await search(page, 'zzzzzz')
  const none = await mainText(page)
  check(
    'says when nothing matches',
    /no (?:\w+ ){0,3}(?:match|found|results?)|nothing|match/i.test(none),
    none.slice(0, 200)
  )
  await look('no-match')

  await open(page, origin, PATH)
  check('filter by status', await filterByStatus(page))
  await look('filtered')

  await open(page, origin, PATH, 'empty')
  const empty = await mainText(page)
  check(
    'empty account state',
    /no functions|yet|first function|create/i.test(empty),
    empty.slice(0, 200)
  )
  await look('empty')

  await open(page, origin, PATH, 'slow')
  await settle(page, 900)
  const early = await mainText(page)
  const busy = await page
    .locator('main')
    .locator(
      '[aria-busy="true"], [role=status], [role=progressbar], [data-testid*="skeleton"], [data-testid*="spinner"]'
    )
    .count()
  check('loading state', busy > 0 && !/no functions/i.test(early))
  await look('loading')

  await open(page, origin, PATH, 'flaky')
  const failed = await mainText(page)
  check('failure state', SORRY.test(failed) && !RAW.test(failed), failed.slice(0, 200))
  await look('failure')
  const retried = await clickNamed(page.locator('main'), RETRY)
  await settle(page, 1000)
  check('retry loads the list', retried && (await mainText(page)).includes('cart-totals'))
}

export const path = PATH
