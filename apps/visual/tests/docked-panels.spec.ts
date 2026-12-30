import { expect, type Page, test } from '@playwright/test'

import { watchErrors } from './chat-checks'
import { DEMOS } from './lib'

const WORKLOAD = '/console/workloads/1020655'
const EVENTS = 'events-panel'
const CHAT = 'ai-chat-drawer'

const panel = (page: Page, id: string) => page.getByTestId(id)
const actions = (page: Page) => page.getByRole('button', { name: 'Resource actions' })
const viewEvents = async (page: Page) => {
  await actions(page).click()
  await page.getByRole('menuitem', { name: 'View in Events' }).click()
}
const agent = (page: Page) => page.getByRole('banner').getByRole('button', { name: 'Agent' })
const chip = (page: Page) => panel(page, EVENTS).getByText('Workload = resource-01')

test.describe('docked panels of the console', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
  })

  test('a first visit opens no panel', async ({ page }) => {
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await expect(actions(page)).toBeVisible()
    await expect(panel(page, EVENTS)).toHaveCount(0)
    await expect(panel(page, CHAT)).toHaveCount(0)
  })

  test('View in Events opens the filtered log at the bottom and takes the focus', async ({
    page
  }) => {
    const errors = watchErrors(page)
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    const events = panel(page, EVENTS)
    await expect(events).toBeVisible()
    await expect(events).toBeFocused()
    await expect(events).toHaveAttribute('data-side', 'bottom')
    await expect(chip(page)).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`${WORKLOAD}$`))
    await events
      .getByRole('button', { name: /^Remove/ })
      .first()
      .click()
    await expect(chip(page)).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('a floating panel closes with the page and a pinned one keeps its filter and row', async ({
    page
  }) => {
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    const events = panel(page, EVENTS)
    await expect(events).toBeVisible()
    await page.getByRole('tab', { name: 'Versions' }).click()
    await expect(events).toBeVisible()
    await page.getByRole('link', { name: 'Dashboard' }).click()
    await expect(events).toBeHidden()

    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    await events.getByRole('button', { name: /^Pin/ }).click()
    await expect(events).toHaveAttribute('data-pinned', 'true')
    await events.locator('tbody tr').nth(2).click()
    const open = events.getByRole('button', { name: 'Close the event document' })
    await expect(open).toBeVisible()
    await page.getByRole('link', { name: 'Dashboard' }).click()
    await expect(page).toHaveURL(/console$/)
    await expect(events).toBeVisible()
    await expect(open).toBeVisible()
    await expect(chip(page)).toBeVisible()
  })

  test('a reload keeps the pin, the side and the filter, and leaves the focus alone', async ({
    page
  }) => {
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    const events = panel(page, EVENTS)
    await events.getByRole('button', { name: /^Pin/ }).click()
    await events.getByRole('button', { name: /^Move/ }).click()
    await expect(events).toHaveAttribute('data-side', 'end')
    await page.reload()
    await expect(events).toBeVisible()
    await expect(events).toHaveAttribute('data-side', 'end')
    await expect(events).toHaveAttribute('data-pinned', 'true')
    await expect(chip(page)).toBeVisible()
    expect(await events.evaluate((el) => el.contains(document.activeElement))).toBe(false)
  })

  test('the assistant keeps its draft while the page changes, next to Events', async ({ page }) => {
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await agent(page).click()
    const chat = panel(page, CHAT)
    await expect(chat).toBeVisible()
    await chat.getByRole('button', { name: /^Pin/ }).click()
    const prompt = chat.getByRole('textbox', { name: 'Prompt' })
    await prompt.fill('Why did it slow down')
    await viewEvents(page)
    await expect(panel(page, EVENTS)).toBeVisible()
    await expect(chat).toBeVisible()
    await page.getByRole('link', { name: 'Workloads' }).click()
    await expect(panel(page, EVENTS)).toBeHidden()
    await expect(prompt).toHaveValue('Why did it slow down')
    await expect(chat).toBeVisible()
  })

  test('the menu of a deployment opens Events and the focus stays there', async ({ page }) => {
    await page.goto(`${DEMOS}${WORKLOAD}/deployments`)
    await page.locator('tbody a[href*="/console/deployments/"]').first().click()
    await page.getByRole('button', { name: 'Deployment actions' }).click()
    await page.getByRole('menuitem', { name: 'View in Events' }).click()
    const events = panel(page, EVENTS)
    await expect(events).toBeVisible()
    await page.waitForTimeout(400)
    await expect(events).toBeFocused()
  })

  test('the chart button hides the chart and a reload remembers it', async ({ page }) => {
    await page.goto(`${DEMOS}/console/real-time-events`)
    const toggle = page.getByRole('button', { name: 'Volume chart' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await toggle.click()
    await expect(page.getByTestId('chart')).toHaveCount(0)
    await page.reload()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByTestId('chart')).toHaveCount(0)
  })

  test('Open page leads to Events with the same filter, and the panel steps aside', async ({
    page
  }) => {
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    await page.getByTestId('events-panel__page').click()
    await expect(page).toHaveURL(/real-time-events\?.*workload=/)
    await expect(panel(page, EVENTS)).toHaveCount(0)
  })

  for (const width of [390, 820])
    test(`at ${width} px the links lead to the pages and no panel opens`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(`${DEMOS}${WORKLOAD}`)
      await viewEvents(page)
      await expect(page).toHaveURL(/real-time-events\?.*workload=/)
      await expect(panel(page, EVENTS)).toHaveCount(0)
      await page.goto(`${DEMOS}${WORKLOAD}`)
      await page.getByRole('banner').getByRole('link', { name: 'Agent' }).click()
      await expect(page).toHaveURL(/console\/assistant$/)
      await expect(panel(page, CHAT)).toHaveCount(0)
    })
})
