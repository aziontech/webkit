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
import ListControls from '../../../../blocks/detail/detail-version/parts/list-controls.vue'
import {
  sampleEnvironments,
  sampleResource,
  sampleVersionPage
} from '../../../../blocks/detail/detail-version/sample'
import Deployed from '../../../../blocks/detail/detail-version/variants/deployed.vue'
import LiveUnknown from '../../../../blocks/detail/detail-version/variants/live-unknown.vue'
import NotFound from '../../../../blocks/detail/detail-version/variants/not-found.vue'
import Revert from '../../../../blocks/detail/detail-version/variants/revert.vue'
import UnknownState from '../../../../blocks/detail/detail-version/variants/unknown-state.vue'
import { VERSION_COPY } from '../../../../blocks/detail/detail-version/version-copy'
import ConsoleLayout from '../../../components/layout/console-layout/console-layout.vue'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'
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
describe('detail-version Device Groups tab', () => {
  it('validates the add drawer, bubbles the group as item-submit and closes', async () => {
    const view = render(DetailVersion, { props: { ...sampleVersionPage, tab: 'device-groups' } })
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
      props: {
        ...sampleVersionPage,
        tab: 'device-groups',
        lists: { deviceGroups: { records: [record] } }
      }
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
  })
})

describe('detail-version removes', () => {
  it.each([
    ['device-groups', 'deviceGroups', 'mobile', 'Remove device group'],
    ['cache-settings', 'cacheSettings', 'api-bypass', 'Remove cache settings'],
    [
      'functions-instances',
      'functionInstances',
      sampleVersionPage.lists.functionInstances.records[0]!.name,
      'Remove function instance'
    ]
  ] as const)(
    'keeps a record of %s until the server confirms, and shows why it was refused',
    async (tab, key, name, title) => {
      const view = render(DetailVersion, { props: { ...sampleVersionPage, tab } })
      const list = sampleVersionPage.lists[key]
      let state: Record<string, unknown> = { ...list }
      const drawer = () => document.querySelector<HTMLElement>('[role="dialog"]')
      await expectDeleteWaits({
        view: {
          emitted: () => view.emitted() as Record<string, unknown[]>,
          rerender: (props) => {
            state = { ...state, ...props }
            return view.rerender({ tab, lists: { ...sampleVersionPage.lists, [key]: state } })
          }
        },
        event: 'item-remove',
        ask: async () => {
          if (!drawer())
            await fireEvent.click(
              Array.from(view.container.querySelectorAll('table button')).find(
                (button) => button.textContent?.trim() === name
              )!
            )
          await waitFor(() => expect(drawer()).not.toBeNull())
          await fireEvent.click(within(drawer()!).getByText('Remove'))
          await waitFor(() =>
            expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain(title)
          )
        },
        confirm: 'Remove',
        listed: () => view.container.querySelector('table')!.textContent!.includes(name),
        removed: { records: list.records.filter((record) => record.name !== name) }
      })
      const [, item] = view.emitted<unknown[]>('item-remove')![0] as [
        MouseEvent,
        { list: string; record: { name: string } }
      ]
      expect(item.list).toBe(tab)
      expect(item.record.name).toBe(name)
      await waitFor(() => expect(drawer()).toBeNull())
    }
  )
})

describe('detail-version#Building', () => {
  it('shows the build run, locks the settings and emits cancel-build', async () => {
    const view = render(DetailVersion, { props: { ...sampleVersionPage, building: true } })
    const bar = view.getByTestId('version-detail-bar')
    expect(bar.textContent).toContain('Building ADA8FMMR…')
    expect(within(bar).queryByRole('button', { name: 'Save and build' })).toBeNull()
    expect(view.queryByRole('textbox', { name: 'Name' })).toBeNull()
    expect(
      within(view.getByRole('region', { name: 'Version settings' })).getByText('Read-only')
    ).toBeTruthy()
    await fireEvent.click(within(bar).getByRole('button', { name: 'Cancel build' }))
    expect(view.emitted('cancel-build')).toHaveLength(1)
  })
})

describe('detail-version model', () => {
  it('takes its tabs and save actions as props', async () => {
    const view = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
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
    const view = render(DetailVersion, { props: sampleVersionPage })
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
    const view = render(DetailVersion, { props: { ...sampleVersionPage, tab: 'device-groups' } })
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

describe('detail-version environment crumb', () => {
  it('names the environment and the version crumbs', async () => {
    render(inConsoleLayout(Deployed))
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
    render(DetailVersion, { props: { ...sampleVersionPage, tab: 'device-groups' } })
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
  it.each(['source', 'device-groups', 'cache-settings', 'functions-instances'] as const)(
    'opens every linked row from its name in %s, which reads as text and names itself in full on hover',
    async (tab) => {
      const { container } = render(DetailVersion, { props: { ...sampleVersionPage, tab } })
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
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, settings, historyOpen: true }
    })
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
    const deployed = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, versionId: 'B1LIVE01' }
    })
    await fireEvent.click(deployed.getByRole('button', { name: 'Redeploy' }))
    expect(deployed.emitted('redeploy')).toHaveLength(1)
    deployed.unmount()

    const earlier = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, versionId: 'B0OLD001' }
    })
    await fireEvent.click(earlier.getByRole('button', { name: 'Revert to B0OLD001' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Revert to B0OLD001?' })
    expect(dialog.textContent).toContain('What changes against B1LIVE01')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Revert to B0OLD001' }))
    const [[, version]] = earlier.emitted('revert') as [[MouseEvent, VersionDetailVersion]]
    expect(version.id).toBe('B0OLD001')
  })

  it('runs a menu action directly and emits it with the version id', async () => {
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, versionId: 'B0OLD001' }
    })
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

  it('offers Deploy on a ready version when revert is turned off, behind a confirmation', async () => {
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, versionId: 'B0OLD001', revertable: false }
    })
    await fireEvent.click(view.getByTestId('version-detail-bar__actions__primary'))
    expect(view.emitted('action')).toBeUndefined()
    const dialog = await screen.findByRole('alertdialog', { name: 'Deploy B0OLD001?' })
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy B0OLD001' }))
    const [[, request]] = view.emitted('action') as [[MouseEvent, unknown]]
    expect(request).toEqual({ action: 'deploy', versionId: 'B0OLD001' })
  })

  it('keeps a failed build editable and an archived version read-only', async () => {
    const failed = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
        versions: [{ ...versions[0]!, state: 'failed' as const }],
        versionId: 'B2DRAFT1'
      }
    })
    const failedBar = failed.getByTestId('version-detail-bar')
    expect(failedBar.textContent).toContain('Build failed')
    expect(failed.getByRole('textbox', { name: 'Name' })).toBeTruthy()
    expect(within(failedBar).getByRole('button', { name: 'Save and build' })).toBeTruthy()
    failed.unmount()

    const archived = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
        versions: [{ ...versions[2]!, state: 'archived' as const }],
        versionId: 'B0OLD001'
      }
    })
    expect(archived.getByTestId('version-detail-bar').textContent).toContain(
      'Viewing an archived version'
    )
    expect(archived.queryByRole('textbox', { name: 'Name' })).toBeNull()
    await fireEvent.click(archived.getByTestId('version-detail-bar__actions__primary'))
    expect(archived.emitted('add-version')).toHaveLength(1)
  })

  it('reports New version and Add environment from the switchers action rows', async () => {
    const view = render(DetailVersion, { props: sampleVersionPage })
    await fireEvent.click(view.getAllByRole('combobox', { name: 'Switch version' })[0]!)
    await fireEvent.click(await screen.findByTestId('select-content__action'))
    expect(view.emitted('add-version')).toHaveLength(1)
    view.unmount()
    const crumb = render(DetailVersion, {
      props: { ...sampleVersionPage, environments: sampleEnvironments }
    })
    await fireEvent.click(crumb.getAllByRole('combobox', { name: 'Switch environment' })[0]!)
    await fireEvent.click(await screen.findByTestId('select-content__action'))
    expect(crumb.emitted('add-environment')).toHaveLength(1)
  })

  it('forwards Refresh and Columns of a list tab with the list', async () => {
    const view = render(DetailVersion, { props: { ...sampleVersionPage, tab: 'device-groups' } })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    await fireEvent.click(view.getByRole('button', { name: 'Columns' }))
    expect((view.emitted('refresh') as [[MouseEvent, string]])[0][1]).toBe('device-groups')
    expect((view.emitted('columns') as [[MouseEvent, string]])[0][1]).toBe('device-groups')
  })

  it('emits open-version from a history link and moves the version in place', async () => {
    class UntouchedClick extends MouseEvent {
      override preventDefault() {}
    }
    const stay = (event: Event) => Event.prototype.preventDefault.call(event)
    window.addEventListener('click', stay)
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, versionId: 'B1LIVE01', historyOpen: true }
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

describe('detail-version version history', () => {
  it('reads its relative times from the clock it is given, so a prerendered page hydrates the same text', () => {
    const history = () => screen.getByTestId('version-detail-history').textContent
    render(DetailVersion, { props: { ...sampleVersionPage, historyOpen: true } })
    const now = history()
    expect(now).toMatch(/ago|yesterday/)
    cleanup()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2031-01-01T00:00:00Z'))
    try {
      render(DetailVersion, { props: { ...sampleVersionPage, historyOpen: true } })
      expect(history()).toEqual(now)
    } finally {
      vi.useRealTimers()
    }
  })

  it('shows each source file size through FileSize and the same dash for a folder size and date', () => {
    render(DetailVersion, { props: { ...sampleVersionPage, tab: 'source' } })
    const table = screen.getByRole('table', { name: 'Source files' })
    const sizes = Array.from(table.querySelectorAll('[data-slot="file-size"]'))
    expect(sizes.map((size) => size.getAttribute('value'))).toContain('6144')
    const folder = within(table).getByRole('button', { name: 'assets/' })
    expect(folder.closest('tr')?.textContent?.match(/—/g)).toHaveLength(2)
  })
})

describe('detail-version#Loading, Error and NotFound', () => {
  it('keeps the workspace while it reloads versions it already has', () => {
    const versions = [
      {
        id: 'B1',
        name: 'B1',
        state: 'draft' as const,
        comment: '',
        author: '',
        createdAt: ''
      }
    ]
    const view = render(DetailVersion, { props: { ...sampleVersionPage, versions, loading: true } })
    expect(view.getByTestId('version-detail-bar')).toBeTruthy()
    expect(view.queryByTestId('resource-page-skeleton')).toBeNull()
  })

  it('shows a message error with Try again and emits retry', async () => {
    const view = render(DetailVersion, {
      props: { versionId: 'AEO25I38', resource: sampleResource, error: 'Could not load.' }
    })
    expect(view.getByText('Could not load.')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('renders the not-found heading', () => {
    render(inConsoleLayout(NotFound))
    expect(screen.getByRole('heading', { level: 1, name: 'Version not found' })).toBeTruthy()
  })

  it('rewords its trail, tabs and version bar through labels', () => {
    const view = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
        labels: {
          tabSource: 'Código-fonte',
          saveAndBuild: 'Salvar e compilar',
          draftLine: 'Esta versão está aberta para edição.',
          stateDraft: 'Rascunho',
          retry: 'Tentar de novo'
        }
      }
    })
    expect(view.container.textContent).toContain('Código-fonte')
    expect(view.container.textContent).toContain('Salvar e compilar')
    expect(view.container.textContent).toContain('Esta versão está aberta para edição.')
    expect(view.getByTestId('page-tabs__actions').textContent).toContain('Rascunho')
    expect(view.container.textContent).toContain('Device Groups')
    expect(view.container.firstElementChild?.getAttribute('data-block')).toBe(
      'detail/detail-version'
    )
    cleanup()
    const failed = render(DetailVersion, {
      props: {
        versionId: 'AEO25I38',
        error: 'Could not load.',
        labels: { retry: 'Tentar de novo' }
      }
    })
    expect(failed.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy()
  })
})

describe('detail-version with no data', () => {
  it('says the version was not found when it gets no versions, with one h1 and no sample', () => {
    const view = render(DetailVersion)
    expect(view.container.querySelectorAll('h1')).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Version not found' })).toBeTruthy()
    expect(view.queryByTestId('version-detail-bar')).toBeNull()
    expect(view.container.textContent).not.toMatch(/web-app|ADA8FMMR/)
  })

  it.each([
    ['source', 'No source files yet'],
    ['device-groups', 'No device groups yet'],
    ['cache-settings', 'No cache settings yet'],
    ['functions-instances', 'No functions instances yet']
  ] as const)('shows the empty state of %s when its list is left out', (tab, title) => {
    const view = render(DetailVersion, { props: { ...sampleVersionPage, lists: {}, tab } })
    expect(view.container.textContent).toContain(title)
  })

  it('asks before a revert without a diff when it gets none', async () => {
    render(DetailVersion, {
      props: { ...sampleVersionPage, revertDiff: undefined, versionId: 'AK7D0ZX4' }
    })
    await fireEvent.click(screen.getByRole('button', { name: 'Revert to AK7D0ZX4' }))
    const dialog = await screen.findByRole('alertdialog')
    expect(dialog.textContent).not.toContain('What changes against')
  })
})

describe('detail-version#LiveUnknown', () => {
  it('never offers Revert against a version it cannot name, and deploys after a confirmation', async () => {
    const view = render(LiveUnknown)
    const bar = view.getByTestId('version-detail-bar')
    expect(bar.textContent).toContain('Viewing a built version')
    expect(bar.textContent).toContain("The API doesn't say which version Production serves")
    expect(bar.textContent).not.toContain('earlier version')
    expect(view.queryByRole('button', { name: /^Revert to/ })).toBeNull()
    expect(view.queryByText('Deployed')).toBeNull()
    expect(view.getByTestId('version-detail-history').textContent).toContain('Selected Version')
    expect(view.getByTestId('version-detail-bar__actions__primary').textContent).toContain('Deploy')
    await expectNoA11yViolations(view.container)
  })

  it('reads the same when no version is deployed and no reason is given, and Deploy emits the deploy action', async () => {
    const versions = [
      {
        id: 'B0OLD001',
        name: 'B0OLD001',
        state: 'ready' as const,
        comment: 'Old',
        author: '',
        createdAt: ''
      }
    ]
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, versionId: 'B0OLD001' }
    })
    const bar = view.getByTestId('version-detail-bar')
    expect(bar.textContent).toContain("This page can't tell which version serves traffic.")
    await fireEvent.click(view.getByTestId('version-detail-bar__actions__primary'))
    const dialog = await screen.findByRole('alertdialog', { name: 'Deploy B0OLD001?' })
    expect(dialog.textContent).toContain('stays in the version history')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy B0OLD001' }))
    const [[, request]] = view.emitted('action') as [[MouseEvent, unknown]]
    expect(request).toEqual({ action: 'deploy', versionId: 'B0OLD001' })
    expect(view.emitted('revert')).toBeUndefined()
  })

  it('rewords the deploy confirmation through labels', async () => {
    const versions = [
      {
        id: 'B0OLD001',
        name: 'B0OLD001',
        state: 'ready' as const,
        comment: 'Old',
        author: '',
        createdAt: ''
      }
    ]
    const labels = {
      deployVersion: (name: string) => `Ship ${name}`,
      deployTitle: (name: string) => `Ship ${name} now?`,
      deployDescription: (name: string) => `${name} goes live.`
    }
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, versionId: 'B0OLD001', labels }
    })
    await fireEvent.click(view.getByTestId('version-detail-bar__actions__primary'))
    const dialog = await screen.findByRole('alertdialog', { name: 'Ship B0OLD001 now?' })
    expect(dialog.textContent).toContain('B0OLD001 goes live.')
    expect(within(dialog).getByRole('button', { name: 'Ship B0OLD001' })).toBeTruthy()
  })
})

describe('detail-version read-only Settings tab', () => {
  const settingsTab = () => screen.getByRole('region', { name: 'Version settings' })

  it('draws a deployed version as values with one Read-only label and its reason', async () => {
    render(Deployed)
    const tab = within(settingsTab())
    expect(tab.getByText('Read-only')).toBeTruthy()
    expect(tab.getByText(/This version is deployed, so its settings are read-only/)).toBeTruthy()
    expect(tab.queryByRole('switch')).toBeNull()
    expect(tab.queryByRole('textbox')).toBeNull()
    expect(settingsTab().querySelector('fieldset, form')).toBeNull()
    expect(settingsTab().querySelector('[disabled]')).toBeNull()
    expect(tab.getAllByText(/^(Active|Inactive)$/)).toHaveLength(2)
    expect(tab.getAllByText(/^(On|Off)$/).length).toBeGreaterThan(5)
    await expectNoA11yViolations(settingsTab())
  })

  it('shows the reason the app gives for a version in an unknown state', () => {
    render(UnknownState)
    expect(
      within(settingsTab()).getByText(/The API did not say whether AEO25I38 is deployed/)
    ).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Redeploy' })).toBeNull()
  })

  it('keeps a draft editable with no read-only notice', () => {
    render(DetailVersion, { props: sampleVersionPage })
    const tab = within(settingsTab())
    expect(tab.queryByText('Read-only')).toBeNull()
    expect(tab.getAllByRole('switch').length).toBeGreaterThan(5)
    expect(tab.getByRole('textbox', { name: 'Name' })).toBeTruthy()
  })
})

describe('detail-version list controls', () => {
  it('reports Refresh and Columns to the parent', async () => {
    const view = render(ListControls, {
      props: {
        filterLabel: 'Filter',
        properties: [],
        table: null,
        csvFilename: 'list.csv',
        query: { tokens: [], operation: 'and' as const }
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    await fireEvent.click(view.getByRole('button', { name: 'Columns' }))
    expect(view.emitted<unknown[]>('refresh')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(view.emitted<unknown[]>('columns')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })
})

describe('detail-version versionActions', () => {
  const saveActions = [
    { value: 'build' as const, label: 'Save and build' },
    { value: 'save' as const, label: 'Save' }
  ]
  const shape = (state: VersionState, revertTo?: string) => {
    const actions = versionActions(state, { saveActions, revertTo, copy: VERSION_COPY })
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
    expect(shape('unknown')).toEqual([undefined, []])
  })
})

describe('detail-version loading and errors', () => {
  it('shows the resource page wire while loading, never the sample', () => {
    const view = render(DetailVersion, { props: { loading: true } })
    const status = view.getByTestId('resource-page-skeleton')
    expect(status).not.toHaveAttribute('aria-live')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveAttribute('data-block', 'detail/detail-version')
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

  it('renders not found for a 404 and Try again for anything else', async () => {
    const view = render(DetailVersion, { props: { error: { status: 404 } } })
    expect(view.getByTestId('resource-error-state').dataset['type']).toBe('not-found')
    await view.rerender({ error: { status: 500, title: 'The version did not load' } })
    expect(view.getByTestId('resource-error-state').textContent).toContain(
      'The version did not load'
    )
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })
})

describe('detail-version list drawer leave guard', () => {
  it('closes a clean drawer at once and asks before closing a dirty one', async () => {
    render(DetailVersion, { props: { ...sampleVersionPage, tab: 'device-groups' } })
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

describe('detail-version switching versions', () => {
  const version = (id: string, state: VersionDetailVersion['state'], comment: string) => ({
    id,
    name: id,
    state,
    comment,
    author: 'Jane Doe',
    createdAt: '2026-11-08T12:00:00Z'
  })
  const versions: VersionDetailVersion[] = [
    version('C3DRAFT1', 'draft', 'Tune the cache'),
    version('C2FAILED', 'failed', 'Tune the cache'),
    version('C1LIVE01', 'deployed', 'Initial release'),
    version('C0OLD001', 'ready', 'First import')
  ]
  const environments = [
    { name: 'Production', policy: 'Single', serves: 'C1LIVE01' },
    { name: 'Preview', policy: 'Versioned', serves: 'C0OLD001' },
    { name: 'Staging', policy: 'Versioned', serves: '' }
  ]
  const environmentName = () =>
    screen.getAllByRole('combobox', { name: 'Switch environment' })[0]!.textContent?.trim()
  const pickEnvironment = async (name: string) => {
    await userEvent.click(screen.getAllByRole('combobox', { name: 'Switch environment' })[0]!)
    await userEvent.click(await screen.findByRole('option', { name: new RegExp(name) }))
  }

  it('keeps the environment when the user keeps editing the draft', async () => {
    const view = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
        versions,
        environments,
        versionId: 'C3DRAFT1',
        environment: 'Production'
      }
    })
    await fireEvent.update(view.getByRole('textbox', { name: 'Name' }), 'web-app-2')
    await pickEnvironment('Preview')
    await userEvent.click(await screen.findByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Keep editing' })).toBeNull())
    expect(view.emitted('version-change')).toBeUndefined()
    expect(view.emitted('update:environment')).toBeUndefined()
    expect(environmentName()).toBe('Production')
  })

  it('moves the environment at once when it serves nothing, and with its version otherwise', async () => {
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, environments, versionId: 'C1LIVE01' }
    })
    await pickEnvironment('Staging')
    expect(view.emitted('version-change')).toBeUndefined()
    await pickEnvironment('Preview')
    await waitFor(() =>
      expect(view.emitted('update:environment')).toEqual([['Staging'], ['Preview']])
    )
    expect(view.emitted('update:versionId')).toEqual([['C0OLD001']])
  })

  it('waits for the app to land on the version when it prevents version-change', async () => {
    const view = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
        versions,
        environments,
        versionId: 'C1LIVE01',
        'onVersion-change': (event: Event) => event.preventDefault()
      }
    })
    await pickEnvironment('Preview')
    await waitFor(() => expect(view.emitted('version-change')).toHaveLength(1))
    expect(view.emitted('update:environment')).toBeUndefined()
    expect(environmentName()).toBe('Production')
    await view.rerender({ versionId: 'C0OLD001' })
    await waitFor(() => expect(view.emitted('update:environment')).toEqual([['Preview']]))
  })

  it('closes an open description edit when the version changes', async () => {
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, versionId: 'C3DRAFT1', historyOpen: true }
    })
    const history = view.getByTestId('version-detail-history')
    const edit = async (text: string) => {
      await fireEvent.click(within(history).getByRole('button', { name: 'Edit version info' }))
      await fireEvent.update(within(history).getByRole('textbox', { name: 'Description' }), text)
    }
    await edit('Text of the draft')
    await view.rerender({ versionId: 'C2FAILED' })
    expect(within(history).queryByRole('textbox', { name: 'Description' })).toBeNull()
    await fireEvent.click(within(history).getByRole('button', { name: 'Edit version info' }))
    const field = within(history).getByRole('textbox', { name: 'Description' })
    expect((field as HTMLTextAreaElement).value).toBe('Tune the cache')
    await view.rerender({ versionId: 'C1LIVE01' })
    expect(history.textContent).toContain('Initial release')
  })

  it('keeps the description of a version that stops being editable while it is edited', async () => {
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, versions, versionId: 'C3DRAFT1', historyOpen: true }
    })
    const history = view.getByTestId('version-detail-history')
    await fireEvent.click(within(history).getByRole('button', { name: 'Edit version info' }))
    await view.rerender({ versions: [version('C3DRAFT1', 'deployed', 'Tune the cache')] })
    expect(history.textContent).toContain('Tune the cache')
  })

  it('offers Deploy on a build newer than the deployed version and lists it first', async () => {
    const view = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
        versions: [version('C4BUILT1', 'ready', 'Add a rule'), ...versions.slice(2)],
        versionId: 'C4BUILT1',
        historyOpen: true
      }
    })
    const bar = view.getByTestId('version-detail-bar')
    expect(bar.textContent).toContain('Viewing a built version')
    expect(bar.textContent).toContain('Add a rule')
    expect(bar.textContent).not.toContain("can't tell")
    expect(view.container.textContent).not.toContain('earlier version')
    expect(screen.queryByRole('button', { name: /Revert to/ })).toBeNull()
    const history = view.getByTestId('version-detail-history').textContent!
    expect(history).toContain('C4BUILT1')
    expect(history.indexOf('C4BUILT1')).toBeLessThan(history.indexOf('C1LIVE01'))
    await fireEvent.click(view.getByTestId('version-detail-bar__actions__primary'))
    const dialog = await screen.findByRole('alertdialog', { name: 'Deploy C4BUILT1?' })
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy C4BUILT1' }))
    expect(view.emitted<unknown[]>('action')?.[0]?.[1]).toEqual({
      action: 'deploy',
      versionId: 'C4BUILT1'
    })
  })
})

describe('detail-version list drawers', () => {
  it('offers the device groups of the version, plus the ones a setting already names', async () => {
    const group = {
      id: '9',
      name: 'smart-tv',
      userAgent: '(SmartTV)',
      author: 'Jane Doe',
      modifiedAt: '2026-11-08T12:00:00Z'
    }
    const view = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
        tab: 'cache-settings',
        lists: { ...sampleVersionPage.lists, deviceGroups: { records: [group] } }
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'product-pages' }))
    await screen.findByRole('dialog', { name: 'Edit cache settings' })
    await userEvent.click(screen.getByRole('button', { name: /Advanced cache key/ }))
    await userEvent.click(await screen.findByRole('combobox', { name: 'Device groups' }))
    for (const name of ['smart-tv', 'mobile', 'tablet'])
      expect(await screen.findByRole('option', { name })).toBeTruthy()
    expect(screen.queryByRole('option', { name: 'crawlers' })).toBeNull()
  })

  it('moves focus to the first invalid field when Add is pressed far from it', async () => {
    const view = render(DetailVersion, { props: { ...sampleVersionPage, tab: 'cache-settings' } })
    await fireEvent.click(view.getByRole('button', { name: 'Add cache settings' }))
    const drawer = await screen.findByRole('dialog', { name: 'Add cache settings' })
    const submit = drawer.querySelector<HTMLButtonElement>('button[type="submit"]')!
    submit.focus()
    await fireEvent.click(submit)
    await waitFor(() =>
      expect(document.activeElement).toBe(within(drawer).getByRole('textbox', { name: 'Name' }))
    )
    expect(view.emitted('item-submit')).toBeUndefined()
  })

  const openInstance = async (functionName: string) => {
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, tab: 'functions-instances' }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Add function instance' }))
    const drawer = await screen.findByRole('dialog', { name: 'Add function instance' })
    await fireEvent.update(within(drawer).getByRole('textbox', { name: 'Name' }), 'thumbnails')
    await userEvent.click(within(drawer).getByRole('combobox', { name: 'Function' }))
    await userEvent.click(await screen.findByRole('option', { name: functionName }))
    return { view, drawer, submit: drawer.querySelector<HTMLElement>('button[type="submit"]')! }
  }

  it('validates the arguments a function schema requires before it submits', async () => {
    const { view, drawer, submit } = await openInstance('image-resizer')
    const width = await within(drawer).findByLabelText(/^Width/)
    await fireEvent.click(submit)
    await waitFor(() => expect(width.getAttribute('aria-invalid')).toBe('true'))
    await waitFor(() => expect(document.activeElement).toBe(width))
    expect(view.emitted('item-submit')).toBeUndefined()
    await userEvent.fill(width, '640')
    submit.click()
    submit.click()
    await waitFor(() => expect(view.emitted('item-submit')).toHaveLength(1))
    expect(view.emitted<unknown[]>('item-submit')?.[0]?.[1]).toMatchObject({
      list: 'functions-instances',
      record: { name: 'thumbnails', functionId: 'image-resizer', args: { width: 640 } }
    })
  })

  it('takes only a JSON object as the arguments of a function with no schema', async () => {
    const list = {
      id: '1',
      name: 'headers',
      functionId: 'header-rewrite',
      args: [1] as unknown as Record<string, unknown>,
      active: true,
      author: 'Jane Doe',
      modifiedAt: '2026-11-08T12:00:00Z'
    }
    const view = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
        tab: 'functions-instances',
        lists: {
          functionInstances: { ...sampleVersionPage.lists.functionInstances, records: [list] }
        }
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'headers' }))
    const drawer = await screen.findByRole('dialog', { name: 'Edit function instance' })
    await fireEvent.click(drawer.querySelector('button[type="submit"]')!)
    expect(await screen.findByText('Write the arguments as a JSON object.')).toBeTruthy()
    expect(view.emitted('item-submit')).toBeUndefined()
  })
})

describe('detail-version Source tab', () => {
  it('reports Refresh, Columns and Upload files, and raises no note once upload is prevented', async () => {
    const view = render(DetailVersion, {
      props: {
        ...sampleVersionPage,
        tab: 'source',
        onUpload: (event: Event) => event.preventDefault()
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    await fireEvent.click(view.getByRole('button', { name: 'Columns' }))
    await fireEvent.click(view.getByRole('button', { name: 'Upload files' }))
    expect(view.emitted<unknown[]>('refresh')?.[0]?.[1]).toBe('source')
    expect(view.emitted<unknown[]>('columns')?.[0]?.[1]).toBe('source')
    expect(view.emitted('upload')).toHaveLength(1)
    expect(document.body.textContent).not.toContain('ship with the next build')
  })

  it('offers no Upload files on a read-only version', () => {
    const view = render(DetailVersion, {
      props: { ...sampleVersionPage, tab: 'source', versionId: 'AEO25I38' }
    })
    expect(view.queryByRole('button', { name: 'Upload files' })).toBeNull()
  })
})
