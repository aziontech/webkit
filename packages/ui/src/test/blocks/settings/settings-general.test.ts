import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, ref } from 'vue'

import { sampleGeneralSettings } from '../../../../blocks/settings/settings-general/sample'
import SettingsGeneral from '../../../../blocks/settings/settings-general/settings-general.vue'
import ErrorVariant from '../../../../blocks/settings/settings-general/variants/error.vue'
import Loading from '../../../../blocks/settings/settings-general/variants/loading.vue'
import SaveError from '../../../../blocks/settings/settings-general/variants/save-error.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'
import { expectNoA11yViolations } from '../../axe'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(SettingsGeneral, {
    ...options,
    props: { settings: sampleGeneralSettings, ...options.props }
  })

const saveBar = () => document.querySelector('[data-testid="save-bar"]')

describe('settings/settings-general', () => {
  it('renders the three groups with the sample and no save bar', async () => {
    const view = renderPage()
    expect(view.getByRole('heading', { level: 1, name: 'General' })).toBeTruthy()
    for (const group of ['Organization', 'Appearance', 'Language and region']) {
      expect(view.getByRole('heading', { name: group })).toBeTruthy()
    }
    expect(view.getByRole('textbox', { name: 'Organization name' })).toHaveProperty(
      'value',
      'Acme Inc.'
    )
    expect(view.getByTestId('settings-general__organization-id').textContent).toContain('58126')
    expect(view.getByRole('textbox', { name: 'Website' })).toHaveProperty('value', '')
    expect(view.getByRole('radio', { name: 'Blue' })).toHaveProperty('checked', true)
    expect(view.getByRole('radiogroup', { name: 'Theme' })).toBeTruthy()
    expect(view.getByRole('radio', { name: 'System' })).toHaveProperty('checked', true)
    expect(
      view.getByRole('switch', { name: 'Keyboard shortcuts' }).getAttribute('aria-checked')
    ).toBe('true')
    expect(saveBar()).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('opens blank, with no sample text, when the page passes nothing', () => {
    const view = render(SettingsGeneral)
    expect(view.getByRole('textbox', { name: 'Organization name' })).toHaveProperty('value', '')
    expect(view.queryByTestId('settings-general__organization-id')).toBeNull()
    expect(view.container.textContent).not.toContain('58126')
    expect(saveBar()).toBeNull()
  })

  it('applies the theme and shortcuts on change, outside Save', async () => {
    const view = renderPage()
    await userEvent.click(view.getByRole('radio', { name: 'Dark' }))
    expect(view.emitted('update:theme')?.at(-1)).toEqual(['dark'])
    await userEvent.click(view.getByRole('switch', { name: 'Keyboard shortcuts' }))
    expect(view.emitted('update:keyboardShortcuts')?.at(-1)).toEqual([false])
    expect(saveBar()).toBeNull()
  })

  it('raises the save bar on an edit and submits the whole draft', async () => {
    const view = renderPage()
    await userEvent.click(view.getByRole('radio', { name: 'Teal' }))
    await waitFor(() => expect(saveBar()).toBeTruthy())
    await userEvent.click(view.getByRole('button', { name: /^Save/ }))
    const [, values] = view.emitted('submit')!.at(-1) as [Event, Record<string, unknown>]
    expect(values).toMatchObject({ organizationName: 'Acme Inc.', accentColor: 'teal' })
  })

  it('checks the name and the website on Save and focuses the first error', async () => {
    const view = renderPage()
    const name = view.getByRole('textbox', { name: 'Organization name' })
    await userEvent.clear(name)
    await userEvent.type(view.getByRole('textbox', { name: 'Website' }), 'not a domain')
    await userEvent.click(view.getByRole('button', { name: /^Save/ }))
    expect(view.emitted('submit')).toBeUndefined()
    expect(view.getByText('This field is required.')).toBeTruthy()
    expect(view.getByText('Enter a domain, such as example.com.')).toBeTruthy()
    expect(name.getAttribute('aria-invalid')).toBe('true')
    await waitFor(() => expect(document.activeElement).toBe(name))
  })

  it('discards the draft back to the saved settings', async () => {
    const view = renderPage()
    await userEvent.click(view.getByRole('radio', { name: 'Violet' }))
    await waitFor(() => expect(saveBar()).toBeTruthy())
    await userEvent.click(view.getByRole('button', { name: 'Discard' }))
    expect(view.emitted('discard')).toHaveLength(1)
    expect(view.getByRole('radio', { name: 'Blue' })).toHaveProperty('checked', true)
  })

  it('locks the fieldset while saving', () => {
    const view = renderPage({
      props: { saving: true, defaultDraft: { weekStart: 'monday' } }
    })
    expect(view.container.querySelector('fieldset')?.disabled).toBe(true)
    expect(view.getByRole('button', { name: 'Discard' })).toHaveProperty('disabled', true)
  })

  it('says the save failed beside Save, which retries with the draft', async () => {
    const view = renderPage({
      props: {
        defaultDraft: { timezone: 'America/New_York' },
        saveError: "The request didn't reach the server. Your changes are kept."
      }
    })
    expect(view.getByRole('alert').textContent).toContain("The settings weren't saved.")
    await userEvent.click(view.getByRole('button', { name: /^Save/ }))
    const [, values] = view.emitted('submit')!.at(-1) as [Event, Record<string, unknown>]
    expect(values.timezone).toBe('America/New_York')
    view.unmount()

    const variant = render(SaveError)
    expect(variant.getByRole('alert')).toBeTruthy()
    await expectNoA11yViolations(variant.container)
  })

  it('drops the failure on Discard, so the next edit starts clean', async () => {
    const view = renderPage({ props: { defaultDraft: { weekStart: 'monday' } } })
    await view.rerender({ saving: true })
    await view.rerender({ saving: false, saveError: "The request didn't reach the server." })
    await waitFor(() => expect(view.getByRole('alert')).toBeTruthy())
    await userEvent.click(view.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(saveBar()).toBeNull())
    await userEvent.click(view.getByRole('radio', { name: 'Teal' }))
    await waitFor(() => expect(saveBar()).toBeTruthy())
    expect(view.queryByRole('alert')).toBeNull()
  })

  it('shows Skeleton cards while loading and an Alert with Try again on a load failure', async () => {
    const loading = render(Loading)
    expect(loading.getByRole('status', { name: 'Loading the general settings' })).toBeTruthy()
    expect(loading.queryByRole('textbox', { name: 'Organization name' })).toBeNull()
    loading.unmount()

    const failed = render(SettingsGeneral, {
      props: { error: 'The settings could not be loaded.' }
    })
    await userEvent.click(failed.getByRole('button', { name: 'Try again' }))
    expect(failed.emitted('retry')).toHaveLength(1)
    failed.unmount()

    const variant = render(ErrorVariant)
    expect(variant.getByRole('button', { name: 'Try again' })).toBeTruthy()
    await expectNoA11yViolations(variant.container)
  })

  it('rewords the page, its groups and its choices through labels', () => {
    const view = renderPage({
      props: {
        labels: {
          title: 'Geral',
          organization: 'Organização',
          appearance: 'Aparência',
          timezoneUtc: 'Tempo Universal Coordenado (UTC)'
        }
      }
    })
    expect(view.getByRole('heading', { level: 1, name: 'Geral' })).toBeTruthy()
    expect(view.getByRole('heading', { name: 'Organização' })).toBeTruthy()
    expect(view.getByRole('heading', { name: 'Aparência' })).toBeTruthy()
    expect(view.container.textContent).toContain('Tempo Universal Coordenado (UTC)')
    expect(view.container.querySelector('[data-block="settings/settings-general"]')).not.toBeNull()
  })

  it('asks before leaving with edits, through confirmLeave and an installed router guard', async () => {
    const pageEl = ref<{ confirmLeave: () => Promise<boolean> } | null>(null)
    const view = render(
      defineComponent({
        components: { SettingsGeneral },
        setup: () => ({ pageEl, settings: sampleGeneralSettings }),
        template: '<SettingsGeneral ref="pageEl" :settings="settings" />'
      })
    )
    expect(await pageEl.value?.confirmLeave()).toBe(true)
    await userEvent.click(view.getByRole('radio', { name: 'Teal' }))
    const kept = pageEl.value?.confirmLeave()
    const dialog = await view.findByRole('alertdialog', { name: 'Unsaved changes' })
    await fireEvent.click(within(dialog).getByRole('button', { name: 'Keep editing' }))
    expect(await kept).toBe(false)
    expect(view.getByRole('radio', { name: 'Teal' })).toHaveProperty('checked', true)

    let hook: LeaveGuardHook | undefined
    const remove = installLeaveGuard({
      beforeEach: (next) => {
        hook = next
      }
    })
    const left = hook?.({ path: '/billing' }, { path: '/settings/general' })
    const again = await view.findByRole('alertdialog', { name: 'Unsaved changes' })
    await fireEvent.click(within(again).getByRole('button', { name: 'Discard changes' }))
    expect(await left).toBe(true)
    expect(view.getByRole('radio', { name: 'Blue' })).toHaveProperty('checked', true)
    remove()
  })
})
