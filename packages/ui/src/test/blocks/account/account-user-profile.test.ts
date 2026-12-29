import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import UserProfile from '../../../../blocks/account/account-user-profile/account-user-profile.vue'
import {
  sampleNotifications,
  samplePreferences,
  sampleProfile,
  sampleSecurityPolicy,
  sampleYears
} from '../../../../blocks/account/account-user-profile/sample'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(UserProfile, {
    ...options,
    props: {
      profile: sampleProfile,
      years: sampleYears,
      securityPolicy: sampleSecurityPolicy,
      notifications: sampleNotifications,
      preferences: samplePreferences,
      ...options.props
    }
  })

afterEach(() => cleanup())

const retype = async (field: HTMLElement, text: string) => {
  await userEvent.clear(field)
  await userEvent.type(field, text)
  expect((field as HTMLInputElement).value).toBe(text)
}

const saveBar = () => document.querySelector('[data-testid="save-bar"]')

const pressSave = () =>
  (document.activeElement ?? document.body).dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 's',
      bubbles: true,
      cancelable: true,
      ...(/mac/i.test(navigator.platform || navigator.userAgent)
        ? { metaKey: true }
        : { ctrlKey: true })
    })
  )

describe('account/account-user-profile', () => {
  it('heads the page with the name and role, no header actions, and the five tabs', async () => {
    const view = renderPage()
    expect(view.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeTruthy()
    const header = view.container.querySelector('header') as HTMLElement
    expect(header.querySelectorAll('button, a')).toHaveLength(0)
    const tabs = view.getAllByRole('tab').map((tab) => tab.textContent?.trim())
    expect(tabs).toEqual([
      'Overview',
      'Profile and bio',
      'Security and access',
      'Notifications',
      'Preferences'
    ])
    await expectNoA11yViolations(view.container)
  })

  it('renames its tabs and metrics through labels', () => {
    const view = renderPage({
      props: {
        labels: {
          tabOverview: 'Visão geral',
          tabSecurity: 'Segurança e acesso',
          contributions: 'Contribuições'
        }
      }
    })
    const tabs = view.getAllByRole('tab').map((tab) => tab.textContent?.trim())
    expect(tabs).toContain('Visão geral')
    expect(tabs).toContain('Segurança e acesso')
    expect(tabs).toContain('Preferences')
    expect(view.container.textContent).toContain('Contribuições')
  })

  it('puts the year filter above everything it changes and switches the year', async () => {
    const view = renderPage()
    const years = view.getByRole('radiogroup', { name: 'Contribution year' })
    const metrics = view.getAllByRole('group', { name: 'Platform contribution metrics' })
    expect(metrics).toHaveLength(2)
    const graph = view.getByRole('grid')
    for (const below of [...metrics, graph]) {
      expect(years.compareDocumentPosition(below) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
    await fireEvent.click(view.getByRole('radio', { name: '2025' }))
    await waitFor(() =>
      expect(view.getByRole('heading', { name: 'Platform contributions in 2025' })).toBeTruthy()
    )
    expect(view.emitted<number[]>('update:selectedYear')?.at(-1)).toEqual([2025])
  })

  it('keeps the five year totals in a compact two-column grid for phones', () => {
    const view = renderPage()
    const compact = view.container.querySelector<HTMLElement>('[data-slot="metrics-compact"]')!
    expect(compact.classList.contains('grid-cols-2')).toBe(true)
    expect(compact.classList.contains('md:hidden')).toBe(true)
    const labels = Array.from(compact.querySelectorAll('[data-slot="stat-tile"]')).map((tile) =>
      tile.querySelector('span')?.textContent?.trim()
    )
    expect(labels).toEqual([
      'Contributions',
      'Deployments',
      'Agent tasks',
      'Longest streak',
      'Current streak'
    ])
  })

  it('turns the year filter into a select past five years', async () => {
    const extra = [2022, 2021].map((year) => ({ ...sampleYears.at(-1)!, year }))
    const view = renderPage({ props: { years: [...sampleYears, ...extra] } })
    expect(view.queryByRole('radiogroup', { name: 'Contribution year' })).toBeNull()
    const trigger = view.getByRole('combobox', { name: 'Contribution year' })
    expect(
      trigger.compareDocumentPosition(view.getByRole('grid')) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    await userEvent.click(trigger)
    await userEvent.click(
      await waitFor(() => document.body.querySelector<HTMLElement>('[role="option"]:nth-child(2)')!)
    )
    await waitFor(() =>
      expect(view.getByRole('heading', { name: 'Platform contributions in 2025' })).toBeTruthy()
    )
  })

  it('filters the history to the day picked in the graph, and shows all days again', async () => {
    const view = renderPage()
    const day = view.container.querySelector<HTMLElement>('[data-date="2026-11-09"]')!
    await fireEvent.click(day)
    await waitFor(() => expect(view.getByRole('button', { name: 'Show all days' })).toBeTruthy())
    expect(view.getByText('Deployed 14 releases across 3 Applications')).toBeTruthy()
    expect(view.queryByText('Published 3 Functions updates')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Show all days' }))
    await waitFor(() => expect(view.getByText('Published 3 Functions updates')).toBeTruthy())
  })

  it('raises the save bar on an edit, discards it, and saves the edited profile', async () => {
    const view = renderPage({ props: { activeTab: 'profile' } })
    expect(saveBar()).toBeNull()
    const first = view.getByLabelText('First name') as HTMLInputElement
    await retype(first, 'Alex')
    await waitFor(() => expect(saveBar()).not.toBeNull())
    await fireEvent.click(view.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(saveBar()).toBeNull())
    expect(first.value).toBe(sampleProfile.firstName)

    await retype(first, 'Alex')
    await waitFor(() => expect(saveBar()).not.toBeNull())
    await fireEvent.click(view.getByRole('button', { name: 'Save' }))
    const payload = view.emitted<unknown[]>('save')!.at(-1)![0] as {
      profile: { firstName: string }
    }
    expect(payload.profile.firstName).toBe('Alex')
  })

  it('asks the browser before a reload drops an unsaved edit, and not once it is discarded', async () => {
    const view = renderPage({ props: { activeTab: 'profile' } })
    const unload = () => {
      const event = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(unload()).toBe(false)
    const first = view.getByLabelText('First name') as HTMLInputElement
    await retype(first, 'Alex')
    await waitFor(() => expect(saveBar()).not.toBeNull())
    expect(unload()).toBe(true)
    await fireEvent.click(view.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(saveBar()).toBeNull())
    expect(unload()).toBe(false)
  })

  it.each([
    [true, 1],
    [false, 0]
  ])('with keyboard shortcuts %s, Command S saves %i times', async (keyboardShortcuts, saves) => {
    const view = renderPage({
      props: { activeTab: 'profile', preferences: { ...samplePreferences, keyboardShortcuts } }
    })
    await retype(view.getByLabelText('First name'), 'Alex')
    await waitFor(() => expect(saveBar()).not.toBeNull())
    pressSave()
    expect(view.emitted('save') ?? []).toHaveLength(saves)
  })

  it('keeps the edits of other tabs when one record comes back saved', async () => {
    const view = renderPage({ props: { activeTab: 'preferences' } })
    await fireEvent.click(view.getByRole('switch', { name: 'Keyboard shortcuts' }))
    await view.rerender({ profile: { ...sampleProfile, firstName: 'Janet' } })
    await waitFor(() => expect(saveBar()).not.toBeNull())
    expect(
      view.getByRole('switch', { name: 'Keyboard shortcuts' }).getAttribute('aria-checked')
    ).toBe('false')
  })

  it('saves Reduce motion with the preferences, in the Motion and keyboard group', async () => {
    const view = renderPage({ props: { activeTab: 'preferences' } })
    const group = view.getByRole('heading', { name: 'Motion and keyboard' })
    expect(group).toBeTruthy()
    const reduceMotion = view.getByRole('switch', { name: 'Reduce motion' })
    expect(reduceMotion.getAttribute('aria-checked')).toBe('false')
    await fireEvent.click(reduceMotion)
    await waitFor(() => expect(saveBar()).not.toBeNull())
    await fireEvent.click(view.getByRole('button', { name: 'Save' }))
    const [payload] = (view.emitted('save')?.at(-1) ?? []) as [
      { preferences: { reduceMotion: boolean; keyboardShortcuts: boolean } }
    ]
    expect(payload.preferences).toEqual({ keyboardShortcuts: true, reduceMotion: true })
    await expectNoA11yViolations(view.container)
  })

  it('lists Product updates and release notes under Product news', async () => {
    const view = renderPage({ props: { activeTab: 'notifications' } })
    expect(view.getByRole('heading', { name: 'Product news' })).toBeTruthy()
    await fireEvent.click(view.getByRole('switch', { name: 'Product updates' }))
    await waitFor(() => expect(saveBar()).not.toBeNull())
    await fireEvent.click(view.getByRole('button', { name: 'Save' }))
    const [payload] = (view.emitted('save')?.at(-1) ?? []) as [
      { notifications: { productUpdates: boolean; releaseNotes: boolean } }
    ]
    expect(payload.notifications.productUpdates).toBe(false)
    expect(payload.notifications.releaseNotes).toBe(true)
  })

  it('places the last token use where the tokens sentence puts it', async () => {
    const view = renderPage({
      props: {
        activeTab: 'security',
        securityPolicy: { ...sampleSecurityPolicy, activeTokensCount: 2, lastTokenClient: 'CLI' },
        labels: {
          tokensSummary: (count: number, client: string) =>
            `${client} usou {time}, de ${count} ativos.`
        }
      }
    })
    const sentence = view.getByText(/^CLI usou/)
    expect(sentence.querySelector('time')).not.toBeNull()
    expect(sentence.textContent?.trim()).toMatch(/^CLI usou \S.*\S, de 2 ativos\.$/)

    await view.rerender({ labels: { tokensSummary: (count: number) => `${count} ativos.` } })
    expect(view.getByText('2 ativos.').textContent?.trim()).toMatch(/^2 ativos\. \S/)
  })

  it('changes the password on its own, with each error on its field', async () => {
    const view = renderPage({ props: { activeTab: 'security' } })
    await fireEvent.click(view.getByRole('button', { name: 'Change password' }))
    expect(view.getByText('Enter your current password.')).toBeTruthy()
    expect(view.getByLabelText('Current password').getAttribute('aria-invalid')).toBe('true')
    await userEvent.type(view.getByLabelText('Current password'), 'old-Passw0rd!')
    await userEvent.type(view.getByLabelText('New password'), 'New-Passw0rd-2026')
    await userEvent.type(view.getByLabelText('Confirm new password'), 'New-Passw0rd-2025')
    expect(view.getByText("The passwords don't match.")).toBeTruthy()
    expect(saveBar()).toBeNull()
    const confirm = view.getByLabelText('Confirm new password')
    await retype(confirm, 'New-Passw0rd-2026')
    await fireEvent.click(view.getByRole('button', { name: 'Change password' }))
    const [, change] = view.emitted<unknown[]>('change-password')!.at(-1)!
    expect(change).toEqual({ currentPassword: 'old-Passw0rd!', newPassword: 'New-Passw0rd-2026' })
    expect(view.emitted('save')).toBeUndefined()
    expect((view.getByLabelText('New password') as HTMLInputElement).value).toBe('')
  })

  it('asks before turning multi-factor off', async () => {
    const view = renderPage({
      props: {
        activeTab: 'security',
        securityPolicy: { ...sampleSecurityPolicy, mfaEnabled: true, mfaEnforced: false }
      }
    })
    await fireEvent.click(view.getByRole('switch', { name: 'Multi-factor authentication' }))
    const dialog = await waitFor(() => {
      const found = document.querySelector('[role="alertdialog"], [role="dialog"]')
      expect(found).not.toBeNull()
      return found as HTMLElement
    })
    expect(view.emitted('mfa-change')).toBeUndefined()
    await fireEvent.click(
      Array.from(dialog.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === 'Turn off'
      )!
    )
    expect(view.emitted<boolean[]>('mfa-change')!.at(-1)).toEqual([false])
  })

  it('keeps multi-factor on until the server turns it off, and shows why it was refused', async () => {
    const policy = { ...sampleSecurityPolicy, mfaEnabled: true, mfaEnforced: false }
    const view = renderPage({ props: { activeTab: 'security', securityPolicy: policy } })
    const mfa = () =>
      view.container.querySelector('[role="switch"][aria-label="Multi-factor authentication"]')!
    await expectDeleteWaits({
      view,
      event: 'mfa-change',
      request: { busy: 'disablingMfa', error: 'disableMfaError' },
      ask: () => fireEvent.click(mfa()),
      confirm: 'Turn off',
      listed: () => mfa().getAttribute('aria-checked') === 'true',
      removed: { securityPolicy: { ...policy, mfaEnabled: false } }
    })
  })

  it('puts the multi-factor switch back when the page passes the old state after a failure', async () => {
    const policy = { ...sampleSecurityPolicy, mfaEnabled: false, mfaEnforced: false }
    const view = renderPage({ props: { activeTab: 'security', securityPolicy: policy } })
    const mfa = () => view.getByRole('switch', { name: 'Multi-factor authentication' })
    await fireEvent.click(mfa())
    expect(view.emitted('mfa-change')).toEqual([[true]])
    expect(mfa().getAttribute('aria-checked')).toBe('true')
    await view.rerender({ securityPolicy: { ...policy } })
    expect(mfa().getAttribute('aria-checked')).toBe('false')
  })

  it('opens on the newest year it is given, also when the years arrive later', async () => {
    const years = [{ ...sampleYears[0]!, year: 2027 }, ...sampleYears]
    const view = renderPage({ props: { years: [], loading: true } })
    await view.rerender({ years, loading: false })
    expect(await view.findByText('Platform contributions in 2027')).toBeTruthy()
    expect(view.emitted('update:selectedYear')).toEqual([[2027]])
  })

  it('draws a placeholder on a settings tab while the profile loads', () => {
    const view = render(UserProfile, { props: { activeTab: 'profile', loading: true } })
    expect(view.queryByLabelText('First name')).toBeNull()
  })

  it('blocks a save with an empty name or a bad email, with the error on the field', async () => {
    const view = renderPage({ props: { activeTab: 'profile' } })
    const email = view.getByLabelText('Email') as HTMLInputElement
    await retype(email, 'jane.doe')
    await userEvent.clear(view.getByLabelText('First name'))
    await waitFor(() => expect(saveBar()).not.toBeNull())
    await fireEvent.click(view.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(view.getByText('Enter your first name.')).toBeTruthy())
    expect(view.getByText(/Enter an email address/)).toBeTruthy()
    expect(view.emitted('save')).toBeUndefined()
    expect(document.activeElement).toBe(view.getByLabelText('First name'))
  })

  it('lights up every day the history lists, and nothing after the newest entry', () => {
    const [year] = sampleYears
    const lit = new Set(year!.items.filter((item) => item.count > 0).map((item) => item.date))
    const newest = year!.months
      .flatMap((month) => month.entries)
      .reduce((last, entry) => (entry.date > last ? entry.date : last), '')
    for (const entry of year!.months.flatMap((month) => month.entries)) {
      expect(lit.has(entry.date)).toBe(true)
    }
    expect(year!.items.every((item) => item.date <= newest)).toBe(true)
  })

  it('labels the panel with the open tab', async () => {
    const view = renderPage()
    const panel = await waitFor(() => {
      const found = view.getByRole('tabpanel')
      expect(found.getAttribute('aria-labelledby')).toBeTruthy()
      return found
    })
    expect(document.getElementById(panel.getAttribute('aria-labelledby')!)?.textContent).toContain(
      'Overview'
    )
  })

  it('sums up the account beside the overview and opens the Security tab from it', async () => {
    const view = renderPage()
    expect(view.getByRole('complementary', { name: 'Profile summary' })).toBeTruthy()
    expect(view.getByText('Pacific Time (Los Angeles)')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Review security' }))
    await waitFor(() =>
      expect(
        view.getByRole('tab', { name: 'Security and access' }).getAttribute('aria-selected')
      ).toBe('true')
    )
    expect(view.queryByRole('button', { name: 'Review security' })).toBeNull()
  })

  it('keeps the account details rail beside every tab, with a copyable user ID', async () => {
    const view = renderPage({ props: { activeTab: 'profile' } })
    const rail = view.getByRole('complementary', { name: 'Profile summary' })
    expect(within(rail).getByText(sampleProfile.id)).toBeTruthy()
    expect(within(rail).getByRole('button', { name: 'Copy user ID' })).toBeTruthy()
    expect(within(rail).getByRole('button', { name: 'Copy email' })).toBeTruthy()
    expect(within(rail).getByText('Last sign-in')).toBeTruthy()
    const header = view.container.querySelector('header') as HTMLElement
    const tabs = view.getAllByRole('tab')[0]!
    expect(header.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })

  it('replaces the page with a danger alert that retries', async () => {
    const view = render(UserProfile, { props: { error: 'The profile service timed out.' } })
    expect(view.queryByRole('tab')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('isolates the handle as left-to-right text so it reads the same in right-to-left', () => {
    const view = renderPage()
    const handle = view.getByText('@jane.doe')
    expect(handle.tagName).toBe('BDI')
    expect(handle.getAttribute('dir')).toBe('ltr')
  })

  it('keeps the year row in place while the activity loads', () => {
    const view = render(UserProfile, { props: { loading: true } })
    expect(view.container.querySelector('[data-slot="year-loading"]')).not.toBeNull()
  })

  it('dates every history entry, not only its time', () => {
    const view = renderPage()
    const times = Array.from(
      view.container.querySelectorAll<HTMLElement>('[data-slot="timeline-meta"]')
    ).map((meta) => meta.textContent ?? '')
    expect(times.length).toBeGreaterThan(0)
    for (const time of times)
      expect(time).toMatch(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/)
  })

  it('changes the picture on its own and keeps the unsaved edits of the other fields', async () => {
    const view = renderPage({
      props: { activeTab: 'profile', profile: sampleProfile }
    })
    await userEvent.click(view.getByRole('button', { name: 'Remove' }))
    expect(view.emitted('remove-avatar')).toHaveLength(1)
    await view.rerender({ profile: { ...sampleProfile, avatar: '' } })
    expect(saveBar()).toBeNull()
    const remove = view.getByRole('button', { name: 'Remove' })
    expect(remove.getAttribute('aria-disabled')).toBe('true')
    expect(remove.getAttribute('title')).toBe('There is no picture to remove.')

    const lastName = view.getByRole('textbox', { name: 'Last name' })
    await userEvent.fill(lastName, 'Smith')
    await waitFor(() => expect(saveBar()).toBeTruthy())
    await view.rerender({ profile: { ...sampleProfile, avatar: 'data:image/png;base64,AA==' } })
    expect((lastName as HTMLInputElement).value).toBe('Smith')
    expect(saveBar()).toBeTruthy()
    expect(remove.getAttribute('aria-disabled')).toBeNull()
  })

  it('shows the not-found state and no sample person when the page passes nothing', async () => {
    const view = render(UserProfile)
    const blocked = view.getByTestId('account-user-profile__blocked')
    expect(blocked.dataset['type']).toBe('not-found')
    expect(view.queryByRole('tab')).toBeNull()
    expect(view.container.textContent).not.toContain(sampleProfile.email)
    await view.rerender({ profile: sampleProfile })
    await waitFor(() => expect(view.getAllByRole('tab')).toHaveLength(5))
  })
})
