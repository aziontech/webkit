import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import Tokens from '../../../../blocks/account/account-personal-tokens/account-personal-tokens.vue'
import { sampleNow, sampleTokens } from '../../../../blocks/account/account-personal-tokens/sample'
import Scoped from '../../../../blocks/account/account-personal-tokens/variants/scoped-credentials.vue'
import { expectNoA11yViolations } from '../../axe'
import { expectDeleteWaits } from '../../delete-waits'
import { useToastRegion } from '../../toast-region'

const renderPage = (options: { props?: Record<string, unknown> } = {}) =>
  render(Tokens, { ...options, props: { tokens: sampleTokens, now: sampleNow, ...options.props } })

useToastRegion()

afterEach(() => cleanup())

const dialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') as HTMLElement | null

const labelOf = (button: HTMLElement) => {
  const copy = button.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim()
}
const buttonByText = (text: string, root: Document | HTMLElement = document) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => labelOf(button) === text
  ) as HTMLButtonElement
const rowNamed = (name: string) =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-focus-row]')).find((row) =>
    row.textContent?.includes(name)
  )!

describe('account/tokens', () => {
  it('rewords the page and the statuses through labels', () => {
    const view = renderPage({
      props: {
        labels: {
          title: 'Tokens Pessoais',
          createToken: 'Criar token pessoal',
          statusActive: 'Ativo'
        }
      }
    })
    expect(view.getByText('Tokens Pessoais')).toBeTruthy()
    expect(view.getByRole('button', { name: 'Criar token pessoal' })).toBeTruthy()
    expect(view.getAllByText('Ativo').length).toBeGreaterThan(0)
    expect(view.getAllByText('Revoked').length).toBeGreaterThan(0)
  })

  it('counts the relative times from the sample clock, so a server render matches the browser', () => {
    const view = renderPage()
    const lastUsed = [
      ...view.container.querySelectorAll<HTMLElement>('[data-testid="table-cell-time"]')
    ].map((cell) => cell.textContent?.trim() ?? '')
    expect(lastUsed.some((text) => text.includes('2 hours ago'))).toBe(true)
  })

  it('lists the description in its own column under the view-table controls row', async () => {
    const view = renderPage()
    expect(view.getByRole('columnheader', { name: /Description/ })).toBeTruthy()
    expect(view.getByText('Development laptop')).toBeTruthy()
    expect(view.getByRole('button', { name: 'Refresh' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Download CSV' })).not.toBeDisabled()
  })

  it('mutes the Expires date of a revoked token and keeps the active ones in default text', () => {
    const view = renderPage()
    const rowOf = (name: string) =>
      view.getAllByRole('row').find((row) => row.textContent?.includes(name)) as HTMLElement
    expect(rowOf('Nightly export').querySelector('[data-ended]')).not.toBeNull()
    expect(rowOf('Development laptop').querySelector('[data-ended]')).toBeNull()
  })

  it('creates a token, shows it once, and clears it on close', async () => {
    const view = renderPage()
    await fireEvent.click(buttonByText('Create personal token'))
    const drawer = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    expect(within(drawer).getByRole('heading', { name: 'Create personal token' })).toBeTruthy()
    expect(buttonByText('Create personal token', drawer).getAttribute('aria-keyshortcuts')).toBe(
      'Meta+Enter Control+Enter'
    )
    await fireEvent.click(buttonByText('Create personal token', drawer))
    await waitFor(() => expect(drawer.textContent).toContain('This field is required.'))
    await userEvent.type(within(drawer).getByLabelText(/^Name/), 'Local CLI')
    await fireEvent.click(buttonByText('Create personal token', drawer))
    await waitFor(() =>
      expect(drawer.textContent).toContain('A token with this name already exists.')
    )
    const name = within(drawer).getByLabelText(/^Name/) as HTMLInputElement
    await userEvent.clear(name)
    await userEvent.type(name, 'Release bot')
    await fireEvent.click(buttonByText('Create personal token', drawer))
    await waitFor(() => expect(view.emitted<unknown[]>('create')).toHaveLength(1))
    const created = view.emitted<unknown[]>('create')![0][1] as {
      expiresAt: Date
      expiresInDays: number
    }
    expect(created).toMatchObject({ name: 'Release bot', description: '', expiresInDays: 30 })
    expect(created.expiresAt).toBeInstanceOf(Date)
    await view.rerender({ creating: true })
    await waitFor(() => expect(name).toBeDisabled())
    await view.rerender({
      creating: false,
      secret: {
        name: 'Release bot',
        secret: 'pat_0123456789abcdef0123456789abcdef0123456789abcdef'
      }
    })
    const reveal = await waitFor(() => {
      const node = Array.from(
        document.querySelectorAll('[role="dialog"], [role="alertdialog"]')
      ).find((item) => item.textContent?.includes('Copy your new token')) as HTMLElement
      expect(node).toBeTruthy()
      return node
    })
    expect(reveal.textContent).toContain('“Release bot” is ready.')
    const secret = reveal.querySelector('#token-secret') as HTMLInputElement
    expect(secret.value).toMatch(/^pat_[0-9a-f]{48}$/)
    expect(secret).toHaveAttribute('type', 'password')
    expect(secret).toHaveAttribute('readonly')
    expect(reveal.querySelectorAll('[role="status"], [aria-live]')).toHaveLength(0)
    await expectNoA11yViolations(reveal)
    expect(within(reveal).queryByRole('button', { name: /Close/ })).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(secret))
    await userEvent.keyboard('{Escape}')
    expect(reveal.isConnected).toBe(true)
    expect(view.emitted<unknown[]>('update:secret')).toBeUndefined()
    await fireEvent.click(buttonByText('I copied the token', reveal))
    expect(view.emitted<unknown[]>('update:secret')).toEqual([[null]])
  })

  it('shows a failed create only until the drawer opens again', async () => {
    const view = renderPage()
    const openDrawer = async () => {
      await fireEvent.click(buttonByText('Create personal token'))
      return waitFor(() => {
        expect(dialog()).not.toBeNull()
        return dialog() as HTMLElement
      })
    }
    const drawer = await openDrawer()
    await userEvent.type(within(drawer).getByLabelText(/^Name/), 'Release bot')
    await fireEvent.click(buttonByText('Create personal token', drawer))
    await view.rerender({ creating: true })
    await view.rerender({ creating: false, createError: 'The API answered 500.' })
    await waitFor(() => expect(drawer.textContent).toContain('The API answered 500.'))
    await fireEvent.click(buttonByText('Cancel', drawer))
    const leave = await view.findByRole('alertdialog')
    await fireEvent.click(within(leave).getByRole('button', { name: /^Discard/ }))
    await waitFor(() => expect(dialog()).toBeNull())
    const again = await openDrawer()
    expect(within(again).getByLabelText(/^Name/)).toHaveValue('')
    expect(again.textContent).not.toContain('The API answered 500.')
  })

  it('asks for a date and time in a DatePicker when the expiry is custom', async () => {
    const view = renderPage()
    await fireEvent.click(buttonByText('Create personal token'))
    const drawer = await waitFor(() => {
      expect(dialog()).not.toBeNull()
      return dialog() as HTMLElement
    })
    await userEvent.type(within(drawer).getByLabelText(/^Name/), 'Release bot')
    await fireEvent.click(document.getElementById('token-expiry')!)
    const option = await waitFor(() =>
      [...document.querySelectorAll<HTMLElement>('[role="option"]')].find((item) =>
        item.textContent?.includes('Custom date and time')
      )
    )
    await fireEvent.click(option!)
    const picker = await waitFor(() => {
      const trigger = drawer.querySelector<HTMLElement>('[data-testid="date-picker__trigger"]')
      expect(trigger).not.toBeNull()
      return trigger as HTMLElement
    })
    expect(within(drawer).getByLabelText(/^Expires at/)).toBe(picker)
    await fireEvent.click(buttonByText('Create personal token', drawer))
    await waitFor(() =>
      expect(drawer.textContent).toContain('Pick the date and time the token expires.')
    )
    expect(view.emitted('create')).toBeUndefined()
    expect(document.activeElement).toBe(picker)
  })

  it('renders the tokens it is given instead of the sample, and the empty card for none', async () => {
    const view = render(Tokens, {
      props: {
        now: new Date(Date.UTC(2026, 10, 10, 12)),
        tokens: [
          {
            id: 'tok-1',
            name: 'Acme deploy',
            description: 'Release job',
            createdAt: new Date(Date.UTC(2026, 9, 1)),
            createdBy: 'jane.doe@example.com',
            expiresAt: new Date(Date.UTC(2026, 10, 12, 12)),
            lastUsedAt: null,
            revoked: false
          }
        ]
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Acme deploy'))
    expect(view.container.textContent).not.toContain('Local CLI')
    expect(view.container.textContent).toContain('Expires in 2 days')
    view.unmount()
    const empty = render(Tokens)
    expect(empty.container.textContent).toContain('No personal tokens yet')
    expect(empty.container.textContent).not.toContain('Local CLI')
  })

  it('shows the error message with Try again and emits retry and refresh', async () => {
    const failed = render(Tokens, { props: { error: 'The API answered 503.' } })
    expect(failed.container.textContent).toContain('The API answered 503.')
    expect(failed.container.textContent).not.toContain('Local CLI')
    await fireEvent.click(failed.getByRole('button', { name: 'Try again' }))
    expect(failed.emitted<unknown[]>('retry')).toHaveLength(1)
    failed.unmount()
    const view = renderPage()
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted<unknown[]>('refresh')).toHaveLength(1)
  })

  it('revokes a token only after confirmation', async () => {
    const view = renderPage()
    await fireEvent.click(view.getByRole('button', { name: /Actions for Local CLI/ }))
    const option = await waitFor(() => view.getByRole('menuitem', { name: 'Revoke' }))
    await fireEvent.click(option)
    const confirm = await waitFor(() => {
      expect(dialog()?.textContent).toContain('Revoke token')
      return dialog() as HTMLElement
    })
    expect(confirm.textContent).toContain('stop working right away')
    await fireEvent.click(buttonByText('Revoke token', confirm))
    expect(view.emitted<unknown[]>('revoke')![0][1]).toMatchObject({
      id: 'tok-7c1e',
      name: 'Local CLI'
    })
  })

  it('reads Revoked only when the server confirms, and shows why it was refused', async () => {
    const view = renderPage()
    const live = () => rowNamed('Local CLI').textContent!.includes('Active')
    await waitFor(() => expect(live()).toBe(true))
    await expectDeleteWaits({
      view,
      event: 'revoke',
      request: { busy: 'revoking', error: 'revokeError' },
      ask: async () => {
        rowNamed('Local CLI').dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true })
        )
      },
      confirm: 'Revoke token',
      listed: live,
      removed: {
        tokens: sampleTokens.map((token) =>
          token.name === 'Local CLI' ? { ...token, revoked: true } : token
        )
      }
    })
    expect(rowNamed('Local CLI').textContent).toContain('Revoked')
  })

  it('says a live credential stops working when Delete is what cuts access', async () => {
    render(Scoped)
    await fireEvent.click(buttonByText('Create personal token'))
    await waitFor(() =>
      expect(dialog()!.textContent).toContain('until it expires or you delete it.')
    )
    await fireEvent.click(buttonByText('Cancel', dialog()!))
    await waitFor(() => expect(dialog()).toBeNull())
    const removeFrom = async (name: string) => {
      const row = Array.from(document.querySelectorAll<HTMLElement>('[data-focus-row]')).find(
        (item) => item.textContent?.includes(name)
      )!
      row.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true })
      )
      await waitFor(() => expect(dialog()?.textContent).toContain('Delete token'))
      return dialog()!
    }
    const live = await removeFrom('Local CLI')
    expect(live.textContent).toContain('use “Local CLI” stop working right away')
    expect(live.textContent).not.toContain('no longer works')
    await fireEvent.click(buttonByText('Cancel', live))
    await waitFor(() => expect(dialog()).toBeNull())
    const revoked = Array.from(document.querySelectorAll<HTMLElement>('[data-focus-row]')).find(
      (item) => item.textContent?.includes('Revoked')
    )!
    revoked.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true })
    )
    await waitFor(() => expect(dialog()?.textContent).toContain('no longer works'))
  })

  describe('keyboard', () => {
    const bodyRows = () =>
      Array.from(document.body.querySelectorAll<HTMLElement>('[data-focus-row]'))
    const rowOf = (name: string) => bodyRows().find((row) => row.textContent?.includes(name))!
    const key = (target: Element, init: ConstructorParameters<typeof KeyboardEvent>[1]) =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
      )

    it('asks to revoke an active token on Delete', async () => {
      renderPage()
      await waitFor(() => expect(bodyRows().length).toBe(4))
      const row = rowOf('Local CLI')
      row.focus()
      key(row, { key: 'Delete' })
      await waitFor(() => expect(dialog()?.textContent).toContain('Revoke token'))
    })

    it('deletes a revoked token after the confirm and focuses the next row', async () => {
      const view = renderPage()
      await waitFor(() => expect(bodyRows().length).toBe(4))
      const list = bodyRows()
      const row = rowOf('Nightly export')
      const index = list.indexOf(row)
      const expected = (list[index + 1] ?? list[index - 1])!.textContent!.slice(0, 20)
      row.focus()
      key(row, { key: 'Delete' })
      await waitFor(() => expect(dialog()?.textContent).toContain('Delete token'))
      await fireEvent.click(buttonByText('Delete token', dialog()!))
      expect(bodyRows()).toHaveLength(4)
      await view.rerender({
        tokens: sampleTokens.filter((token) => token.name !== 'Nightly export')
      })
      await waitFor(() => expect(dialog()).toBeNull())
      await waitFor(() => {
        expect(document.activeElement?.hasAttribute('data-focus-row')).toBe(true)
        expect(document.activeElement?.textContent).toContain(expected)
      })
      expect(bodyRows()).toHaveLength(3)
      expect(view.emitted<unknown[]>('delete')).toHaveLength(1)
    })

    it('keeps the row until the server confirms the delete, and shows why it was refused', async () => {
      const view = renderPage()
      await waitFor(() => expect(bodyRows().length).toBe(4))
      await expectDeleteWaits({
        view,
        ask: async () => {
          rowOf('Nightly export').focus()
          key(rowOf('Nightly export'), { key: 'Delete' })
        },
        confirm: 'Delete token',
        listed: () => view.container.textContent!.includes('Nightly export'),
        removed: { tokens: sampleTokens.filter((token) => token.name !== 'Nightly export') }
      })
    })
  })

  it('counts from the real time, read on mount, when tokens come without a clock', async () => {
    const view = render(Tokens, {
      props: {
        tokens: [
          {
            id: 'tok-2',
            name: 'Nightly build',
            description: '',
            createdAt: new Date(Date.now() - 86_400_000),
            createdBy: 'jane.doe@example.com',
            expiresAt: new Date(Date.now() + 2 * 86_400_000 - 3_600_000),
            lastUsedAt: null,
            revoked: false
          }
        ]
      }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Expires in 2 days'))
  })
})
