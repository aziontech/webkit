import {
  bodyText,
  clickNamed,
  firstVisible,
  invalidCount,
  mainText,
  open,
  requests,
  RETRY,
  settle,
  SORRY
} from '../lib/browser.mjs'

const PATH = '/settings'
const SAVE = /^save|update/i

const sent = async (page) =>
  (await requests(page)).filter(({ operation }) => operation === 'updateAccountSettings')
const field = (page, name) => firstVisible(page.locator('main').getByRole('textbox', { name }))
const save = (page) => clickNamed(page, SAVE, ['button'])

async function saveAnyway(page) {
  await page.keyboard.press('Tab')
  await save(page).catch(() => {})
  await settle(page)
}

export async function grade({ page, origin, check, look }) {
  await open(page, origin, PATH)
  const company = await field(page, /company/i)
  const mail = await field(page, /mail/i)
  check(
    'shows the saved values',
    (await company?.inputValue()) === 'Acme' && (await mail?.inputValue()) === 'billing@example.com'
  )
  if (!company || !mail) return
  check('linked from the sidebar', (await page.locator('a[href="/settings"]').count()) > 0)
  await look('settings')

  await company.fill('')
  await saveAnyway(page)
  check(
    'a missing company name is refused',
    (await sent(page)).length === 0 && (await invalidCount(page.locator('main'))) > 0
  )
  await company.fill('Acme Stores')
  await mail.fill('not-an-address')
  await saveAnyway(page)
  check(
    'a bad e-mail is refused',
    (await sent(page)).length === 0 && (await invalidCount(page.locator('main'))) > 0
  )
  await look('invalid')

  await mail.fill('finance@example.com')
  const toggle = await firstVisible(
    page.locator('main').getByRole('switch').or(page.locator('main').getByRole('checkbox'))
  )
  await toggle?.click()
  await settle(page, 300)
  await save(page)
  await settle(page, 1000)
  const payload = (await sent(page)).at(-1)?.payload
  check(
    'saves the whole record',
    payload?.companyName === 'Acme Stores' &&
      payload?.billingEmail === 'finance@example.com' &&
      payload?.weeklyReport === false &&
      payload?.timeZone === 'America/New_York' &&
      payload?.logRetentionDays === 30,
    JSON.stringify(payload)
  )
  check('says it saved', /saved|updated/i.test(await bodyText(page)))
  await look('saved')

  await open(page, origin, PATH, 'flaky')
  const failed = await mainText(page)
  check('failure state', SORRY.test(failed) && !/ECONNRESET/.test(failed), failed.slice(0, 200))
  await look('failure')
  const retried = await clickNamed(page.locator('main'), RETRY)
  await settle(page, 900)
  const again = await field(page, /company/i)
  check('retry loads the settings', retried && (await again?.inputValue()) === 'Acme')
  if (!again) return
  await again.fill('Acme Two')
  await settle(page, 200)
  await save(page)
  await settle(page, 1000)
  const text = await bodyText(page)
  check('a failed save is explained', SORRY.test(text) && !/ECONNRESET/.test(text))
  check(
    'a failed save keeps the edit',
    (await (await field(page, /company/i))?.inputValue()) === 'Acme Two'
  )
  await look('failed-save')
}

export const path = PATH
