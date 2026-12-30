import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import AccountSsoSettings from '../../../../blocks/account/account-sso-settings/account-sso-settings.vue'
import {
  sampleConnection,
  sampleDomainPending,
  sampleOwners,
  samplePage,
  sampleServiceProvider,
  sampleTestFailed
} from '../../../../blocks/account/account-sso-settings/sample'
import Loading from '../../../../blocks/account/account-sso-settings/variants/loading.vue'
import OidcDetails from '../../../../blocks/account/account-sso-settings/variants/oidc-details.vue'
import Required from '../../../../blocks/account/account-sso-settings/variants/required.vue'
import TestError from '../../../../blocks/account/account-sso-settings/variants/test-error.vue'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'

const dialog = () => document.querySelector<HTMLElement>('[role="alertdialog"], [role="dialog"]')
const opened = async () => {
  await waitFor(() => expect(dialog()).not.toBeNull())
  return dialog() as HTMLElement
}
const renderPage = (props: Record<string, unknown> = {}) =>
  render(AccountSsoSettings, { props: { ...samplePage, ...props } })
const requireSwitch = (view: ReturnType<typeof renderPage>, hidden = false) =>
  view.getByRole('switch', { name: 'Require SSO for everyone', hidden })

describe('account/account-sso-settings', () => {
  it('is not set up with no connection, and the button opens an empty form', async () => {
    const view = render(AccountSsoSettings, { props: { serviceProvider: sampleServiceProvider } })
    expect(view.container.textContent).toContain('Single sign-on is not set up')
    expect(view.container.textContent).not.toContain('Okta answered')
    await userEvent.click(view.getByRole('button', { name: 'Set up single sign-on' }))
    const panel = await opened()
    await userEvent.click(within(panel).getByRole('button', { name: /Save details/ }))
    expect(view.emitted('save')).toBeUndefined()
    expect(panel.textContent).toContain('Enter the name.')
    expect(panel.textContent).toContain('Enter a domain, such as example.com.')
  })

  it('confirms before it requires SSO and names the owners who keep a way in', async () => {
    const view = renderPage()
    await userEvent.click(requireSwitch(view))
    const box = await opened()
    expect(box.textContent).toContain('24 people sign in with Okta')
    expect(box.textContent).toContain('Avery Stone and Jordan Reyes keep a password and MFA')
    expect(view.emitted('require')).toBeUndefined()
    await userEvent.click(within(box).getByRole('button', { name: 'Require SSO' }))
    await waitFor(() => expect(view.emitted('require')).toHaveLength(1))
    expect(requireSwitch(view, true).getAttribute('aria-checked')).toBe('false')
  })

  it.each([
    ['require', 'Require SSO', 'requiring', 'requireError', false],
    ['relax', 'Stop requiring SSO', 'relaxing', 'relaxError', true]
  ] as const)(
    'keeps the policy until the server confirms %s, and shows why it was refused',
    async (event, confirm, busy, error, required) => {
      const view = renderPage({ required })
      const toggle = requireSwitch(view)
      await expectDeleteWaits({
        view,
        event,
        request: { busy, error },
        ask: () => userEvent.click(toggle),
        confirm,
        listed: () => toggle.getAttribute('aria-checked') === String(required),
        removed: { required: !required }
      })
    }
  )

  it.each(['requiring', 'relaxing'])('locks the Switch while %s runs', (busy) => {
    expect(requireSwitch(renderPage({ required: true, [busy]: true }))).toBeDisabled()
  })

  it('answers the required page: the dialog waits, then the Switch turns off and keeps the focus', async () => {
    const view = render(Required)
    const toggle = requireSwitch(view)
    await userEvent.click(toggle)
    const box = await opened()
    await userEvent.click(within(box).getByRole('button', { name: 'Stop requiring SSO' }))
    await waitFor(() => expect(box.querySelector('[data-loading]')).not.toBeNull())
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    await waitFor(() => expect(dialog()).toBeNull(), { timeout: 3000 })
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    await waitFor(() => expect(toggle).toHaveFocus())
  })

  it.each([
    ['an unverified domain', { domain: sampleDomainPending }, 'Verify the email domain first.'],
    ['a failed test', { test: sampleTestFailed }, 'Run a successful test sign-in first.'],
    [
      'no owner with MFA',
      { owners: sampleOwners.map((owner) => ({ ...owner, mfaEnabled: false })) },
      'Needs one account owner with MFA'
    ]
  ])('cannot require SSO with %s', (_case, props, reason) => {
    const view = renderPage(props)
    expect(requireSwitch(view)).toBeDisabled()
    expect(view.container.textContent).toContain(reason)
  })

  it('warns when one owner alone can recover the account', async () => {
    const view = renderPage({ owners: sampleOwners.slice(0, 1) })
    await userEvent.click(requireSwitch(view))
    expect((await opened()).textContent).toContain('Add a second owner')
  })

  it('always lets an owner stop requiring SSO, also when the provider fails', async () => {
    const view = renderPage({ required: true, test: sampleTestFailed, domain: sampleDomainPending })
    expect(requireSwitch(view)).not.toBeDisabled()
    expect(view.container.textContent).toContain('People may not be able to sign in.')
    await userEvent.click(requireSwitch(view))
    await userEvent.click(
      within(await opened()).getByRole('button', { name: 'Stop requiring SSO' })
    )
    await waitFor(() => expect(view.emitted('relax')).toHaveLength(1))
  })

  it('asks before it saves new, untested details, and keeps SSO required until they are saved', async () => {
    const view = renderPage({ required: true, editing: true })
    const panel = await opened()
    await userEvent.click(within(panel).getByRole('button', { name: /Save details/ }))
    const confirm = await waitFor(() =>
      view.getByRole('button', { name: 'Save and stop requiring' })
    )
    expect(view.emitted('save')).toBeUndefined()
    await userEvent.click(confirm)
    await waitFor(() => expect(view.emitted('save')).toHaveLength(1))
    expect(view.emitted('relax')).toBeUndefined()
    expect(requireSwitch(view, true).getAttribute('aria-checked')).toBe('true')
    expect(view.emitted<unknown[]>('save')![0][1]).toMatchObject({
      name: 'Okta',
      domain: 'example.com',
      protocol: 'saml',
      clientSecret: ''
    })
  })

  it('keeps the form when the save failed and closes when it worked', async () => {
    const view = renderPage({ editing: true, saving: true })
    await opened()
    await view.rerender({ saving: false, saveError: 'The entity ID is in use.' })
    expect((await opened()).textContent).toContain('The entity ID is in use.')
    await view.rerender({ saving: true, saveError: '' })
    await view.rerender({ saving: false })
    await waitFor(() => expect(dialog()).toBeNull(), { timeout: 4000 })
  })

  it('never shows a saved client secret and accepts an empty one', async () => {
    const view = renderPage({
      editing: true,
      connection: {
        name: 'Auth0',
        protocol: 'oidc',
        secretSaved: true,
        details: {
          clientId: 'acme',
          authorizationUrl: 'https://idp.example.com/authorize',
          tokenUrl: 'https://idp.example.com/token',
          userInfoUrl: 'https://idp.example.com/userinfo',
          scopes: 'openid'
        }
      }
    })
    const panel = await opened()
    expect(within(panel).getByLabelText<HTMLInputElement>(/Client secret/).value).toBe('')
    await userEvent.click(within(panel).getByRole('button', { name: /Save details/ }))
    await waitFor(() => expect(view.emitted('save')).toHaveLength(1))
  })

  it('disconnects only when SSO is optional and the name was typed', async () => {
    const blocked = renderPage({ required: true })
    expect(blocked.getByRole('button', { name: 'Disconnect' }).getAttribute('aria-disabled')).toBe(
      'true'
    )
    blocked.unmount()
    const view = renderPage()
    await userEvent.click(view.getByRole('button', { name: 'Disconnect' }))
    const box = await opened()
    const confirm = within(box).getByRole('button', { name: 'Disconnect' })
    expect(confirm).toBeDisabled()
    await userEvent.type(within(box).getByRole('textbox'), sampleConnection.name)
    await userEvent.click(confirm)
    await waitFor(() => expect(view.emitted('disconnect')).toHaveLength(1))
  })

  it('keeps the provider until the server confirms the disconnect, and shows why it was refused', async () => {
    const view = renderPage()
    await expectDeleteWaits({
      view,
      event: 'disconnect',
      ask: async () => userEvent.click(view.getByRole('button', { name: 'Disconnect' })),
      confirm: 'Disconnect',
      phrase: sampleConnection.name,
      listed: () => view.container.textContent!.includes('idp.example.com'),
      removed: { connection: null }
    })
    expect(view.getByRole('button', { name: 'Set up single sign-on' })).toBeTruthy()
  })

  it('shows the DNS record until the domain is verified', async () => {
    const view = renderPage({ domain: sampleDomainPending })
    expect(view.container.textContent).toContain('sso-verify=7f3a91c2e84d4b0fa6d5')
    await fireEvent.click(view.getByRole('button', { name: 'Check again' }))
    expect(view.emitted('verify-domain')).toHaveLength(1)
    await view.rerender({ domain: { ...sampleDomainPending, status: 'success' } })
    expect(view.container.textContent).not.toContain('sso-verify=')
  })

  it('offers a request with no plan, nothing with no permission, and retry on a failure', async () => {
    const view = render(AccountSsoSettings, { props: { available: false } })
    await userEvent.click(view.getByRole('button', { name: 'Request single sign-on' }))
    expect(view.emitted('request-access')).toHaveLength(1)
    await view.rerender({ available: true, error: { status: 403, detail: 'Forbidden' } })
    expect(view.container.textContent).toContain("You can't manage single sign-on")
    expect(view.queryByRole('button', { name: 'Set up single sign-on' })).toBeNull()
    await view.rerender({ error: 'The API answered 503.' })
    await userEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('rewords the page through labels', () => {
    const view = renderPage({ labels: { requireTitle: 'Exigir SSO de todos' } })
    expect(view.getByRole('switch', { name: 'Exigir SSO de todos' })).toBeTruthy()
  })

  it('says everyone but owners when the number of people is left out', async () => {
    const view = renderPage({ peopleCount: undefined })
    await userEvent.click(requireSwitch(view))
    expect((await opened()).textContent).toContain('Everyone but account owners signs in with Okta')
  })

  it.each([
    ['Required', Required],
    ['TestError', TestError],
    ['OidcDetails', OidcDetails],
    ['Loading', Loading]
  ])('has no accessibility violation in %s', async (_name, variant) => {
    const view = render(variant)
    await expectNoA11yViolations(dialog() ?? view.container)
  })
})
