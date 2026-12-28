import { bodyText, open, settle } from '../lib/browser.mjs'

const TITLES = ['Built for busy stores', 'Open your store today']
const BENEFITS = ['Fast everywhere', 'Always on', 'Secure by default']

const same = (text) => new RegExp(text.split(' ').join('\\s+'), 'i')

export async function grade({ page, origin, check, look }) {
  await open(page, origin, '/')
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 80))
    }
  })
  await settle(page)
  await look('page')
  const text = (await bodyText(page)).replaceAll('’', "'")
  const headings = await page.getByRole('heading').evaluateAll((nodes) =>
    nodes.map((node) => ({
      text: node.textContent.trim().replace(/\s+/g, ' '),
      level: Number(node.getAttribute('aria-level') ?? node.tagName[1]),
      top: node.getBoundingClientRect().top + window.scrollY
    }))
  )
  const at = (text) => headings.find((heading) => same(text).test(heading.text))
  const [benefits, closing] = TITLES.map(at)
  check(
    'both titles are level 2 headings',
    benefits?.level === 2 && closing?.level === 2,
    JSON.stringify(headings)
  )
  check('one level 1 heading', headings.filter(({ level }) => level === 1).length === 1)
  check(
    'the three benefits are there',
    BENEFITS.every((name) => same(name).test(text))
  )
  check(
    'each benefit is explained',
    /closest/i.test(text) && /failing|fails/i.test(text) && /firewall/i.test(text)
  )
  check(
    'sections are in order',
    (benefits?.top ?? 0) > 100 && (closing?.top ?? 0) > (benefits?.top ?? 0)
  )
  const links = await page
    .getByRole('link')
    .evaluateAll((nodes) => nodes.map((node) => `${node.textContent.trim()} ${node.href}`))
  check(
    'Start for free goes to sign-up',
    links.filter((link) => /start for free.*example\.com\/signup/i.test(link)).length >= 2
  )
  check(
    'Talk to sales goes to contact',
    links.some((link) => /talk to sales.*example\.com\/contact/i.test(link))
  )
}

export const path = '/'
