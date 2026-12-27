import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import CreateDeployProgressDialog from '../../../../blocks/create/create-deploy-progress-dialog/create-deploy-progress-dialog.vue'
import {
  sampleDeployedItems,
  samplePartialItems,
  sampleResourceName,
  sampleRunningItems
} from '../../../../blocks/create/create-deploy-progress-dialog/sample'
import DeployProgressDrop from '../../../../blocks/create/create-deploy-progress-dialog/variants/drop.vue'
import DeployProgressHandoff from '../../../../blocks/create/create-deploy-progress-dialog/variants/handoff.vue'
import { announced } from '../../announcer'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const wait = { timeout: 4000 }
const visible = { ignore: '[aria-live], script, style' }
const footerButton = (dialog: HTMLElement, label: string) =>
  within(dialog)
    .getAllByRole('button', { name: label })
    .find((button) => button.textContent?.trim() === label) as HTMLElement
const sampleProps = { items: sampleRunningItems, resourceName: sampleResourceName }

describe('create-deploy-progress-dialog', () => {
  it('lets the user hide the dialog while the run goes on and reopen it', async () => {
    render(CreateDeployProgressDialog, { props: sampleProps })
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('list', { name: 'Deployment Settings' })).toBeTruthy()
    const hide = within(dialog).getByRole('button', { name: 'Hide' })
    expect(hide.hasAttribute('disabled')).toBe(false)
    expect(screen.queryByText(/It keeps running if you leave/, visible)).toBeNull()
    await fireEvent.click(hide)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), wait)
    expect(await screen.findByText(/It keeps running if you leave/, visible, wait)).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Show progress' }))
    expect(await screen.findByRole('dialog')).toBeTruthy()
    await waitFor(
      () => expect(screen.queryByText(/It keeps running if you leave/, visible)).toBeNull(),
      wait
    )
  })
  it('returns focus to Show progress when the dialog that opened on load closes on Escape', async () => {
    render(CreateDeployProgressDialog, { props: sampleProps })
    const dialog = await screen.findByRole('dialog')
    within(dialog).getByRole('button', { name: 'Hide' }).focus()
    await fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), wait)
    await waitFor(
      () =>
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Show progress' })),
      wait
    )
  })

  it('renders the run it is given and emits retry with the failed rows', async () => {
    const view = render(CreateDeployProgressDialog, {
      props: { ...sampleProps, items: samplePartialItems }
    })
    const dialog = await screen.findByRole('dialog')
    expect(
      within(dialog).getByRole('heading', { name: 'Deployed 4 of 5 Deployment Settings' })
    ).toBeTruthy()
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Try failed again' }))
    const [event, failed] = view.emitted<unknown[]>('retry')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(failed).toEqual(samplePartialItems.filter((item) => item.status === 'failed'))
  })

  it('ends a partial failure footer with Try failed again after Close and drops the bar once the run is over', async () => {
    render(CreateDeployProgressDialog, { props: { ...sampleProps, items: samplePartialItems } })
    const dialog = await screen.findByRole('dialog')
    const retry = within(dialog).getByRole('button', { name: 'Try failed again' })
    const close = footerButton(dialog, 'Close')
    expect(retry.getAttribute('data-variant')).toBe('secondary')
    expect(close.getAttribute('data-variant')).toBe('outline')
    expect(close.compareDocumentPosition(retry) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(dialog).queryByTestId('create-deploy-progress-dialog__progress')).toBeNull()
  })

  it('disables a status filter with nothing in it, keeping All', async () => {
    render(CreateDeployProgressDialog, { props: { ...sampleProps, items: samplePartialItems } })
    const dialog = await screen.findByRole('dialog')
    const option = (name: RegExp) =>
      within(dialog)
        .getAllByTestId('toggle-group__option')
        .find((element) => name.test((element.textContent ?? '').trim())) as HTMLElement
    expect(option(/^All$/).hasAttribute('disabled')).toBe(false)
    expect(option(/Remaining 0/).hasAttribute('disabled')).toBe(true)
    expect(option(/Failed 1/).hasAttribute('disabled')).toBe(false)
  })

  it('drops the filter and the partial-failure sentence when every deploy succeeded', async () => {
    render(CreateDeployProgressDialog, { props: { ...sampleProps, items: sampleDeployedItems } })
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).queryByRole('group', { name: 'Filter deploys by status' })).toBeNull()
    expect(
      within(dialog).queryByRole('radiogroup', { name: 'Filter deploys by status' })
    ).toBeNull()
    expect(dialog.textContent).not.toContain('the ones that succeeded stay live')
    expect(footerButton(dialog, 'Close').getAttribute('data-variant')).toBe('primary')
  })

  it('follows the rows the page passes instead of a timer', async () => {
    const one = [
      {
        id: 'acme',
        name: 'acme-settings',
        environments: 'Production',
        status: 'deploying' as const
      }
    ]
    const view = render(CreateDeployProgressDialog, { props: { ...sampleProps, items: one } })
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Deploying… 0 of 1 done' })).toBeTruthy()
    expect(within(dialog).queryByText(sampleRunningItems[0].name)).toBeNull()
    await view.rerender({ items: [{ ...one[0], status: 'done' as const }] })
    expect(
      within(dialog).getByRole('heading', { name: 'Deployed 1 Deployment Setting' })
    ).toBeTruthy()
    expect(announced()).toBe('Deployed 1 Deployment Setting')
  })

  it('Drop: confirms the dropped folder, then runs it in the progress dialog with no toast while it shows', async () => {
    render(DeployProgressDrop)
    const confirm = await screen.findByRole('dialog', { name: 'New production deployment' })
    const dropped = within(confirm).getByRole('list', { name: 'Dropped files' })
    expect(dropped.querySelectorAll('[data-slot="file-size"]').length).toBeGreaterThan(0)
    expect(screen.queryByText(/It keeps running if you leave/, visible)).toBeNull()
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Deploy to production' }))
    const progress = await screen.findByRole('dialog', { name: /Deploying… 0 of 2 done/ }, wait)
    expect(within(progress).getByRole('button', { name: 'Hide' })).toBeTruthy()
    expect(screen.queryByText(/It keeps running if you leave/, visible)).toBeNull()
    await fireEvent.click(within(progress).getByRole('button', { name: 'Hide' }))
    expect(await screen.findByText(/It keeps running if you leave/, visible, wait)).toBeTruthy()
  })

  it('renames its actions and filter through labels', async () => {
    render(CreateDeployProgressDialog, {
      props: {
        ...sampleProps,
        labels: {
          hide: 'Ocultar',
          filterLabel: 'Filtrar por status',
          showProgress: 'Ver progresso'
        }
      }
    })
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('button', { name: 'Ocultar' })).toBeTruthy()
    expect(within(dialog).getByLabelText('Filtrar por status')).toBeTruthy()
    expect(within(dialog).getByRole('list', { name: 'Deployment Settings' })).toBeTruthy()
  })
})

describe('create-deploy-progress-dialog target list and statuses', () => {
  it.each([
    ['every deploy succeeded', { a: 'done', b: 'done' }],
    ['one deploy failed', { a: 'done', b: 'failed' }]
  ])('lists every row again when a run filtered by Remaining ends and %s', async (_, statuses) => {
    const items = [
      { id: 'a', name: 'settings-a', environments: 'Production' },
      { id: 'b', name: 'settings-b', environments: 'Preview' }
    ]
    const view = render(CreateDeployProgressDialog, {
      props: { ...sampleProps, items, statuses: { a: 'done', b: 'deploying' } }
    })
    const dialog = await screen.findByRole('dialog')
    await fireEvent.click(within(dialog).getByText(/^Remaining 1$/))
    const rows = () =>
      within(within(dialog).getByRole('list', { name: 'Deployment Settings' })).getAllByRole(
        'listitem'
      )
    await waitFor(() => expect(rows()).toHaveLength(1))
    await view.rerender({ statuses })
    await waitFor(() => expect(rows()).toHaveLength(2))
  })

  it('takes handed-off targets with per-target status and message', async () => {
    const targets = [
      { id: 'a', name: 'settings-a', environments: 'Production, 1 project' },
      { id: 'b', name: 'settings-b', environments: 'Preview, 1 project' }
    ]
    render(CreateDeployProgressDialog, {
      props: {
        ...sampleProps,
        items: targets,
        statuses: { a: 'done', b: 'failed' },
        messages: { b: 'It kept its version.' }
      }
    })
    const dialog = await screen.findByRole('dialog')
    await waitFor(() => expect(dialog.textContent).toContain('Deployed 1 of 2 Deployment Settings'))
    expect(dialog.textContent).toContain('It kept its version.')
  })

  it('starts targets with no status as queued, each status in a StatusIndicator', async () => {
    render(CreateDeployProgressDialog, {
      props: {
        ...sampleProps,
        items: [{ id: 'a', name: 'settings-a', environments: 'Production' }]
      }
    })
    const dialog = await screen.findByRole('dialog')
    const status = dialog.querySelector('[data-slot="status-indicator"]')
    expect(status?.textContent).toContain('Queued')
  })

  it('Handoff: plays the handed-off targets one by one, fails the last and retries it', async () => {
    render(DeployProgressHandoff)
    const dialog = await screen.findByRole('dialog')
    const list = within(dialog).getByRole('list', { name: 'Deployment Settings' })
    expect(list.textContent).toContain('shared-storefront')
    expect(list.textContent).toContain('storefront-waf')
    expect(within(dialog).getByRole('heading', { name: 'Deploying… 0 of 3 done' })).toBeTruthy()
    const retry = await within(dialog).findByRole(
      'button',
      { name: 'Try failed again' },
      { timeout: 8000 }
    )
    expect(
      within(dialog).getByRole('heading', { name: 'Deployed 2 of 3 Deployment Settings' })
    ).toBeTruthy()
    await fireEvent.click(retry)
    await waitFor(
      () =>
        expect(
          within(dialog).getByRole('heading', { name: 'Deployed 3 Deployment Settings' })
        ).toBeTruthy(),
      { timeout: 8000 }
    )
  }, 20000)
})

describe('create-deploy-progress-dialog with no data', () => {
  it('says the run has nothing yet, names no resource and shows no sample', async () => {
    render(CreateDeployProgressDialog)
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Nothing to deploy' })).toBeTruthy()
    expect(document.body.textContent).not.toContain('web-app')
    expect(document.body.textContent).not.toContain(sampleRunningItems[0].name)
  })
})
