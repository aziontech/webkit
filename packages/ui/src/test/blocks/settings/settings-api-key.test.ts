import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h } from 'vue'

import { sampleGroups, sampleSavedKeys } from '../../../../blocks/settings/settings-api-key/sample'
import SettingsApiKey from '../../../../blocks/settings/settings-api-key/settings-api-key.vue'
import Empty from '../../../../blocks/settings/settings-api-key/variants/empty.vue'
import NoAccess from '../../../../blocks/settings/settings-api-key/variants/no-access.vue'
import SaveError from '../../../../blocks/settings/settings-api-key/variants/save-error.vue'
import Saving from '../../../../blocks/settings/settings-api-key/variants/saving.vue'
import Testing from '../../../../blocks/settings/settings-api-key/variants/testing.vue'
import ConfigProvider from '../../../components/layout/config-provider/config-provider.vue'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(SettingsApiKey, {
    ...options,
    props: { groups: sampleGroups, savedKeys: sampleSavedKeys, ...options.props }
  })

const groups = [
  {
    key: 'source',
    title: 'Source control',
    description: 'Import repositories and start a build on every push.',
    providers: [
      {
        value: 'github',
        label: 'GitHub',
        description: 'Repositories and commit status.',
        icon: 'az-color az-github'
      },
      {
        value: 'gitlab',
        label: 'GitLab',
        description: 'Projects and merge requests.',
        icon: 'az-color az-gitlab'
      }
    ]
  }
]

const githubKey = {
  provider: 'github',
  masked: '••••3f9a',
  addedAt: '2026-09-27T17:42:00Z',
  status: 'success' as const
}

const openPanel = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') as HTMLElement | null

const keyField = () => openPanel()?.querySelector('input') as HTMLInputElement

const row = (root: Element, provider: string) =>
  root.querySelector(`[data-provider="${provider}"]`) as HTMLElement

const first = (root: HTMLElement, name: string) => within(root).getAllByRole('button', { name })[0]

const openMenu = async (root: Element, label: string) => {
  await userEvent.click(
    within(root as HTMLElement).getByRole('button', { name: `${label} key options` })
  )
  return waitFor(() => {
    const menu = document.querySelector('[role="menu"]') as HTMLElement | null
    if (!menu) throw new Error('no menu')
    return menu
  })
}

describe('settings/settings-api-key', () => {
  it('renders the sample: sections, statuses and only the masked tails', async () => {
    const view = renderPage()
    expect(view.getByRole('heading', { level: 1, name: 'Integration keys' })).toBeTruthy()
    expect(view.getByRole('heading', { level: 2, name: 'AI models' })).toBeTruthy()
    expect(view.getByRole('list', { name: 'AI models' })).toBeTruthy()
    const openai = row(view.container, 'openai')
    expect(within(openai).getByRole('status').textContent).toContain('Connected')
    const tail = openai.querySelector('bdi')!
    expect(tail.textContent).toBe('••••7c2e')
    expect(tail.getAttribute('dir')).toBe('ltr')
    expect(openai.textContent).toContain('Added Nov 18, 2026')
    const anthropic = row(view.container, 'anthropic')
    expect(within(anthropic).getByRole('status').textContent).toContain('Key rejected')
    expect(anthropic.textContent).not.toContain('refused')
    expect(within(row(view.container, 'datadog')).getByRole('status').textContent).toContain(
      'Not tested'
    )
    const options = within(openai).getByRole('button', { name: 'OpenAI key options' })
    expect(options.getAttribute('data-variant')).toBe('outline')
    expect(first(row(view.container, 'gemini'), 'Add key for Google Gemini')).toBeTruthy()
    expect(view.container.querySelector('input')).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('shows its empty state and no sample provider when the page passes nothing', () => {
    const view = render(SettingsApiKey)
    expect(view.getByText('No integrations to connect')).toBeTruthy()
    expect(view.queryByRole('list')).toBeNull()
    expect(view.container.textContent).not.toContain('OpenAI')
  })

  it('offers Add key on every row when no key is saved', async () => {
    const view = render(Empty)
    expect(view.queryAllByRole('button', { name: /key options/ })).toHaveLength(0)
    expect(view.queryAllByRole('status')).toHaveLength(0)
    await expectNoA11yViolations(view.container)
  })

  it('adds a key: validates an empty field, emits save, then closes and focuses the row', async () => {
    const view = render(SettingsApiKey, { props: { groups, savedKeys: [] } })
    await userEvent.click(first(row(view.container, 'gitlab'), 'Add key for GitLab'))
    await waitFor(() => expect(openPanel()).not.toBeNull())
    expect(view.emitted('update:editingKey')).toEqual([['gitlab']])
    expect(openPanel()!.textContent).toContain('Add key for GitLab')
    await waitFor(() => expect(document.activeElement).toBe(keyField()))
    const field = keyField()
    expect(field.type).toBe('password')
    expect(field.value).toBe('')
    expect(field.getAttribute('autocomplete')).toBe('off')
    const submit = within(openPanel()!).getByRole('button', { name: /Save key/ })
    await fireEvent.click(submit)
    await waitFor(() => expect(field.getAttribute('aria-invalid')).toBe('true'))
    const described = field.getAttribute('aria-describedby')!.split(' ')
    expect(described.map((id) => document.getElementById(id)?.textContent).join(' ')).toContain(
      'Enter an API key.'
    )
    expect(view.emitted('save')).toBeUndefined()
    await userEvent.type(field, '  not-a-real-key  ')
    await fireEvent.click(submit)
    const [event, value] = view.emitted<unknown[]>('save')![0]
    expect(event).toBeInstanceOf(Event)
    expect(value).toEqual({ provider: 'gitlab', key: 'not-a-real-key' })
    await view.rerender({ groups, savedKeys: [], loading: true })
    await view.rerender({
      groups,
      loading: false,
      savedKeys: [{ ...githubKey, provider: 'gitlab', masked: '••••0000', status: 'pending' }]
    })
    await waitFor(() => expect(openPanel()).toBeNull())
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe('GitLab key options')
    )
    expect(view.emitted('update:apiKey')!.at(-1)).toEqual([''])
  })

  it('submits the key drawer with Meta+Enter from the field', async () => {
    const view = render(SettingsApiKey, { props: { groups, savedKeys: [] } })
    await userEvent.click(first(row(view.container, 'github'), 'Add key for GitHub'))
    await waitFor(() => expect(document.activeElement).toBe(keyField()))
    const submit = within(openPanel()!).getByRole('button', { name: /Save key/ })
    expect(submit.getAttribute('aria-keyshortcuts')).toContain('Meta+Enter')
    await userEvent.type(keyField(), 'not-a-real-key')
    const apple = /mac/i.test(navigator.platform || navigator.userAgent)
    await userEvent.keyboard(apple ? '{Meta>}{Enter}{/Meta}' : '{Control>}{Enter}{/Control}')
    await waitFor(() =>
      expect(view.emitted<unknown[]>('save')?.[0]?.[1]).toEqual({
        provider: 'github',
        key: 'not-a-real-key'
      })
    )
  })

  it('tests and replaces a key from the row menu', async () => {
    const view = render(SettingsApiKey, { props: { groups, savedKeys: [githubKey] } })
    let menu = await openMenu(view.container, 'GitHub')
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Test key' }))
    const [event, provider] = view.emitted<unknown[]>('test')![0]
    expect(event).toBeInstanceOf(Event)
    expect(provider).toBe('github')
    menu = await openMenu(view.container, 'GitHub')
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Replace key' }))
    await waitFor(() => expect(openPanel()?.textContent).toContain('Replace key for GitHub'))
    expect(openPanel()!.textContent).toContain('••••3f9a')
    expect(within(openPanel()!).getByRole('button', { name: /Replace key/ })).toBeTruthy()
  })

  it('reads Testing and locks Test key while a test runs', async () => {
    const view = render(Testing)
    const datadog = row(view.container, 'datadog')
    expect(within(datadog).getByRole('status').textContent).toContain('Testing')
    const menu = await openMenu(datadog, 'Datadog')
    const testKey = within(menu).getByRole('menuitem', { name: 'Test key' })
    expect(testKey.getAttribute('aria-disabled')).toBe('true')
  })

  it('locks the drawer while saving and keeps the typed key', async () => {
    render(Saving)
    await waitFor(() => expect(openPanel()).not.toBeNull())
    const save = within(openPanel()!).getByRole('button', { name: /Replace key/ })
    expect(save.getAttribute('aria-busy')).toBe('true')
    expect(keyField()).toBeDisabled()
    expect(keyField().value).toBe('acme-replacement-key')
    expect(within(openPanel()!).getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(within(openPanel()!).queryByRole('button', { name: 'Close' })).toBeNull()
  })

  it('shows a failed save in the drawer and keeps the typed key', async () => {
    render(SaveError)
    await waitFor(() => expect(openPanel()).not.toBeNull())
    const alert = within(openPanel()!).getByRole('alert')
    expect(alert.textContent).toContain("The key wasn't saved.")
    expect(keyField().value).toBe('acme-replacement-key')
    expect(keyField()).toBeEnabled()
    await expectNoA11yViolations(openPanel()!)
  })

  it('opens the next drawer without the last failure, and shows the same failure again', async () => {
    const view = render(SettingsApiKey, {
      props: { groups, savedKeys: [], editingKey: 'github', apiKey: 'not-a-real-key' }
    })
    const fail = async () => {
      await view.rerender({ loading: true, error: '' })
      expect(within(openPanel()!).queryByRole('alert')).toBeNull()
      await view.rerender({ loading: false, error: 'The store is offline.' })
      await waitFor(() =>
        expect(within(openPanel()!).getByRole('alert').textContent).toContain('is offline')
      )
    }
    await waitFor(() => expect(openPanel()).not.toBeNull())
    await fail()
    await view.rerender({ editingKey: '' })
    await waitFor(() => expect(openPanel()).toBeNull())
    await view.rerender({ editingKey: 'gitlab' })
    await waitFor(() => expect(openPanel()?.textContent).toContain('Add key for GitLab'))
    expect(within(openPanel()!).queryByRole('alert')).toBeNull()
    await fail()
  })

  it('writes the Added date in the locale of the app', () => {
    const view = render(() =>
      h(ConfigProvider, { locale: 'pt-BR' }, () =>
        h(SettingsApiKey, { groups, savedKeys: [githubKey] })
      )
    )
    expect(row(view.container, 'github').textContent).toContain('27 de set. de 2026')
  })

  it('asks before removing, emits remove and moves focus to Add key once it is gone', async () => {
    const view = render(SettingsApiKey, { props: { groups, savedKeys: [githubKey] } })
    const menu = await openMenu(view.container, 'GitHub')
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Remove key' }))
    await waitFor(() => expect(openPanel()?.textContent).toContain('Remove the GitHub key?'))
    expect(openPanel()!.textContent).toContain(
      'Features and integrations that use GitHub stop working until you add a new key.'
    )
    await fireEvent.click(within(openPanel()!).getByRole('button', { name: 'Remove key' }))
    const [event, provider] = view.emitted<unknown[]>('remove')![0]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(provider).toBe('github')
    expect(openPanel()).not.toBeNull()
    await view.rerender({ groups, savedKeys: [] })
    await waitFor(() => expect(openPanel()).toBeNull())
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Add key for GitHub')
    )
  })

  it('keeps the key until the server confirms the remove, and shows why it was refused', async () => {
    const view = render(SettingsApiKey, { props: { groups, savedKeys: [githubKey] } })
    await expectDeleteWaits({
      view,
      event: 'remove',
      ask: async () => {
        const menu = await openMenu(view.container, 'GitHub')
        await userEvent.click(within(menu).getByRole('menuitem', { name: 'Remove key' }))
      },
      confirm: 'Remove key',
      listed: () => row(view.container, 'github').textContent!.includes('••••3f9a'),
      removed: { savedKeys: [] }
    })
  })

  it('supports custom heading and description for specific integrations', () => {
    const view = render(SettingsApiKey, {
      props: {
        title: 'GitHub integration key',
        description: 'Connect your GitHub account to sync repositories and deployments.',
        groups,
        savedKeys: []
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'GitHub integration key' })).toBeTruthy()
    expect(view.container.textContent).toContain(
      'Connect your GitHub account to sync repositories and deployments.'
    )
  })

  it('offers Replace key on the row of a rejected key', async () => {
    const view = render(SettingsApiKey, {
      props: { groups, savedKeys: [{ ...githubKey, status: 'error' as const }] }
    })
    await userEvent.click(first(row(view.container, 'github'), 'Replace key for GitHub'))
    await waitFor(() => expect(openPanel()?.textContent).toContain('Replace key for GitHub'))
    expect(view.emitted('update:editingKey')).toEqual([['github']])
  })

  it('asks before closing the drawer with a key typed', async () => {
    const view = render(SettingsApiKey, { props: { groups, savedKeys: [] } })
    await userEvent.click(first(row(view.container, 'github'), 'Add key for GitHub'))
    await waitFor(() => expect(document.activeElement).toBe(keyField()))
    await userEvent.type(keyField(), 'not-a-real-key')
    await userEvent.click(within(openPanel()!).getByRole('button', { name: 'Cancel' }))
    const guard = await screen.findByRole('alertdialog', { name: 'Unsaved changes' })
    await userEvent.click(within(guard).getByRole('button', { name: /Discard/ }))
    await waitFor(() => expect(view.emitted('update:editingKey')!.at(-1)).toEqual(['']))
    expect(view.emitted('save')).toBeUndefined()
  })

  it('fails by status: 403 shows the permission state, 404 not found, others an alert with Try again', async () => {
    const view = render(NoAccess)
    const blocked = view.getByTestId('settings-api-key__blocked')
    expect(blocked.getAttribute('data-type')).toBe('permission')
    expect(blocked.textContent).toContain("You don't have access to integration keys")
    expect(view.queryByRole('list')).toBeNull()
    await expectNoA11yViolations(view.container)
    view.unmount()
    const missing = render(SettingsApiKey, { props: { loadError: { status: 404, detail: '' } } })
    expect(missing.getByTestId('settings-api-key__blocked').getAttribute('data-type')).toBe(
      'not-found'
    )
    missing.unmount()
    const failed = render(SettingsApiKey, { props: { loadError: 'The keys could not load.' } })
    expect(failed.queryByTestId('settings-api-key__blocked')).toBeNull()
    expect(failed.container.textContent).toContain('The keys could not load.')
    await userEvent.click(failed.getByRole('button', { name: 'Try again' }))
    expect(failed.emitted('retry')).toHaveLength(1)
  })

  it('carries data-block on its root', () => {
    const view = renderPage()
    expect(view.container.querySelector('[data-block="settings/settings-api-key"]')).toBeTruthy()
  })

  it('rewords its rows, actions and drawer through labels', async () => {
    const view = render(SettingsApiKey, {
      props: {
        groups,
        savedKeys: [githubKey],
        labels: {
          title: 'Chaves de integração',
          statusConnected: 'Conectada',
          addKeyFor: (provider: string) => `Adicionar chave do ${provider}`,
          pasteKey: (provider: string) => `Cole uma chave da sua conta ${provider}.`
        }
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'Chaves de integração' })).toBeTruthy()
    expect(within(row(view.container, 'github')).getByRole('status').textContent).toContain(
      'Conectada'
    )
    await userEvent.click(first(row(view.container, 'gitlab'), 'Adicionar chave do GitLab'))
    await waitFor(() =>
      expect(openPanel()?.textContent).toContain('Cole uma chave da sua conta GitLab.')
    )
  })
})
