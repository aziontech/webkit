import '../reflow.css'

import { cleanup, render, screen, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import DetailCustomer from '../../../blocks/detail/detail-customer/detail-customer.vue'
import { sampleCustomerPage } from '../../../blocks/detail/detail-customer/sample'
import DomainsCardError from '../../../blocks/detail/detail-domains-card/variants/error.vue'
import EnvironmentNoDeployments from '../../../blocks/detail/detail-environment/variants/no-deployments.vue'
import EnvironmentSaveError from '../../../blocks/detail/detail-environment/variants/save-error.vue'
import EnvironmentSettings from '../../../blocks/detail/detail-environment/variants/settings.vue'
import ChecklistDrawer from '../../../blocks/detail/detail-production-checklist/variants/drawer-detail.vue'
import Application from '../../../blocks/detail/detail-resource/variants/application.vue'
import FirstDeploy from '../../../blocks/detail/detail-resource/variants/first-deploy.vue'
import ServiceOverview from '../../../blocks/detail/detail-resource/variants/service-overview.vue'
import DetailVersion from '../../../blocks/detail/detail-version/detail-version.vue'
import { sampleVersionPage } from '../../../blocks/detail/detail-version/sample'
import LiveUnknown from '../../../blocks/detail/detail-version/variants/live-unknown.vue'
import { useToastRegion } from '../toast-region'

useToastRegion()

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
const settle = async () => {
  for (let i = 0; i < 6; i += 1) await frame()
}

const box = (el: Element) => el.getBoundingClientRect()
const px = (value: string) => Number.parseFloat(value)

describe('detail blocks layout', () => {
  it.each(['ltr', 'rtl'] as const)(
    'keeps a long ticket subject inside its own column on a tablet (%s)',
    async (dir) => {
      await page.viewport(768, 900)
      document.documentElement.dir = dir
      const view = render(DetailCustomer, { props: sampleCustomerPage })
      await settle()
      const link = within(view.getByRole('table')).getByRole('link', { name: /certificate error/ })
      const cell = link.closest('td') as HTMLElement
      expect(box(link).left).toBeGreaterThanOrEqual(box(cell).left - 0.5)
      expect(box(link).right).toBeLessThanOrEqual(box(cell).right + 0.5)
    }
  )

  it('spaces the environment settings bands one section gap apart', async () => {
    const view = render(EnvironmentSettings)
    await settle()
    const groups = [
      ...view.container.querySelectorAll<HTMLElement>('form [data-slot="settings-group"]')
    ]
    expect(groups.length).toBeGreaterThan(2)
    const gaps = groups.slice(1).map((group, index) => box(group).top - box(groups[index]!).bottom)
    const expected = px(getComputedStyle(groups[1]!).marginTop)
    expect(expected).toBeGreaterThan(0)
    for (const gap of gaps) expect(Math.round(gap)).toBe(Math.round(expected))
  })

  it('shows each empty band action once, with Deploy the one primary', async () => {
    const view = render(EnvironmentNoDeployments)
    await settle()
    expect(view.getAllByRole('button', { name: 'Add domain' })).toHaveLength(1)
    expect(view.queryByRole('link', { name: 'View all' })).toBeNull()
    const primaries = [
      ...view.container.querySelectorAll('[data-slot="button"][data-variant="primary"]')
    ].filter((button) => (button as HTMLElement).offsetParent !== null)
    expect(primaries.map((button) => button.textContent?.trim())).toEqual(['Deploy'])
  })

  it('keeps one section gap above the topology while the checklist drawer is closed', async () => {
    const view = render(ServiceOverview)
    await settle()
    const section = view.container.querySelector<HTMLElement>('section.layout-section-start')!
    expect(section.querySelector('[data-slot="drawer"]')).toBeNull()
    const children = [...section.children] as HTMLElement[]
    const gap = px(getComputedStyle(section).rowGap)
    for (let index = 1; index < children.length; index += 1) {
      const space = box(children[index]!).top - box(children[index - 1]!).bottom
      expect(Math.round(space)).toBe(Math.round(gap))
    }
  })

  it('gives every application summary fact the same column on a desktop', async () => {
    const view = render(Application)
    await settle()
    const facts = [...view.container.querySelectorAll<HTMLElement>('dl > div')]
    expect(facts.length).toBe(6)
    const widths = facts.map((fact) => Math.round(box(fact).width))
    expect(new Set(widths).size).toBe(1)
    for (const fact of facts)
      for (const part of fact.querySelectorAll<HTMLElement>('dd span'))
        expect(box(part).right).toBeLessThanOrEqual(box(fact).right + 1)
  })

  it('lines every service fact label and value up on one row', async () => {
    const view = render(ServiceOverview)
    await settle()
    const facts = [...view.container.querySelectorAll<HTMLElement>('dl > div')].slice(0, 4)
    expect(facts).toHaveLength(4)
    for (const part of ['dt', 'dd']) {
      const tops = facts.map((fact) => Math.round(box(fact.querySelector(part)!).top))
      expect(new Set(tops).size).toBe(1)
    }
  })

  it('sets Connect Git repository at the size of the value beside it', async () => {
    const view = render(FirstDeploy)
    await settle()
    const link = view.getByRole('button', { name: 'Connect Git repository' })
    const upload = view.getByText('Project upload')
    const label = link.querySelector('[data-testid$="__label"]') ?? link
    expect(getComputedStyle(label).fontSize).toBe(getComputedStyle(upload).fontSize)
  })

  it.each(['ltr', 'rtl'] as const)(
    'keeps Add domain at the end of the footer when the domains fail (%s)',
    async (dir) => {
      document.documentElement.dir = dir
      const view = render(DomainsCardError)
      await settle()
      const button = view.getByRole('button', { name: 'Add domain' })
      const footer = button.parentElement as HTMLElement
      const end =
        dir === 'ltr'
          ? box(footer).right - px(getComputedStyle(footer).paddingRight) - box(button).right
          : box(button).left - box(footer).left - px(getComputedStyle(footer).paddingLeft)
      expect(Math.abs(end)).toBeLessThanOrEqual(1)
      expect(view.container.querySelector('[data-slot="alert"]')).toBeNull()
    }
  )

  it('lines the checklist steps up with the drawer title and puts each action under its text', async () => {
    render(ChecklistDrawer)
    await settle()
    const dialog = await screen.findByRole('dialog')
    await settle()
    const title = within(dialog).getByRole('heading', { level: 2 })
    const items = [...dialog.querySelectorAll<HTMLElement>('[data-slot="item"]')]
    expect(items.length).toBeGreaterThan(0)
    for (const item of items) {
      const media = item.querySelector('[data-slot="item-media"]')!
      const content = item.querySelector<HTMLElement>('[data-slot="item-content"]')!
      expect(Math.abs(box(media).left - box(title).left)).toBeLessThanOrEqual(1.5)
      const action = content.querySelector('[data-slot="button"], [data-slot="tag"]')
      expect(action).not.toBeNull()
      expect(Math.round(box(action!).left)).toBe(Math.round(box(content).left))
    }
  })

  it('never clips the descenders of a truncated code cell', async () => {
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, tab: 'functions-instances' }
    })
    await settle()
    const cells = [...view.container.querySelectorAll<HTMLElement>('td span.truncate')].filter(
      (cell) => getComputedStyle(cell).fontFamily.toLowerCase().includes('mono')
    )
    expect(cells.length).toBeGreaterThan(0)
    for (const cell of cells) {
      const style = getComputedStyle(cell)
      expect(px(style.lineHeight)).toBeGreaterThan(px(style.fontSize) * 1.2)
    }
  })

  it('sets the read-only version name at the row value size, on the row end edge', async () => {
    const view = render(LiveUnknown)
    await settle()
    const name = view.container.querySelector<HTMLElement>(
      '[data-slot="settings-row"] span.break-words'
    )!
    const status = view.container.querySelector<HTMLElement>(
      '[data-slot="settings-row"] [data-slot="status-indicator"]'
    )!
    expect(getComputedStyle(name).fontSize).toBe('14px')
    expect(Math.round(box(name).right)).toBe(Math.round(box(status).right))
    expect(view.container.textContent).toContain('or deploy this one')
    expect(view.container.textContent).not.toContain('revert to this one')
  })

  it('keeps the policy warning off the row rules and rules it from the next row', async () => {
    const view = render(EnvironmentSaveError)
    await settle()
    const alert = view
      .getByText(/The next deployment uses/)
      .closest<HTMLElement>('[data-slot="alert"]')!
    const row = alert.closest('li')!
    const above = row.previousElementSibling!
    expect(box(alert).top - box(above).bottom).toBeGreaterThanOrEqual(8)
    expect(box(row).bottom - box(alert).bottom).toBeGreaterThanOrEqual(8)
    const rule = getComputedStyle(row)
    const rowRule = getComputedStyle(above)
    expect(rule.borderBottomWidth).toBe(rowRule.borderBottomWidth)
    expect(rule.borderBottomColor).toBe(rowRule.borderBottomColor)
  })

  it.each(['ltr', 'rtl'] as const)(
    'ends the version bar action on the page inset and shows its whole reason (%s)',
    async (dir) => {
      document.documentElement.dir = dir
      const view = render(LiveUnknown)
      await settle()
      const bar = view.getByTestId('version-detail-bar')
      const row = bar.firstElementChild as HTMLElement
      const action = view.getByTestId('version-detail-bar__actions')
      const inset = px(getComputedStyle(row).paddingInlineEnd)
      const gap =
        dir === 'rtl' ? box(action).left - box(row).left : box(row).right - box(action).right
      expect(Math.abs(gap - inset)).toBeLessThanOrEqual(1)
      const reason = bar.querySelector<HTMLElement>('[role="status"] p')!
      expect(getComputedStyle(reason).textOverflow).not.toBe('ellipsis')
      expect(reason.scrollHeight).toBeLessThanOrEqual(reason.clientHeight + 1)
      await page.viewport(390, 844)
      await settle()
      expect(getComputedStyle(reason).display).toBe('none')
    }
  )
})
