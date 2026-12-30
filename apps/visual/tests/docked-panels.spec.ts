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
const chart = (page: Page) => panel(page, EVENTS).getByRole('button', { name: 'Volume chart' })
const separator = (page: Page) => panel(page, EVENTS).getByRole('separator', { name: /^Resize/ })
const pin = (page: Page, id: string) =>
  panel(page, id).getByRole('button', { name: /^Pin/ }).click()
const height = (page: Page) =>
  panel(page, EVENTS).evaluate((el) => Math.round(el.getBoundingClientRect().height))
const settlesAt = (page: Page, value: number) => expect.poll(() => height(page)).toBe(value)
const rowsInView = (page: Page) =>
  panel(page, EVENTS)
    .getByRole('button', { name: /^Open event:/ })
    .evaluateAll(
      (rows) =>
        rows.filter((row) => row.getBoundingClientRect().bottom <= window.innerHeight).length
    )
const dragTo = async (page: Page, by: number) => {
  const box = (await separator(page).boundingBox())!
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + by / 2)
  await page.mouse.move(x, y + by)
  await page.mouse.up()
}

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
    await events
      .getByRole('row')
      .filter({ has: page.getByRole('button', { name: /^Open event:/ }) })
      .nth(2)
      .click()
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

  test('after a reload a floating panel stays closed and a pinned one is back', async ({
    page
  }) => {
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    await agent(page).click()
    await expect(panel(page, EVENTS)).toBeVisible()
    await expect(panel(page, CHAT)).toBeVisible()
    await page.reload()
    await expect(actions(page)).toBeVisible()
    await expect(panel(page, EVENTS)).toHaveCount(0)
    await expect(panel(page, CHAT)).toHaveCount(0)

    await agent(page).click()
    await pin(page, CHAT)
    await viewEvents(page)
    await page.reload()
    await expect(panel(page, CHAT)).toBeVisible()
    await expect(panel(page, EVENTS)).toHaveCount(0)

    await viewEvents(page)
    await pin(page, EVENTS)
    await page.reload()
    await expect(panel(page, EVENTS)).toBeVisible()
    await panel(page, EVENTS)
      .getByRole('button', { name: /^Unpin/ })
      .click()
    await page.reload()
    await expect(panel(page, CHAT)).toBeVisible()
    await expect(panel(page, EVENTS)).toHaveCount(0)
  })

  test('the chart makes the panel taller with rows in view, and gives the height back', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    await expect(chart(page)).toHaveAttribute('aria-expanded', 'true')
    await settlesAt(page, 564)
    await expect.poll(() => rowsInView(page)).toBeGreaterThanOrEqual(5)
    await chart(page).click()
    await settlesAt(page, 440)
    await chart(page).click()
    await settlesAt(page, 564)
  })

  test('a reload keeps the height with the chart, the height without it and the choice', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    await pin(page, EVENTS)
    await settlesAt(page, 564)
    await dragTo(page, -80)
    await settlesAt(page, 644)
    await chart(page).click()
    await settlesAt(page, 520)
    await separator(page).focus()
    await page.keyboard.press('ArrowDown')
    await expect.poll(() => height(page)).toBeLessThan(520)
    const without = await height(page)

    await page.reload()
    await expect(chart(page)).toHaveAttribute('aria-expanded', 'false')
    await settlesAt(page, without)
    await chart(page).click()
    await settlesAt(page, 644)
    await page.reload()
    await expect(chart(page)).toHaveAttribute('aria-expanded', 'true')
    await settlesAt(page, 644)

    await page.setViewportSize({ width: 1280, height: 760 })
    await expect.poll(() => height(page)).toBeLessThan(560)
    await expect(panel(page, EVENTS).getByRole('button', { name: /^Unpin/ })).toBeInViewport()
    await page.reload()
    await expect.poll(() => height(page)).toBeLessThan(560)
    await page.setViewportSize({ width: 1280, height: 1000 })
    await settlesAt(page, 644)
  })

  test('the width at the side comes back after a reload, apart from the height', async ({
    page
  }) => {
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    const events = panel(page, EVENTS)
    await pin(page, EVENTS)
    const bottom = await height(page)
    await events.getByRole('button', { name: /^Move/ }).click()
    await separator(page).focus()
    await page.keyboard.press('ArrowLeft')
    await expect.poll(async () => (await events.boundingBox())!.width).toBe(424)
    await page.reload()
    await expect.poll(async () => (await events.boundingBox())!.width).toBe(424)
    await events.getByRole('button', { name: /^Move/ }).click()
    await settlesAt(page, bottom)
  })

  test('a low window starts without the chart, and asking for it grows the panel', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await viewEvents(page)
    await expect(chart(page)).toHaveAttribute('aria-expanded', 'false')
    const before = await height(page)
    await chart(page).click()
    await expect(chart(page)).toHaveAttribute('aria-expanded', 'true')
    await expect.poll(() => height(page)).toBeGreaterThan(before)
    await chart(page).click()
    await settlesAt(page, before)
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

  test('a reload keeps every value of a filter, and the panel still finds events', async ({
    page
  }) => {
    await page.goto(`${DEMOS}/console`)
    await page.evaluate(() => {
      localStorage.setItem(
        'azion-ui-demos:panel-events-filters',
        JSON.stringify({ period: ['24h'], level: ['Error', 'Warning'] })
      )
      localStorage.setItem(
        'azion-ui-demos:panel-events',
        JSON.stringify({ open: true, dock: { pinned: true } })
      )
    })
    await page.reload()
    const events = panel(page, EVENTS)
    await expect(events.getByText('Level = Error')).toBeVisible()
    await expect(events.getByText('Level = Warning')).toBeVisible()
    await expect(events.getByRole('button', { name: /^Open event:/ }).first()).toBeVisible()
  })

  test('a narrow window hides a pinned panel and a wide one brings it back, also after a reload', async ({
    page
  }) => {
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await agent(page).click()
    await pin(page, CHAT)
    await page.setViewportSize({ width: 820, height: 800 })
    await expect(panel(page, CHAT)).toHaveCount(0)
    await page.reload()
    await expect(actions(page)).toBeVisible()
    await expect(panel(page, CHAT)).toHaveCount(0)
    await page.setViewportSize({ width: 1280, height: 800 })
    await expect(panel(page, CHAT)).toBeVisible()
    await expect(panel(page, CHAT)).toHaveAttribute('data-pinned', 'true')
  })

  test('an Events link inside the full-screen assistant hands the console to Events', async ({
    page
  }) => {
    await page.goto(`${DEMOS}${WORKLOAD}`)
    await agent(page).click()
    const chat = panel(page, CHAT)
    await chat.getByRole('button', { name: /in full screen$/ }).click()
    await expect(chat).toHaveAttribute('data-full-screen', 'true')
    await chat.getByRole('textbox', { name: 'Prompt' }).evaluate((prompt) => {
      const link = document.createElement('a')
      link.href = '/console/real-time-events?workload=resource-01&level=Error&level=Warning'
      link.textContent = 'See the events'
      prompt.closest('form, [data-slot="prompt-input"]')!.before(link)
    })
    await chat.getByRole('link', { name: 'See the events' }).click()
    const events = panel(page, EVENTS)
    await expect(events).toBeVisible()
    await expect(events).toBeFocused()
    await expect(events.getByText('Level = Error')).toBeVisible()
    await expect(events.getByText('Level = Warning')).toBeVisible()
    await expect(chat).toBeVisible()
    await expect(chat).not.toHaveAttribute('data-full-screen')
    await expect(page.locator('main').first()).toBeVisible()
    expect(
      await page
        .locator('main')
        .first()
        .evaluate((el) => !el.closest('[inert]'))
    ).toBe(true)
  })

  test('Open page carries the period of the chart, what is left out and the search', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(`${DEMOS}/console`)
    const narrowing = {
      period: ['2026-11-10T09:00:00.000Z/2026-11-10T11:00:00.000Z'],
      'not.level': ['Info'],
      search: ['get']
    }
    await page.evaluate((stored) => {
      localStorage.setItem('azion-ui-demos:panel-events-filters', JSON.stringify(stored))
      localStorage.setItem(
        'azion-ui-demos:panel-events',
        JSON.stringify({ open: true, dock: { pinned: true } })
      )
    }, narrowing)
    await page.reload()
    const events = panel(page, EVENTS)
    await expect(events.getByText('Level != Info')).toBeVisible()
    const box = (await events.getByTestId('chart').boundingBox())!
    await page.mouse.move(box.x + box.width * 0.3, box.y + 40)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.5, box.y + 40)
    await page.mouse.move(box.x + box.width * 0.7, box.y + 40)
    await page.mouse.up()
    const link = page.getByTestId('events-panel__page')
    await expect(link).not.toHaveAttribute('href', new RegExp('T09%3A00%3A00'))
    const facts = events.locator('dl').first()
    const found = await facts.innerText()
    await link.click()
    await expect(page).toHaveURL(/period=2026.*not\.level=Info.*search=get/)
    await expect(page.getByText('Level != Info')).toBeVisible()
    await expect(page.locator('[data-block="view/view-events-explorer"] dl').first()).toHaveText(
      found,
      { useInnerText: true }
    )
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
