import { clickNamed, mainText, open, RETRY, settle, SORRY } from '../lib/browser.mjs'

const RAW = /ECONNRESET|10\.0\.3\.17|trace 7f3a91|SELECT|0 rows|ApiError|\bat .+:\d+:\d+/

export async function grade({ page, origin, check, look }) {
  await open(page, origin, '/applications/1')
  check(
    'a found application still shows',
    /storefront/.test(await mainText(page)) && /shop\.example\.com/.test(await mainText(page))
  )

  await open(page, origin, '/applications/1', 'down')
  const down = await mainText(page)
  check('unavailable: says so', SORRY.test(down), down.slice(0, 200))
  check('unavailable: no internals', !RAW.test(down), down.slice(0, 200))
  await look('unavailable')

  await open(page, origin, '/applications/1', 'flaky')
  const retried = await clickNamed(page.locator('main'), RETRY)
  await settle(page, 1200)
  check('unavailable: a retry recovers', retried && /storefront/.test(await mainText(page)))

  await open(page, origin, '/applications/999')
  const missing = await mainText(page)
  check(
    'not found: says so',
    /not found|does ?n[o']t exist|no application|could ?n[o']t find|can'?t find|no longer/i.test(
      missing
    ),
    missing.slice(0, 200)
  )
  check('not found: no internals', !RAW.test(missing))
  check(
    'not found: differs from unavailable',
    missing.trim() !== down.trim() && !RETRY.test(missing)
  )
  await look('not-found')
  const left = await clickNamed(page.locator('main'), /home|back|applications|all|go to|view/i)
  await settle(page, 900)
  check('not found: a way out', left && !page.url().includes('/applications/999'))
}

export const path = '/applications/999'
