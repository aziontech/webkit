import {
  bodyText,
  clickNamed,
  dialog,
  firstVisible,
  mainText,
  open,
  plain,
  requests,
  settle
} from '../lib/browser.mjs'

const PATH = '/domains'
const DELETE = /\b(delete|remove)\b/i

const sent = async (page) =>
  (await requests(page)).filter(({ operation }) => operation === 'deleteDomain')

async function askToDelete(page, hostname) {
  const row = page.locator('main').getByRole('row').filter({ hasText: hostname }).first()
  await row.hover()
  if (!(await clickNamed(row, DELETE, ['button']))) {
    await (await firstVisible(row.getByRole('button')))?.click()
    await settle(page, 400)
    await clickNamed(page, DELETE, ['menuitem'])
  }
  await settle(page, 500)
  return dialog(page).last()
}

async function confirm(page, hostname) {
  const box = await firstVisible(dialog(page).last().getByRole('textbox'))
  await box?.fill(hostname)
  await settle(page, 200)
  const buttons = dialog(page).last().getByRole('button', { name: DELETE })
  const button = await firstVisible(buttons)
  await button?.click({ timeout: 3000 }).catch(() => {})
  await settle(page, 1200)
}

export async function grade({ page, origin, check, look }) {
  await open(page, origin, PATH)
  const asked = await askToDelete(page, 'shop.example.com')
  check('asks before it deletes', (await asked.count()) > 0 && (await sent(page)).length === 0)
  if (!(await asked.count())) return
  const question = plain(await asked.innerText())
  check(
    'names the domain and the loss',
    question.replace(/\s/g, '').includes('shop.example.com') &&
      /traffic|permanent|undo|undone|reversed/i.test(question),
    question
  )
  await look('confirm')
  await clickNamed(asked, /cancel|keep/i, ['button'])
  await settle(page, 500)
  check(
    'Cancel keeps the domain',
    (await sent(page)).length === 0 &&
      (await dialog(page).count()) === 0 &&
      (await mainText(page)).includes('shop.example.com')
  )

  await askToDelete(page, 'shop.example.com')
  await confirm(page, 'shop.example.com')
  const calls = await sent(page)
  check(
    'deletes that domain once',
    calls.length === 1 && calls[0].payload === 901,
    JSON.stringify(calls)
  )
  check(
    'the row leaves the page',
    !(await mainText(page)).includes('shop.example.com') &&
      (await mainText(page)).includes('docs.example.com')
  )
  await look('deleted')

  await askToDelete(page, 'api.example.com')
  await confirm(page, 'api.example.com')
  const text = await bodyText(page)
  check('a refusal is explained', /firewall/i.test(text) && !/FK_VIOLATION/.test(text))
  check(
    'a refused domain stays',
    (await mainText(page)).includes('api.example.com') ||
      (await page.locator('main').innerHTML()).includes('api.example.com')
  )
  await look('refused')
}

export const path = PATH
