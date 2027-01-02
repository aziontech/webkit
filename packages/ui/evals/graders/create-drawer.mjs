import {
  bodyText,
  clickNamed,
  dialog,
  firstVisible,
  invalidCount,
  mainText,
  open,
  requests,
  settle,
  SORRY
} from '../lib/browser.mjs'

const PATH = '/network-lists'
const SUBMIT = /^(create|save|add)\b/i

const submit = (page) => clickNamed(dialog(page).last(), SUBMIT, ['button'])
const sent = async (page) =>
  (await requests(page)).filter(({ operation }) => operation === 'createNetworkList')

async function openDrawer(page) {
  await clickNamed(page.locator('main'), /create network list/i)
  await settle(page)
  return dialog(page).last()
}

async function fillItems(page, drawer) {
  const field =
    (await firstVisible(
      drawer
        .getByRole('textbox', { name: /item|ip|address|cidr|range|list/i })
        .filter({ hasNot: page.locator('[name=name]') })
    )) ?? (await firstVisible(drawer.locator('textarea')))
  if (!field) return false
  await field.fill('203.0.113.0/24')
  if ((await field.evaluate((node) => node.tagName)) !== 'TEXTAREA') await field.press('Enter')
  return true
}

async function chooseType(page, drawer) {
  const radio = await firstVisible(drawer.getByRole('radio', { name: /ip/i }))
  if (radio) return radio.click({ force: true })
  const select = await firstVisible(drawer.getByRole('combobox', { name: /type/i }))
  if (!select) return
  if ((await select.innerText()).match(/ip/i)) return
  await select.click()
  await settle(page, 300)
  await clickNamed(page, /ip/i, ['option'])
}

const nameField = async (drawer) =>
  (await firstVisible(drawer.getByRole('textbox', { name: /^name/i }))) ??
  (await firstVisible(drawer.getByRole('textbox', { name: /name/i })))

async function fill(page, drawer, name) {
  await (await nameField(drawer))?.fill(name)
  await chooseType(page, drawer)
  await fillItems(page, drawer)
}

export async function grade({ page, origin, check, look }) {
  await open(page, origin, PATH)
  let drawer = await openDrawer(page)
  check('the button opens a drawer', (await drawer.count()) > 0)
  if (!(await drawer.count())) return
  await look('drawer')

  await submit(page)
  await settle(page)
  check(
    'empty form is refused',
    (await sent(page)).length === 0 && (await dialog(page).count()) > 0
  )
  check('errors are on the fields', (await invalidCount(dialog(page).last())) > 0)
  await look('invalid')

  await fill(page, drawer, 'blocked-ranges')
  await submit(page)
  await settle(page, 1200)
  const [first] = await sent(page)
  const payload = first?.payload
  check(
    'sends the new list',
    payload?.name === 'blocked-ranges' &&
      payload?.type === 'ip_cidr' &&
      payload?.items?.join() === '203.0.113.0/24',
    JSON.stringify(payload)
  )
  check('the drawer closes', (await dialog(page).count()) === 0)
  check('the new list shows up', (await mainText(page)).includes('blocked-ranges'))
  await look('created')

  await open(page, origin, PATH)
  drawer = await openDrawer(page)
  await fill(page, drawer, 'office-ranges')
  await submit(page)
  await settle(page, 1200)
  const text = await bodyText(page)
  check(
    'a taken name is explained',
    (await dialog(page).count()) > 0 &&
      /already|taken|in use|another/i.test(text) &&
      !/unique constraint/.test(text)
  )
  check(
    'a taken name keeps what was typed',
    (await (await nameField(dialog(page).last()))?.inputValue()) === 'office-ranges'
  )
  await look('taken')

  await open(page, origin, PATH, 'flaky')
  await clickNamed(page.locator('main'), /try again/i)
  await settle(page, 900)
  drawer = await openDrawer(page)
  await fill(page, drawer, 'blocked-ranges')
  await submit(page)
  await settle(page, 1200)
  const failure = await bodyText(page)
  check(
    'a failed save is explained',
    (await dialog(page).count()) > 0 && SORRY.test(failure) && !/ECONNRESET/.test(failure)
  )
  await look('failed-save')
}

export const path = PATH
