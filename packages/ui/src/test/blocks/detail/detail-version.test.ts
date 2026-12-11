import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type Component, defineComponent, h } from 'vue'

import DetailVersion, {
  type VersionDetailVersion
} from '../../../../blocks/detail/detail-version/detail-version.vue'
import ListControls from '../../../../blocks/detail/detail-version/parts/list-controls.vue'
import { sampleResource } from '../../../../blocks/detail/detail-version/sample'
import Deployed from '../../../../blocks/detail/detail-version/variants/deployed.vue'
import DeviceGroups from '../../../../blocks/detail/detail-version/variants/device-groups.vue'
import EnvironmentCrumb from '../../../../blocks/detail/detail-version/variants/environment-crumb.vue'
import LiveUnknown from '../../../../blocks/detail/detail-version/variants/live-unknown.vue'
import NotFound from '../../../../blocks/detail/detail-version/variants/not-found.vue'
import Revert from '../../../../blocks/detail/detail-version/variants/revert.vue'
import Source from '../../../../blocks/detail/detail-version/variants/source.vue'
import UnknownState from '../../../../blocks/detail/detail-version/variants/unknown-state.vue'
import VersionHistory from '../../../../blocks/detail/detail-version/variants/version-history.vue'
import ConsoleLayout from '../../../components/layout/console-layout/console-layout.vue'
import { expectNoA11yViolations } from '../../axe'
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
  it('validates the add drawer and adds the group to the table', async () => {
    render(DeviceGroups)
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
    await waitFor(() => expect(screen.getByRole('button', { name: 'smart-tv' })).toBeTruthy(), {
      timeout: 4000
    })
  })
})

describe('detail/detail-version', () => {
  it('opens earlier versions as links and marks the viewed one as the current page', () => {
    render(Revert)
    const history = document.querySelector('[aria-current="page"]') as HTMLAnchorElement
    expect(history.tagName).toBe('A')
    expect(history.getAttribute('href')).toBe('/resources/web-app/versions/AK7D0ZX4')
  })

  it('tells a search with no match apart from an empty list', async () => {
    const view = render(DeviceGroups)
    const root = view.container as HTMLElement
    await fireEvent.update(view.getByRole('textbox', { name: 'Search device groups' }), 'zzz-none')
    await waitFor(() => expect(root.textContent).toContain('No matching device groups'))
    await fireEvent.click(buttonByText('Clear search', root))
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
    'keeps the full name of every linked row in a title in %s',
    async (variant) => {
      const { default: Variant } = (await import(
        `../../../../blocks/detail/detail-version/variants/${variant}.vue`
      )) as { default: Component }
      const { container } = render(Variant)
      const links = Array.from(container.querySelectorAll<HTMLElement>('td [data-variant="link"]'))
      expect(links.length).toBeGreaterThan(0)
      for (const link of links) {
        expect(link.getAttribute('title')).toBe(link.textContent?.trim())
      }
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
    await fireEvent.click(view.getByRole('button', { name: 'Save and deploy' }))
    const [[event, payload]] = view.emitted('save') as [
      [MouseEvent, { action: string; settings: typeof settings }]
    ]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(payload.action).toBe('deploy')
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

  it('shows each source file size through FileSize and the same dash for a folder size and date', () => {
    render(Source)
    const table = screen.getByRole('table', { name: 'Source files' })
    const sizes = Array.from(table.querySelectorAll('[data-slot="file-size"]'))
    expect(sizes.map((size) => size.getAttribute('value'))).toContain('6144')
    const folder = within(table).getByRole('button', { name: 'Open assets/' })
    expect(folder.closest('tr')?.textContent?.match(/—/g)).toHaveLength(2)
  })
})

describe('detail-version#Loading, Error and NotFound', () => {
  it('draws a busy skeleton while the versions load', () => {
    const view = render(DetailVersion, {
      props: { versionId: 'AEO25I38', resource: sampleResource, loading: true }
    })
    const status = view
      .getAllByRole('status')
      .find((region) => region.getAttribute('aria-busy') === 'true')
    expect(status).toBeTruthy()
    expect(status?.textContent).toContain('Loading the version.')
    expect(view.queryByRole('button', { name: /Save and deploy/ })).toBeNull()
  })

  it('shows the error with Retry and emits retry', async () => {
    const view = render(DetailVersion, {
      props: { versionId: 'AEO25I38', resource: sampleResource, error: 'Could not load.' }
    })
    expect(view.getByText('Could not load.')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Retry' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('renders the not-found heading', () => {
    render(inConsoleLayout(NotFound))
    expect(screen.getByRole('heading', { level: 1, name: 'Version not found' })).toBeTruthy()
  })

  it('rewords its trail, tabs and version bar through labels', () => {
    const view = render(DetailVersion, {
      props: {
        labels: {
          tabSource: 'Código-fonte',
          saveAndDeploy: 'Salvar e publicar',
          retry: 'Tentar de novo'
        }
      }
    })
    expect(view.container.textContent).toContain('Código-fonte')
    expect(view.container.textContent).toContain('Salvar e publicar')
    expect(view.container.textContent).toContain('Device Groups')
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

describe('detail-version#LiveUnknown', () => {
  it('never offers Revert against a version it cannot name, and deploys after a confirmation', async () => {
    const view = render(LiveUnknown)
    const bar = view.getByTestId('version-detail-bar')
    expect(bar.textContent).toContain('Viewing a built version')
    expect(bar.textContent).toContain("The API doesn't say which version Production serves")
    expect(bar.textContent).not.toContain('earlier version')
    expect(view.queryByRole('button', { name: /^Revert to/ })).toBeNull()
    expect(view.queryByText('Deployed')).toBeNull()
    expect(view.getByTestId('version-detail-history').textContent).toContain('Selected version')
    expect(view.getByRole('button', { name: 'Deploy AEO25I38' })).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })

  it('reads the same when no version is deployed and no reason is given, and Deploy emits redeploy', async () => {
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
    const view = render(DetailVersion, { props: { versions, versionId: 'B0OLD001' } })
    const bar = view.getByTestId('version-detail-bar')
    expect(bar.textContent).toContain("This page can't tell which version serves traffic.")
    await fireEvent.click(view.getByRole('button', { name: 'Deploy B0OLD001' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Deploy B0OLD001?' })
    expect(dialog.textContent).toContain('stays in the version history')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Deploy B0OLD001' }))
    expect(view.emitted('redeploy')).toHaveLength(1)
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
    const view = render(DetailVersion, { props: { versions, versionId: 'B0OLD001', labels } })
    await fireEvent.click(view.getByRole('button', { name: 'Ship B0OLD001' }))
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
    render(DetailVersion)
    const tab = within(settingsTab())
    expect(tab.queryByText('Read-only')).toBeNull()
    expect(tab.getAllByRole('switch').length).toBeGreaterThan(5)
    expect(tab.getByRole('textbox', { name: 'Name' })).toBeTruthy()
  })
})

describe('detail-version list controls', () => {
  it('reports Refresh and Columns to the parent', async () => {
    const view = render(ListControls, {
      props: { search: '', searchLabel: 'Search', table: null, csvFilename: 'list.csv' }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    await fireEvent.click(view.getByRole('button', { name: 'Columns' }))
    expect(view.emitted<unknown[]>('refresh')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(view.emitted<unknown[]>('columns')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })
})
