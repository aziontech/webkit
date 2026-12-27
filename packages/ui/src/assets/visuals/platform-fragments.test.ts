import '../../test/reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'

import ConsoleMockup, {
  type ConsoleMockupMotion,
  type ConsoleMockupName
} from '../../components/content/console-mockup/console-mockup.vue'
import ConfigProvider from '../../components/layout/config-provider/config-provider.vue'
import { es } from '../../locales/es'
import { ptBR } from '../../locales/pt-BR'

const NAMES: ConsoleMockupName[] = [
  'environment-summary',
  'personal-tokens-list',
  'sso-sign-in',
  'team-permissions',
  'variables-list'
]

const COLUMNS: [ConsoleMockupName, string[]][] = [
  ['environment-summary', ['Version', 'Status', 'Deployed']],
  ['personal-tokens-list', ['Name', 'Status', 'Expires', 'Last used']],
  ['team-permissions', ['Resource', 'View', 'Edit']],
  ['variables-list', ['Key', 'Value', 'Last modified']]
]

const CASES = NAMES.flatMap((name) =>
  (['ltr', 'rtl'] as const).flatMap((dir) =>
    ['en', 'es', 'pt-BR'].map((locale) => ({ name, dir, locale }))
  )
)

interface ShowOptions {
  dir?: 'ltr' | 'rtl'
  locale?: string
  motion?: ConsoleMockupMotion
}

const show = async (
  name: ConsoleMockupName,
  { dir = 'ltr', locale = 'en', motion = 'still' }: ShowOptions = {}
) => {
  const view = render(() =>
    h(ConfigProvider, { dir, locale, catalogs: { es, 'pt-BR': ptBR } }, () =>
      h('div', { style: 'width: 360px; height: 270px' }, [
        h(ConsoleMockup, { name, motion, hovered: motion === 'hover' ? false : undefined })
      ])
    )
  )
  await waitFor(() => expect(view.container.textContent).not.toBe(''), { timeout: 10_000 })
  await document.fonts.ready
  return view
}

const visibleText = (root: Element) => {
  const walker = document.createTreeWalker(root, globalThis.NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (node.data.trim() && !node.parentElement?.closest('.sr-only')) nodes.push(node)
  }
  return nodes
}

const cutText = (root: Element) =>
  visibleText(root)
    .filter((node) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      const text = range.getBoundingClientRect()
      const holder =
        node.parentElement!.closest('.truncate, [data-slot^="table-cell"]') ?? node.parentElement!
      const cell = holder.closest('[role="cell"], td') ?? holder
      return [holder, cell].some((element) => {
        const box = element.getBoundingClientRect()
        return text.right > box.right + 1 || text.left < box.left - 1
      })
    })
    .map((node) => node.data.trim())

describe('Platform product visuals (styled)', () => {
  afterEach(cleanup)

  it.each(CASES)('$name cuts no text on a phone ($dir, $locale)', async ({ name, ...options }) => {
    const { container } = await show(name, options)
    await waitFor(() => expect(cutText(container)).toEqual([]))
  })

  it.each(COLUMNS)('%s keeps the columns of the console screen in order', async (name, columns) => {
    const { getAllByRole } = await show(name)
    const headers = getAllByRole('columnheader', { hidden: true })
    expect(headers.map((header) => header.textContent?.trim())).toEqual(columns)
  })

  it('environment-summary serves the version once its deployment is ready', async () => {
    const before = await show('environment-summary', { motion: 'hover' })
    expect(before.container.textContent).toContain('Serving AZ4K2MNB')
    expect(before.container.textContent).toContain('Deploying AZ4K9QPL')
    cleanup()
    const after = await show('environment-summary')
    expect(after.container.textContent).toContain('Serving AZ4K9QPL')
    expect(after.container.textContent).not.toContain('Deploying')
  })

  it('variables-list narrows to the search and keeps the secret masked', async () => {
    const before = await show('variables-list', { motion: 'hover' })
    expect(before.container.textContent).toContain('FEATURE_FLAGS')
    cleanup()
    const after = await show('variables-list')
    expect(after.container.textContent).not.toContain('FEATURE_FLAGS')
    expect(after.container.textContent).toContain('STORE_SECRET_KEY')
    expect(after.container.textContent).toContain('••••••••')
  })

  it('personal-tokens-list puts the new token first', async () => {
    const before = await show('personal-tokens-list', { motion: 'hover' })
    expect(before.container.textContent).not.toContain('Release bot')
    cleanup()
    const after = await show('personal-tokens-list')
    expect(after.getAllByRole('row', { hidden: true })[1]?.textContent).toContain('Release bot')
  })

  it('team-permissions checks View with Edit and completes the group', async () => {
    const { getByRole } = await show('team-permissions')
    const checked = (name: string) =>
      getByRole<HTMLInputElement>('checkbox', { name, hidden: true }).checked
    expect(checked('Edit Domains')).toBe(true)
    expect(checked('View Domains')).toBe(true)
    expect(checked('Applications')).toBe(true)
    expect(checked('Edit Firewall')).toBe(false)
  })

  it('sso-sign-in locks multi-factor authentication on when the organization requires it', async () => {
    const { container, getByRole } = await show('sso-sign-in')
    expect(container.textContent).toContain('Required by Your Organization')
    expect(getByRole<HTMLInputElement>('switch', { hidden: true }).disabled).toBe(true)
  })
})
