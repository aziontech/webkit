import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, ref } from 'vue'

import { countryCodes, countryOptions } from '../../../../blocks/settings/settings-form/countries'
import ProfilePage from '../../../../blocks/settings/settings-form/parts/profile-page.vue'
import {
  sampleProfile,
  sampleProfileAccount
} from '../../../../blocks/settings/settings-form/sample'
import SettingsForm from '../../../../blocks/settings/settings-form/settings-form.vue'
import Profile from '../../../../blocks/settings/settings-form/variants/profile.vue'
import Failed from '../../../../blocks/settings/settings-form/variants/profile-error.vue'
import Loading from '../../../../blocks/settings/settings-form/variants/profile-loading.vue'
import SaveError from '../../../../blocks/settings/settings-form/variants/save-error.vue'
import Saving from '../../../../blocks/settings/settings-form/variants/saving.vue'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(SettingsForm, { ...options, props: { profile: sampleProfile, ...options.props } })

const renderProfile = (options: { props?: Record<string, unknown> } = {}) =>
  render(ProfilePage, { ...options, props: { profile: sampleProfileAccount, ...options.props } })

useToastRegion()

afterEach(() => cleanup())
describe('settings/settings-form · Profile', () => {
  it('names the selected country through Intl and takes a countries prop instead', () => {
    const view = render(Profile)
    expect(view.getByRole('combobox', { name: 'Country' }).textContent).toContain('United States')
    view.unmount()
    const narrowed = renderProfile({
      props: { countries: [{ label: 'Estados Unidos', value: 'us' }] }
    })
    expect(narrowed.getByRole('combobox', { name: 'Country' }).textContent).toContain(
      'Estados Unidos'
    )
  })

  it('lists every ISO 3166 country, named by Intl', () => {
    expect(countryCodes).toHaveLength(249)
    const options = countryOptions('en')
    expect(options.find((option) => option.value === 'pt')?.label).toBe('Portugal')
    expect(options[0]?.label.localeCompare(options[1]?.label ?? '')).toBeLessThan(0)
  })

  it('takes the state and city as text for any country and clears them when the country changes', async () => {
    const view = renderProfile({
      props: {
        countries: [
          { label: 'United States', value: 'us' },
          { label: 'Portugal', value: 'pt' }
        ]
      }
    })
    const state = view.getByRole<HTMLInputElement>('textbox', { name: 'State or region' })
    const city = view.getByRole<HTMLInputElement>('textbox', { name: 'City' })
    expect([state.value, city.value]).toEqual(['California', 'San Francisco'])
    await userEvent.click(view.getByRole('combobox', { name: 'Country' }))
    await userEvent.click(within(document.body).getByRole('option', { name: 'Portugal' }))
    await waitFor(() => expect([state.value, city.value]).toEqual(['', '']))
    await userEvent.fill(city, 'Porto')
    expect(city.value).toBe('Porto')
    expect(view.queryByRole('combobox', { name: 'Font family' })).toBeNull()
  })

  it('locks the address fields while saving and rewords their titles', () => {
    const view = renderProfile({
      props: { saving: true, labels: { state: 'Estado', city: 'Cidade' } }
    })
    expect(view.getByRole('combobox', { name: 'Country' })).toHaveAttribute('data-disabled')
    for (const name of ['Estado', 'Cidade'])
      expect(view.getByRole('textbox', { name })).toBeDisabled()
  })

  it('links to MFA management instead of a second enforcement switch', () => {
    const view = render(Profile)
    expect(view.queryByRole('switch', { name: /multi-factor/i })).toBeNull()
    expect(view.getByRole('link', { name: 'Manage MFA' }).getAttribute('href')).toBe(
      '/settings/mfa'
    )
    expect(view.getByRole('link', { name: 'Connect GitLab' }).getAttribute('href')).toBe(
      '/settings/credentials?provider=gitlab'
    )
  })

  it('shows Client ID as copyable text and marks the GitHub tab link as external', () => {
    const view = render(Profile)
    expect(view.queryByRole('textbox', { name: 'Client ID' })).toBeNull()
    expect(view.getByRole('button', { name: 'Copy client ID' })).toBeTruthy()
    expect(view.getByTestId('profile-general-group__client-id').textContent).toContain('9757a')
    expect(view.queryByTestId('copy-text')).toBeNull()
    const github = view.getByRole('link', { name: 'Manage GitHub (opens in a new tab)' })
    expect(github.getAttribute('target')).toBe('_blank')
    expect(github.querySelector('.az-external-link')).not.toBeNull()
  })

  it('starts with Billing emails empty and asks for it on Save', async () => {
    const view = render(Profile)
    const emails = view.getByRole('textbox', { name: 'Billing emails' }) as HTMLTextAreaElement
    expect(emails.value).toBe('')
    await userEvent.type(view.getByRole('textbox', { name: 'Tax ID' }), '12-3456789')
    await fireEvent.click(view.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(document.activeElement).toBe(emails))
    expect(view.getByText('This field is required.')).toBeTruthy()
  })

  it('deletes the account only after the name is typed', async () => {
    const view = render(Profile)
    await fireEvent.click(view.getByRole('button', { name: 'Delete account' }))
    const dialog = await view.findByRole('alertdialog', { name: 'Delete account' })
    const confirm = within(dialog).getByRole('button', { name: 'Delete account' })
    expect(confirm).toBeDisabled()
    await userEvent.type(within(dialog).getByRole('textbox'), 'Acme')
    await waitFor(() => expect(confirm).toBeEnabled())
  })

  it('emits delete and closes the dialog only once the deletion ends', async () => {
    const view = renderProfile()
    await fireEvent.click(view.getByRole('button', { name: 'Delete account' }))
    const dialog = await view.findByRole('alertdialog', { name: 'Delete account' })
    await userEvent.type(within(dialog).getByRole('textbox'), 'Acme')
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Delete account' }))
    expect(view.emitted('delete')).toHaveLength(1)
    await view.rerender({ deleting: true })
    expect(view.queryByRole('alertdialog')).toBeTruthy()
    await view.rerender({ deleting: false, deleteError: 'Transfer your projects first.' })
    await waitFor(() =>
      expect(view.getByRole('alertdialog').textContent).toContain('Transfer your projects first.')
    )
    await view.rerender({ deleting: true, deleteError: '' })
    expect(view.getByRole('alertdialog').textContent).not.toContain('Transfer your projects first.')
    await view.rerender({ deleting: false })
    await waitFor(() => expect(view.queryByRole('alertdialog')).toBeNull())
  })

  it('asks before leaving with unsaved edits, keeps them on Keep editing and drops them on Discard', async () => {
    const pageEl = ref<{ confirmLeave: () => Promise<boolean> } | null>(null)
    const view = render(
      defineComponent({
        components: { ProfilePage },
        setup: () => ({ pageEl, profile: sampleProfileAccount }),
        template: '<ProfilePage ref="pageEl" :profile="profile" />'
      })
    )
    expect(await pageEl.value?.confirmLeave()).toBe(true)
    expect(view.queryByRole('alertdialog')).toBeNull()

    const name = view.getByRole<HTMLInputElement>('textbox', { name: 'Account name' })
    await userEvent.fill(name, 'Acme Labs')
    const kept = pageEl.value?.confirmLeave()
    const dialog = await view.findByRole('alertdialog', { name: 'Unsaved changes' })
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Keep editing' }))
    expect(await kept).toBe(false)
    expect(name.value).toBe('Acme Labs')

    const left = pageEl.value?.confirmLeave()
    const again = await view.findByRole('alertdialog', { name: 'Unsaved changes' })
    await fireEvent.click(within(again).getByRole('button', { name: 'Discard changes' }))
    expect(await left).toBe(true)
    expect(name.value).toBe('Acme')
  })

  it('shows skeleton sections in the shape of the settings rows while loading and a Try again alert when it fails', async () => {
    const loading = render(Loading)
    const busy = loading.getByLabelText('Loading the profile')
    expect(busy.getAttribute('aria-busy')).toBe('true')
    expect(loading.queryByRole('textbox', { name: 'Account name' })).toBeNull()
    const rows = busy.querySelectorAll('[data-slot="settings-row"]')
    expect(rows.length).toBeGreaterThan(3)
    rows.forEach((row) => {
      expect(
        row.querySelector('[data-testid="settings-row__title"] [data-testid="skeleton"]')
      ).not.toBeNull()
      expect(
        row.querySelector('[data-testid="settings-row__control"] [data-testid="skeleton"]')
      ).not.toBeNull()
    })
    loading.unmount()
    const failed = render(Failed)
    expect(failed.container.textContent).toContain('The profile could not be loaded.')
    failed.unmount()
    const page = render(ProfilePage, {
      props: { profile: sampleProfileAccount, error: 'The profile could not be loaded.' }
    })
    await fireEvent.click(page.getByRole('button', { name: 'Try again' }))
    expect(page.emitted<unknown[]>('retry')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    await page.rerender({ error: '' })
    expect(page.getByRole('textbox', { name: 'Account name' })).toBeTruthy()
  })
})

describe('settings/settings-form', () => {
  it('renders each topic as a section heading', () => {
    const view = renderPage()
    for (const name of ['General', 'Preferences', 'Notifications'])
      expect(view.getByRole('heading', { level: 2, name })).toBeTruthy()
  })

  it('rewords its headings and actions through labels', async () => {
    const view = renderPage({
      props: { labels: { general: 'Geral', preferences: 'Preferências', discard: 'Descartar' } }
    })
    expect(view.getByRole('heading', { level: 2, name: 'Geral' })).toBeTruthy()
    expect(view.getByRole('heading', { level: 2, name: 'Preferências' })).toBeTruthy()
    await fireEvent.update(view.getByLabelText('Email'), 'alex.morgan@example.com')
    expect(await view.findByRole('button', { name: 'Descartar' })).toBeTruthy()
    expect(view.getByRole('heading', { level: 2, name: 'Notifications' })).toBeTruthy()
  })

  it('rewords the profile page and its groups through labels', () => {
    const view = renderProfile({
      props: { labels: { dangerZone: 'Zona de perigo', companyInformation: 'Empresa' } }
    })
    expect(view.container.textContent).toContain('Zona de perigo')
    expect(view.container.textContent).toContain('Empresa')
    expect(view.container.textContent).toContain('Login settings')
  })

  it('mounts the save bar only once the form changes, then emits and saves', async () => {
    const view = renderPage()
    expect(view.queryByTestId('save-bar')).toBeNull()
    await fireEvent.update(view.getByLabelText('Email'), 'alex.morgan@example.com')
    const save = (await view.findByRole('button', { name: 'Save' })) as HTMLButtonElement
    const discard = view.getByRole('button', { name: 'Discard' }) as HTMLButtonElement
    expect(save.disabled).toBe(false)
    await fireEvent.click(save)
    const [event, values] = view.emitted<unknown[]>('submit')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(values).toMatchObject({ fullName: 'Alex Morgan', email: 'alex.morgan@example.com' })
    await view.rerender({ loading: true })
    expect(discard.disabled).toBe(true)
    await view.rerender({ loading: false })
    await waitFor(() => expect(document.body.textContent).toContain('Profile saved.'))
    await waitFor(() => expect(view.queryByTestId('save-bar')).toBeNull())
  })

  it('opens blank, with no sample text, when the page passes nothing', () => {
    const view = render(SettingsForm)
    expect((view.getByLabelText('Full name') as HTMLInputElement).value).toBe('')
    expect(view.queryByTestId('save-bar')).toBeNull()
    view.unmount()
    const profile = render(ProfilePage)
    expect(profile.getByRole('textbox', { name: 'Account name' })).toHaveProperty('value', '')
    expect(profile.queryByTestId('profile-general-group__client-id')).toBeNull()
    expect(profile.getByRole('link', { name: 'Connect GitHub' })).toBeTruthy()
    expect(profile.getByRole('button', { name: 'Delete account' })).toBeDisabled()
    expect(profile.container.textContent).not.toMatch(/jane-doe|9757a/)
  })

  it('opens on the profile it is given', () => {
    const view = render(SettingsForm, {
      props: {
        profile: {
          fullName: 'Jane Doe',
          email: 'jane.doe@example.com',
          timezone: 'utc',
          language: 'en',
          productUpdates: false
        }
      }
    })
    expect((view.getByLabelText('Full name') as HTMLInputElement).value).toBe('Jane Doe')
    expect((view.getByLabelText('Email') as HTMLInputElement).value).toBe('jane.doe@example.com')
    expect(view.getByRole('switch', { name: 'Product updates' }).getAttribute('aria-checked')).toBe(
      'false'
    )
  })

  it('shows the save error in the save bar, not a toast over it, and Save retries', async () => {
    const view = render(SettingsForm, {
      props: {
        profile: sampleProfile,
        defaultDraft: { email: 'alex.morgan@example.com' },
        error: "The request didn't reach the server. Your changes are kept."
      }
    })
    const bar = view.getByTestId('save-bar')
    const alert = within(bar).getByRole('alert')
    expect(alert.textContent).toContain("The profile wasn't saved.")
    expect(alert.textContent).toContain("The request didn't reach the server.")
    expect(document.body.textContent?.split("The profile wasn't saved.").length).toBe(2)
    const lead = Array.from(alert.querySelectorAll('span')).find(
      (span) => span.textContent === "The profile wasn't saved."
    )
    expect(lead?.classList.contains('text-label-md')).toBe(true)
    await fireEvent.click(within(bar).getByRole('button', { name: /^Save/ }))
    expect(view.emitted<unknown[]>('submit')?.[0]?.[1]).toMatchObject({
      email: 'alex.morgan@example.com'
    })
  })

  it.each([Saving, SaveError])(
    'opens a save state dirty with the editable email empty',
    (Variant) => {
      const view = render(Variant)
      expect((view.getByLabelText('Email') as HTMLInputElement).value).toBe('')
      expect(view.getByText('Eastern Time (New York)')).toBeTruthy()
    }
  )
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)
const pressShortcut = (key: string, target: Element = document.body) => {
  const event = new KeyboardEvent('keydown', {
    key,
    metaKey: apple,
    ctrlKey: !apple,
    bubbles: true,
    cancelable: true
  })
  target.dispatchEvent(event)
  return event
}

describe('settings/settings-form save shortcut', () => {
  it('drops the failure on Discard, so the next edit starts clean', async () => {
    const view = renderPage({ props: { defaultDraft: { fullName: 'Jane Doe' } } })
    const failure = () => view.queryByTestId('save-bar')?.querySelector('[role="alert"]') ?? null
    await view.rerender({ loading: true })
    await view.rerender({ loading: false, error: "The request didn't reach the server." })
    await waitFor(() => expect(failure()).not.toBeNull())
    await fireEvent.click(view.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(view.queryByTestId('save-bar')).toBeNull())
    await userEvent.fill(view.getByRole('textbox', { name: 'Full name' }), 'Sam Lee')
    await waitFor(() => expect(view.getByTestId('save-bar')).toBeTruthy())
    expect(failure()).toBeNull()
    await view.rerender({ loading: true })
    await view.rerender({ loading: false })
    await waitFor(() => expect(failure()).not.toBeNull())
  })

  it('leaves Command S to the browser while clean and saves on it once the form changes', async () => {
    const view = renderPage()
    expect(pressShortcut('s').defaultPrevented).toBe(false)
    expect(view.emitted('submit')).toBeUndefined()
    const email = view.getByLabelText('Email') as HTMLInputElement
    await fireEvent.update(email, 'alex.morgan@example.com')
    const save = await view.findByRole('button', { name: 'Save' })
    expect(save.getAttribute('aria-keyshortcuts')).toBe('Meta+S Control+S')
    expect(save.querySelector('[data-testid="kbd"]')).not.toBeNull()
    expect(
      save
        .querySelector('[data-testid="shortcut-hint"]')
        ?.classList.contains('pointer-coarse:hidden')
    ).toBe(true)
    email.focus()
    pressShortcut('s', email)
    const [event, values] = view.emitted<unknown[]>('submit')?.[0] ?? []
    expect(event).toBeInstanceOf(KeyboardEvent)
    expect(values).toMatchObject({ email: 'alex.morgan@example.com' })
  })

  it('saves the Profile on Command S and leaves the browser save alone when clean', async () => {
    const view = renderProfile()
    expect(pressShortcut('s').defaultPrevented).toBe(false)
    const name = view.getByRole('textbox', { name: 'Account name' }) as HTMLInputElement
    await fireEvent.update(name, 'Acme Labs')
    await fireEvent.update(
      view.getByRole('textbox', { name: 'Billing emails' }),
      'billing@example.com'
    )
    const save = await waitFor(() => view.getByRole('button', { name: 'Save' }))
    expect(save.getAttribute('aria-keyshortcuts')).toBe('Meta+S Control+S')
    name.focus()
    expect(pressShortcut('s', name).defaultPrevented).toBe(true)
    expect(view.emitted<unknown[]>('submit')?.[0]?.[1]).toMatchObject({ accountName: 'Acme Labs' })
    await view.rerender({ saving: true })
    await waitFor(() => expect(save.getAttribute('aria-busy')).toBe('true'))
  })
})
