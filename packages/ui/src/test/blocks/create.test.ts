import '../reflow.css'

import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import CreateDeployDrawer from '../../../blocks/create/create-deploy-drawer/create-deploy-drawer.vue'
import CreateDeployDrawerBuilding from '../../../blocks/create/create-deploy-drawer/variants/building.vue'
import CreateDeployDrawerDependencies from '../../../blocks/create/create-deploy-drawer/variants/dependencies.vue'
import CreateDrawer from '../../../blocks/create/create-drawer/create-drawer.vue'
import CreateDrawerItemRows from '../../../blocks/create/create-drawer/variants/item-rows.vue'
import CreateDrawerSaveError from '../../../blocks/create/create-drawer/variants/save-error.vue'
import CreateHub from '../../../blocks/create/create-hub/create-hub.vue'
import CreateHubConnectError from '../../../blocks/create/create-hub/variants/connect-error.vue'
import CreateOrganization from '../../../blocks/create/create-page/variants/create-organization.vue'
import CreateService from '../../../blocks/create/create-page/variants/create-service.vue'
import CreateReleaseImpact from '../../../blocks/create/create-release-impact/create-release-impact.vue'
import CreateTicket from '../../../blocks/create/create-ticket/create-ticket.vue'
import EditFunctionArguments from '../../../blocks/edit/edit-function/variants/arguments.vue'
import { useToastRegion } from '../toast-region'

useToastRegion()

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const atWidth = async (width: number): Promise<void> => {
  await page.viewport(width, 900)
  await vi.waitFor(() => expect(window.innerWidth).toBe(width))
  await frame()
}

const headingStart = (name: string): number => {
  const heading = screen.getByRole('heading', { name })
  const range = document.createRange()
  range.selectNodeContents(heading)
  return range.getBoundingClientRect().left
}

afterEach(async () => {
  cleanup()
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
  await page.viewport(1280, 900)
})

describe('create blocks, styled', () => {
  it('starts the hub section headings on the content edge, like a SettingsGroup label', async () => {
    await atWidth(390)
    render(CreateHub)
    const content = screen.getByRole('heading', { name: 'Import from GitHub' }).closest('section')!
    const edge = content.getBoundingClientRect().left
    expect(Math.abs(headingStart('Import from GitHub') - edge)).toBeLessThan(1)
    expect(Math.abs(headingStart('Start from template') - edge)).toBeLessThan(1)
  })

  it('starts the Create service group headings on the edge of their cards', async () => {
    await atWidth(390)
    render(CreateService)
    for (const name of ['General', 'Delivery settings']) {
      const section = screen.getByRole('heading', { name }).closest('section')!
      const card = section.querySelector('[data-testid="card"]')!
      expect(Math.abs(headingStart(name) - card.getBoundingClientRect().left)).toBeLessThan(1)
    }
  })

  it('gives the GitHub connect error more room than the button above it', async () => {
    await atWidth(1280)
    const view = render(CreateHubConnectError)
    const error = view.getByTestId('create-hub__connect-error')
    const button = view.getByRole('button', { name: 'Continue with GitHub' })
    expect(error.getBoundingClientRect().width).toBeGreaterThan(
      button.getBoundingClientRect().width + 80
    )
  })

  it('lays the organization marks out three per row on a phone and six in one row on a wide screen', async () => {
    const rows = () => {
      const marks = screen.getByTestId('create-organization__marks')
      const tops = [...marks.querySelectorAll('input[type="radio"]')].map(
        (input) => input.closest('label')!.getBoundingClientRect().top
      )
      return new Set(tops.map((top) => Math.round(top))).size
    }
    await atWidth(390)
    render(CreateOrganization)
    expect(rows()).toBe(2)
    cleanup()
    await atWidth(1280)
    render(CreateOrganization)
    expect(rows()).toBe(1)
    expect(getComputedStyle(screen.getByText('In the header')).textTransform).toBe('none')
  })

  it('pads the deploy drawer resource rows inside their card', async () => {
    await atWidth(390)
    render(CreateDeployDrawer)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const dialog = await screen.findByRole('dialog')
    const row = await waitFor(() => within(dialog).getAllByTestId('deploy-resources-card__row')[0]!)
    const card = row.closest('[data-testid="card"]')!
    const media = row.querySelector('[data-slot="item-media"]')!.getBoundingClientRect()
    expect(media.left - card.getBoundingClientRect().left).toBeGreaterThan(8)
  })

  it('keeps the building time on one line with room before the spinner', async () => {
    await atWidth(390)
    render(CreateDeployDrawerBuilding)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const dialog = await screen.findByRole('dialog')
    const elapsed = await waitFor(() => within(dialog).getByTestId('build-item__elapsed'))
    const range = document.createRange()
    range.selectNodeContents(elapsed.firstElementChild ?? elapsed)
    expect(range.getClientRects()).toHaveLength(1)
  })

  it('keeps a disabled Deploy on the end edge, with its reason before it', async () => {
    await atWidth(1280)
    render(CreateDeployDrawerDependencies)
    await fireEvent.click(screen.getByRole('button', { name: 'Deploy' }))
    const dialog = await screen.findByRole('dialog')
    const deploy = within(dialog).getByTestId('create-deploy-drawer__deploy')
    expect((deploy as HTMLButtonElement).disabled).toBe(true)
    const row = deploy.parentElement!
    expect(
      Math.abs(row.getBoundingClientRect().right - deploy.getBoundingClientRect().right)
    ).toBeLessThan(2)
  })

  it('shares the Add origin drawer footer row between Cancel and the primary action, ending on the primary, on a phone', async () => {
    await atWidth(390)
    render(CreateDrawerItemRows)
    await fireEvent.click(screen.getByRole('button', { name: 'Add origin' }))
    const dialog = await screen.findByRole('dialog')
    const footer = await waitFor(() => within(dialog).getAllByTestId('panel-footer').at(-1)!)
    const buttons = [...footer.querySelectorAll<HTMLButtonElement>(':scope > button')]
    expect(buttons.map((button) => button.type)).toEqual(['button', 'submit'])
    const [cancel, submit] = buttons.map((button) => button.getBoundingClientRect())
    const box = footer.getBoundingClientRect()
    const style = getComputedStyle(footer)
    const contentStart = box.left + parseFloat(style.paddingLeft)
    const contentEnd = box.right - parseFloat(style.paddingRight)
    expect(submit!.width).toBeLessThan(box.width * 0.75)
    expect(cancel!.width).toBeGreaterThan(box.width * 0.25)
    expect(Math.round(cancel!.top)).toBe(Math.round(submit!.top))
    expect(submit!.left).toBeGreaterThan(cancel!.right)
    expect(Math.abs(cancel!.left - contentStart)).toBeLessThan(1)
    expect(Math.abs(contentEnd - submit!.right)).toBeLessThan(1)
  })

  it('gives the ticket Cancel and Save equal widths on a phone, with neither label cut', async () => {
    await atWidth(390)
    render(CreateTicket)
    const actions = within(screen.getByTestId('save-bar__actions'))
    const cancel = actions.getByRole('button', { name: 'Cancel' })
    const save = actions.getByRole('button', { name: 'Save' })
    const widths = [cancel, save].map((button) => button.getBoundingClientRect().width)
    expect(Math.abs(widths[0]! - widths[1]!)).toBeLessThan(1)
    expect(cancel.getBoundingClientRect().right).toBeLessThan(save.getBoundingClientRect().left)
    for (const el of [cancel, ...cancel.querySelectorAll<HTMLElement>('*')])
      if (el.textContent?.trim() === 'Cancel')
        expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth || el.scrollWidth)
  })

  it('splits the release bar evenly between Cancel and Deploy release on a phone', async () => {
    await atWidth(390)
    render(CreateReleaseImpact)
    const actions = within(screen.getByTestId('save-bar__actions'))
    const cancel = actions.getByText('Cancel').closest('a, button')!.getBoundingClientRect()
    const deploy = actions.getByRole('button', { name: 'Deploy release' }).getBoundingClientRect()
    expect(Math.abs(cancel.width - deploy.width)).toBeLessThan(1)
    expect(Math.abs(cancel.top - deploy.top)).toBeLessThan(1)
  })

  it('lines the drawer save error up with the fields below it', async () => {
    await atWidth(1280)
    render(CreateDrawerSaveError)
    const dialog = await screen.findByRole('dialog')
    const alert = await waitFor(() =>
      within(within(dialog).getByTestId('create-drawer__save-error')).getByRole('alert')
    )
    const field = within(dialog).getAllByRole('textbox')[0]!.closest('[data-slot="field"]')!
    const a = alert.getBoundingClientRect()
    const f = field.getBoundingClientRect()
    expect(Math.abs(a.left - f.left)).toBeLessThan(1.5)
    expect(Math.abs(a.right - f.right)).toBeLessThan(1.5)
  })

  it('draws the domain field at the height of the environment select above it', async () => {
    await atWidth(1280)
    render(CreateDrawerSaveError)
    const dialog = await screen.findByRole('dialog')
    const group = within(dialog)
      .getByDisplayValue('acme-store')
      .closest<HTMLElement>('[data-slot="input-group"]')!
    const select = within(dialog).getAllByRole('combobox')[0]!
    expect(group.offsetHeight).toBe(40)
    expect(select.offsetHeight).toBe(group.offsetHeight)
  })

  it('hugs the Add domain label in a column stack from md, and fills the row on a phone', async () => {
    await atWidth(1280)
    const { container } = render(CreateDrawer)
    container.className = 'flex flex-col'
    const trigger = screen.getByRole('button', { name: 'Add domain' })
    const widthOf = (el: Element) => el.getBoundingClientRect().width
    expect(widthOf(trigger)).toBeLessThan(widthOf(container) / 2)
    await atWidth(390)
    expect(widthOf(trigger)).toBe(widthOf(container))
  })

  it.each(['ltr', 'rtl'] as const)(
    'starts the function document toolbar on the page tabs inset, with no overflow (%s)',
    async (dir) => {
      await atWidth(1280)
      document.documentElement.dir = dir
      try {
        render(EditFunctionArguments)
        const tablist = screen.getByRole('tablist')
        const toolbar = screen.getAllByRole('radiogroup')[0]!
        const edge = (el: Element) =>
          dir === 'rtl' ? el.getBoundingClientRect().right : el.getBoundingClientRect().left
        const firstTab = within(tablist).getAllByRole('tab')[0]!
        expect(Math.abs(edge(toolbar) - edge(firstTab))).toBeLessThan(1.5)
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
          document.documentElement.clientWidth
        )
      } finally {
        document.documentElement.dir = 'ltr'
      }
    }
  )
})
