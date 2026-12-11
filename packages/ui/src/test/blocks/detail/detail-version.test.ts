import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type Component, defineComponent, h } from 'vue'

import DetailVersion, {
  type VersionDetailVersion
} from '../../../../blocks/detail/detail-version/detail-version.vue'
import {
  versionActions,
  type VersionState
} from '../../../../blocks/detail/detail-version/lib/version-actions'
import DeviceGroups from '../../../../blocks/detail/detail-version/variants/device-groups.vue'
import EnvironmentCrumb from '../../../../blocks/detail/detail-version/variants/environment-crumb.vue'
import Revert from '../../../../blocks/detail/detail-version/variants/revert.vue'
import VersionHistory from '../../../../blocks/detail/detail-version/variants/version-history.vue'
import ConsoleLayout from '../../../components/layout/console-layout/console-layout.vue'
import { useToastRegion } from '../../toast-region'

useToastRegion()

afterEach(() => cleanup())

const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button, a')).find(
    (button) => button.textContent?.trim() === text
  ) as HTMLElement

const inConsoleLayout = (page: Component) =>
  defineComponent({
    render: () =>
      h(
        ConsoleLayout,
        { breadcrumbs: [{ label: 'Resources', href: '/resources' }] },
        { default: () => h(page) }
      )
  })

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})
describe('detail-version#DeviceGroups', () => {
  it('validates the add drawer, bubbles the group as item-submit and closes', async () => {
    const view = render(DetailVersion, { props: { tab: 'device-groups' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Add device group' }))
    const drawer = await screen.findByRole('dialog', { name: 'Add device group' })
    const submit = drawer.querySelector<HTMLButtonElement>('button[type="submit"]')!
    await fireEvent.click(submit)
    expect(await screen.findByText('Enter a name for the device group.')).toBeTruthy()
    await fireEvent.update(screen.getByRole('textbox', { name: 'Name' }), 'smart-tv')
    await fireEvent.update(
      screen.getByRole('textbox', { name: 'Regular expression' }),
      '(SmartTV|Tizen)'
    )
    await fireEvent.click(submit)
    const [[event, item]] = view.emitted('item-submit') as [
      [Event, { list: string; record: { id: string; name: string; userAgent: string } }]
    ]
    expect(event).toBeInstanceOf(Event)
    expect(item.list).toBe('device-groups')
    expect(item.record).toMatchObject({ id: '', name: 'smart-tv', userAgent: '(SmartTV|Tizen)' })
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Add device group' })).toBeNull()
    )
  })

  it('keeps the drawer open with the error while the save fails, and renders the records it is given', async () => {
    const record = {
      id: '9',
      name: 'smart-tv',
      userAgent: '(SmartTV)',
      author: 'Jane Doe',
      modifiedAt: '2026-11-08T12:00:00Z'
    }
    const view = render(DetailVersion, {
      props: { tab: 'device-groups', lists: { deviceGroups: { records: [record] } } }
    })
    expect(view.queryByRole('button', { name: 'mobile' })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'smart-tv' }))
    const drawer = await screen.findByRole('dialog', { name: 'Edit device group' })
    await fireEvent.click(drawer.querySelector<HTMLButtonElement>('button[type="submit"]')!)
    await view.rerender({
      tab: 'device-groups',
      lists: { deviceGroups: { records: [record], saving: true } }
    })
    await view.rerender({
      tab: 'device-groups',
      lists: { deviceGroups: { records: [record], error: 'The name is taken.' } }
    })
    expect(await within(drawer).findByText('The name is taken.')).toBeTruthy()
    expect(screen.getByRole('dialog', { name: 'Edit device group' })).toBeTruthy()
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Remove' }))
    const [[, removed]] = view.emitted('item-remove') as [[MouseEvent, { record: { id: string } }]]
    expect(removed.record.id).toBe('9')
  })
})

describe('detail-version#Building', () => {
  it('shows the build run, locks the settings and emits cancel-build', async () => {
    const view = render(DetailVersion, { props: { building: true } })
    const bar = view.getByTestId('version-detail-bar')
    expect(bar.textContent).toContain('Building ADA8FMMR…')
    expect(within(bar).queryByRole('button', { name: 'Save and build' })).toBeNull()
    expect(view.getByRole('textbox', { name: 'Name' }).matches(':disabled')).toBe(true)
    await fireEvent.click(within(bar).getByRole('button', { name: 'Cancel build' }))
    expect(view.emitted('cancel-build')).toHaveLength(1)
  })
})

describe('detail-version model', () => {
  it('takes its tabs and save actions as props', async () => {
    const view = render(DetailVersion, {
      props: {
        tabs: [
          { value: 'main-settings', label: 'General' },
          { value: 'rules-engine', label: 'Rules' }
        ],
        actions: [{ value: 'save', label: 'Save' }]
      }
    })
    expect(view.getAllByRole('tab').map((tab) => tab.textContent?.trim())).toEqual([
      'General',
      'Rules'
    ])
    expect(view.getByRole('button', { name: 'Save' })).toBeTruthy()
  })

  it('emits update:settings on each edit', async () => {
    const view = render(DetailVersion)
    await fireEvent.update(view.getByRole('textbox', { name: 'Name' }), 'shop')
    const updates = view.emitted('update:settings') as [[{ name: string }]]
    expect(updates.at(-1)![0].name).toBe('shop')
  })
})

describe('detail/detail-version', () => {
  it('opens earlier versions as links and marks the viewed one as the current page', () => {
    render(Revert)
    const history = document.querySelector('[aria-current="page"]') as HTMLAnchorElement
    expect(history.tagName).toBe('A')
    expect(history.getAttribute('href')).toBe('/resources/1784552864/versions/AK7D0ZX4')
  })

  it('tells a filter with no match apart from an empty list', async () => {
    const view = render(DeviceGroups)
    const root = view.container as HTMLElement
    await userEvent.type(
      view.getByRole('combobox', { name: 'Filter device groups' }),
      'zzz-none{Enter}'
    )
    await waitFor(() => expect(root.textContent).toContain('No matching device groups'))
    await fireEvent.click(buttonByText('Clear filters', root))
    await waitFor(() => expect(root.textContent).not.toContain('No matching device groups'))
  })
})

describe('detail-version#EnvironmentCrumb', () => {
  it('names the environment and the version crumbs', async () => {
    render(inConsoleLayout(EnvironmentCrumb))
    const header = within(screen.getByTestId('console-layout__header'))
    await waitFor(() =>
      expect(header.getByRole('combobox', { name: 'Switch environment' })).toBeTruthy()
    )
    expect(header.getByRole('combobox', { name: 'Switch version' })).toBeTruthy()
    const environments = screen.getAllByRole('combobox', { name: 'Switch environment' })
    expect(environments).toHaveLength(2)
    for (const trigger of environments) expect(trigger.textContent).toContain('Production')
    expect(screen.getAllByRole('combobox', { name: 'Switch version' })).toHaveLength(2)
  })
})

describe('detail-version version picker', () => {
  it('closes on Escape from the search field and moves into the versions on ArrowDown', async () => {
    render(DeviceGroups)
    const trigger = screen.getByRole('combobox', { name: 'Switch version' })
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    const search = await screen.findByRole('textbox', { name: 'Search versions' })
    await waitFor(() => expect(document.activeElement).toBe(search))
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('option'))
    search.focus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'))
    expect(document.activeElement).toBe(trigger)
  })
})

describe('detail-version#Creating', () => {
  it('tags the new copy as creating, never as the deployed version it copies', async () => {
    const { default: Creating } =
      await import('../../../../blocks/detail/detail-version/variants/creating.vue')
    render(Creating)
    const actions = screen.getByTestId('page-tabs__actions')
    expect(actions.textContent).toContain('Creating')
    expect(actions.textContent).not.toContain('Deployed')
  })
})

describe('detail-version#CacheSettings', () => {
  it('renders the cache settings panel inside the version page and opens a row in the drawer', async () => {
    const { default: CacheSettings } =
      await import('../../../../blocks/detail/detail-version/variants/cache-settings.vue')
    render(CacheSettings)
    expect(screen.getByTestId('version-detail-bar')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Add cache settings' })).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'static-assets' }))
    expect(await screen.findByRole('dialog', { name: 'Edit cache settings' })).toBeTruthy()
  })
})

describe('detail-version resource names', () => {
  it.each(['source', 'device-groups', 'cache-settings', 'functions-instances'])(
    'opens every linked row from its name in %s, which reads as text and names itself in full on hover',
    async (variant) => {
      const { default: Variant } = (await import(
        `../../../../blocks/detail/detail-version/variants/${variant}.vue`
      )) as { default: Component }
      const { container } = render(Variant)
      expect(container.querySelector('td [data-variant="link"]')).toBeNull()
      const links = Array.from(
        container.querySelectorAll<HTMLElement>('td button[data-testid="table-cell-link__link"]')
      )
      expect(links.length).toBeGreaterThan(0)
      const name = links[0]!.textContent!.trim()
      await userEvent.hover(links[0]!)
      await waitFor(() =>
        expect(document.body.querySelector('[role=tooltip]')?.textContent).toContain(name)
      )
    }
  )
})

describe('detail-version data', () => {
  const versions: VersionDetailVersion[] = [
    {
      id: 'B2DRAFT1',
      name: 'B2DRAFT1',
      state: 'draft',
      comment: 'Tune the cache',
      author: 'Jane Doe',
      createdAt: '2026-11-10T10:00:00Z'
    },
    {
      id: 'B1LIVE01',
      name: 'B1LIVE01',
      state: 'deployed',
      comment: 'Initial release',
      author: 'Alex Morgan',
      createdAt: '2026-11-08T12:00:00Z',
      createdOn: 'Nov 14, 2026'
    },
    {
      id: 'B0OLD001',
      name: 'B0OLD001',
      state: 'ready',
      comment: 'First import',
      author: 'Sam Lee',
      createdAt: '2026-11-03T12:00:00Z'
    }
  ]
  const settings = { name: 'acme-store', active: true, modules: { cache: true } }

  it('renders the versions it is given and emits save with the draft settings', async () => {
    const view = render(DetailVersion, { props: { versions, settings, historyOpen: true } })
    const history = view.getByTestId('version-detail-history')
    expect(history.textContent).toContain('B1LIVE01')
    expect(history.textContent).toContain('Initial release')
    expect(document.body.textContent).not.toContain('ADA8FMMR')
    expect((view.getByRole('textbox', { name: 'Name' }) as HTMLInputElement).value).toBe(
      'acme-store'
    )
    await fireEvent.click(view.getByRole('button', { name: 'Save and build' }))
    const [[event, payload]] = view.emitted('save') as [
      [MouseEvent, { action: string; settings: typeof settings }]
    ]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(payload.action).toBe('build')
    expect(payload.settings.name).toBe('acme-store')
  })

  it('emits redeploy on a deployed version and revert after the confirmation', async () => {
    const deployed = render(DetailVersion, { props: { versions, versionId: 'B1LIVE01' } })
    await fireEvent.click(deployed.getByRole('button', { name: 'Redeploy' }))
    expect(deployed.emitted('redeploy')).toHaveLength(1)
    deployed.unmount()

    const earlier = render(DetailVersion, { props: { versions, versionId: 'B0OLD001' } })
    await fireEvent.click(earlier.getByRole('button', { name: 'Revert to B0OLD001' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Revert to B0OLD001?' })
    expect(dialog.textContent).toContain('What changes against B1LIVE01')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Revert to B0OLD001' }))
    const [[, version]] = earlier.emitted('revert') as [[MouseEvent, VersionDetailVersion]]
    expect(version.id).toBe('B0OLD001')
  })

  it('runs a menu action directly and emits it with the version id', async () => {
    const view = render(DetailVersion, { props: { versions, versionId: 'B0OLD001' } })
    const primary = view.getByTestId('version-detail-bar__actions__primary')
    expect(primary.textContent).toContain('Revert to B0OLD001')
    await fireEvent.click(view.getByTestId('version-detail-bar__actions__toggle'))
    const archive = await waitFor(() =>
      Array.from(document.body.querySelectorAll<HTMLElement>('[role^="menuitem"]')).find((item) =>
        item.textContent?.includes('Archive')
      )!
    )
    await fireEvent.click(archive)
    const [[, request]] = view.emitted('action') as [[MouseEvent, unknown]]
    expect(request).toEqual({ action: 'archive', versionId: 'B0OLD001' })
    expect(primary.textContent).toContain('Revert to B0OLD001')
  })

  it('offers Deploy on a ready version when revert is turned off', async () => {
    const view = render(DetailVersion, {
      props: { versions, versionId: 'B0OLD001', revertable: false }
    })
    await fireEvent.click(view.getByTestId('version-detail-bar__actions__primary'))
    const [[, request]] = view.emitted('action') as [[MouseEvent, unknown]]
    expect(request).toEqual({ action: 'deploy', versionId: 'B0OLD001' })
  })

  it('emits open-version from a history link and moves the version in place', async () => {
    class UntouchedClick extends MouseEvent {
      override preventDefault() {}
    }
    const stay = (event: Event) => Event.prototype.preventDefault.call(event)
    window.addEventListener('click', stay)
    const view = render(DetailVersion, {
      props: { versions, versionId: 'B1LIVE01', historyOpen: true }
    })
    const link = view.container.querySelector<HTMLAnchorElement>(
      '[data-testid="version-detail-history"] a[href$="/versions/B0OLD001"]'
    )!
    link.dispatchEvent(new UntouchedClick('click', { bubbles: true, cancelable: true }))
    window.removeEventListener('click', stay)
    const [[, id]] = view.emitted('open-version') as [[Event, string]]
    expect(id).toBe('B0OLD001')
    await waitFor(() => expect(view.emitted('update:versionId')?.[0]).toEqual(['B0OLD001']))
  })

  it('keeps a space before every quoted name in the detail samples', () => {
    const samples = import.meta.glob<string>('../../../../blocks/detail/*/sample.ts', {
      query: '?raw',
      import: 'default',
      eager: true
    })
    expect(Object.keys(samples).length).toBeGreaterThan(3)
    for (const source of Object.values(samples)) expect(source).not.toMatch(/[A-Za-z]"[A-Z]/)
  })
})

describe('detail-version#VersionHistory', () => {
  it('reads its relative times from the sample clock, so a prerendered page hydrates the same text', () => {
    const history = () => screen.getByTestId('version-detail-history').textContent
    render(VersionHistory)
    const now = history()
    expect(now).toMatch(/ago|yesterday/)
    cleanup()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2031-01-01T00:00:00Z'))
    try {
      render(VersionHistory)
      expect(history()).toEqual(now)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('detail-version versionActions', () => {
  const saveActions = [
    { value: 'build' as const, label: 'Save and build' },
    { value: 'save' as const, label: 'Save' }
  ]
  const shape = (state: VersionState, revertTo?: string) => {
    const actions = versionActions(state, { saveActions, revertTo })
    return [actions.primary?.value, actions.menu.map((entry) => entry.value)]
  }

  it('maps every state to its primary action and menu', () => {
    expect(shape('draft')).toEqual(['save-and-build', ['save', 'delete-version']])
    expect(shape('failed')).toEqual(['save-and-build', ['save', 'delete-version']])
    expect(shape('building')).toEqual(['cancel-build', []])
    expect(shape('ready')).toEqual(['deploy', ['new-version', 'archive', 'delete-version']])
    expect(shape('ready', 'B0')).toEqual(['revert', ['new-version', 'archive', 'delete-version']])
    expect(shape('deploying')).toEqual([undefined, []])
    expect(shape('deployed')).toEqual(['redeploy', ['new-version']])
    expect(shape('archived')).toEqual(['new-version', ['delete-version']])
  })
})

describe('detail-version loading and errors', () => {
  it('shows the resource page wire while loading, never the sample', () => {
    const view = render(DetailVersion, { props: { loading: true } })
    const status = view.getByTestId('resource-page-skeleton')
    expect(status).toHaveAttribute('role', 'status')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status.textContent).toContain('Loading version.')
    expect(view.queryByTestId('version-detail-bar')).toBeNull()
  })

  it('names the version in the permission state and quotes the request ID', () => {
    const view = render(DetailVersion, {
      props: { versionId: 'AEO25I38', error: { status: 401, requestId: 'req_9' } }
    })
    const state = view.getByTestId('resource-error-state')
    expect(state.dataset['type']).toBe('permission')
    expect(state.textContent).toContain("You don't have access to version AEO25I38")
    expect(state.textContent).toContain('req_9')
    expect(view.queryByTestId('version-detail-bar')).toBeNull()
  })

  it('renders not found for a 404 and Retry for anything else', async () => {
    const view = render(DetailVersion, { props: { error: { status: 404 } } })
    expect(view.getByTestId('resource-error-state').dataset['type']).toBe('not-found')
    await view.rerender({ error: { status: 500, title: 'The version did not load' } })
    expect(view.getByTestId('resource-error-state').textContent).toContain(
      'The version did not load'
    )
    await fireEvent.click(view.getByRole('button', { name: 'Retry' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })
})

describe('detail-version list drawer leave guard', () => {
  it('closes a clean drawer at once and asks before closing a dirty one', async () => {
    render(DetailVersion, { props: { tab: 'device-groups' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Add device group' }))
    let drawer = await screen.findByRole('dialog', { name: 'Add device group' })
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Cancel' }))
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Add device group' })).toBeNull()
    )
    expect(screen.queryByRole('alertdialog')).toBeNull()

    await fireEvent.click(screen.getByRole('button', { name: 'Add device group' }))
    drawer = await screen.findByRole('dialog', { name: 'Add device group' })
    await fireEvent.update(within(drawer).getByRole('textbox', { name: 'Name' }), 'smart-tv')
    await fireEvent.click(within(drawer).getByRole('button', { name: 'Cancel' }))
    const dialog = await screen.findByRole('alertdialog')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(screen.getByRole('dialog', { name: 'Add device group' })).toBeTruthy()

    await fireEvent.click(within(drawer).getByRole('button', { name: 'Cancel' }))
    await fireEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Discard changes'
      })
    )
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Add device group' })).toBeNull()
    )
  })
})
