import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import DeleteWithConfirmation from '../../../../blocks/edit/edit-delete-dialog/edit-delete-dialog.vue'
import DeleteFailed from '../../../../blocks/edit/edit-delete-dialog/variants/error.vue'
import DeleteRefused from '../../../../blocks/edit/edit-delete-dialog/variants/error-retry.vue'
import SettingsRow from '../../../../blocks/edit/edit-delete-dialog/variants/settings-row.vue'
import { useToastRegion } from '../../toast-region'

useToastRegion()

afterEach(() => cleanup())
describe('edit/edit-delete-dialog', () => {
  const confirmPanel = () =>
    waitFor(() => {
      const found = Array.from(document.querySelectorAll('[role="alertdialog"]')).find((el) =>
        el.textContent?.includes('to confirm.')
      )
      expect(found).toBeTruthy()
      return found as HTMLElement
    })

  const deleteButton = (panel: HTMLElement) =>
    Array.from(panel.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Delete resource'
    ) as HTMLButtonElement

  it('emits delete with the name, locks while loading, then closes', async () => {
    const view = render(DeleteWithConfirmation, { props: { name: 'resource-01' } })
    await userEvent.click(view.getByRole('button', { name: 'Delete resource' }))
    const panel = await confirmPanel()
    const input = panel.querySelector('input') as HTMLInputElement
    await fireEvent.update(input, 'resource-01')
    await fireEvent.click(deleteButton(panel))
    const emitted = view.emitted('delete') as [Event, string][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0][0]).toBeInstanceOf(Event)
    expect(emitted[0][1]).toBe('resource-01')
    await view.rerender({ loading: true })
    await waitFor(() => expect(input.readOnly).toBe(true))
    await view.rerender({ loading: false })
    await waitFor(() => expect(panel.isConnected).toBe(false), { timeout: 3000 })
  })

  it('asks for the name it is given instead of the sample', async () => {
    const view = render(DeleteWithConfirmation, { props: { name: 'acme-store', open: true } })
    const panel = await confirmPanel()
    expect(panel.textContent).toContain('acme-store')
    expect(panel.textContent).not.toContain('resource-01')
    const input = panel.querySelector('input') as HTMLInputElement
    await fireEvent.update(input, 'resource-01')
    expect(deleteButton(panel).disabled).toBe(true)
    await fireEvent.update(input, 'acme-store')
    await fireEvent.click(deleteButton(panel))
    expect((view.emitted('delete') as [Event, string][])[0][1]).toBe('acme-store')
  })

  it('keeps Delete disabled with no name, and shows no sample', async () => {
    const view = render(DeleteWithConfirmation, { props: { open: true } })
    const panel = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
      expect(found).toBeTruthy()
      return found as HTMLElement
    })
    expect(deleteButton(panel).disabled).toBe(true)
    expect(panel.querySelector('input')).toBeNull()
    expect(panel.textContent).not.toContain('resource-01')
    expect(view.emitted('delete')).toBeUndefined()
  })

  it('ErrorRetry: keeps the typed confirmation so the delete can run again', async () => {
    render(DeleteRefused)
    const panel = await confirmPanel()
    expect(panel.textContent).toContain('resource-01 was not deleted.')
    await fireEvent.update(panel.querySelector('input') as HTMLInputElement, 'resource-01')
    expect(deleteButton(panel).disabled).toBe(false)
  })

  it('Error: shows the reason in a danger alert', async () => {
    render(DeleteFailed)
    const panel = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
      expect(found).toBeTruthy()
      return found as HTMLElement
    })
    expect(panel.textContent).toContain('resource-01 is still used by 2 workloads')
  })

  it('links to the workloads and keeps Delete disabled while the resource is in use', async () => {
    render(DeleteFailed)
    const panel = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
      expect(found).toBeTruthy()
      return found as HTMLElement
    })
    const link = Array.from(panel.querySelectorAll('a')).find(
      (a) => a.textContent?.trim() === 'View workloads'
    )
    expect(link?.getAttribute('href')).toBe('/workloads')
    expect(panel.querySelector('input')).toBeNull()
    expect(deleteButton(panel).disabled).toBe(true)
  })

  it('keeps the dialog and the typed name when the delete is refused', async () => {
    const view = render(DeleteWithConfirmation, { props: { name: 'resource-01', open: true } })
    const panel = await confirmPanel()
    const input = panel.querySelector('input') as HTMLInputElement
    await fireEvent.update(input, 'resource-01')
    await fireEvent.click(deleteButton(panel))
    await view.rerender({ open: true, loading: true })
    await view.rerender({ open: true, loading: false, error: 'resource-01 is still in use.' })
    await waitFor(() => expect(panel.textContent).toContain('resource-01 is still in use.'))
    expect(input.value).toBe('resource-01')
    expect(deleteButton(panel).disabled).toBe(false)
  })

  it('names the noun in the title, the trigger and Delete, and in the generic consequence', async () => {
    const view = render(DeleteWithConfirmation, {
      props: { name: 'resource-01', noun: 'WAF rule' }
    })
    await userEvent.click(view.getByRole('button', { name: 'Delete WAF rule' }))
    const panel = await confirmPanel()
    expect(panel.querySelector('[data-testid="confirm-dialog__title"]')?.textContent).toContain(
      'Delete WAF rule'
    )
    expect(
      Array.from(panel.querySelectorAll('button')).some(
        (b) => b.textContent?.trim() === 'Delete WAF rule'
      )
    ).toBe(true)
    expect(panel.textContent).toContain('The selected WAF rule will be deleted')
    expect(panel.textContent).not.toContain('Help Center')
  })

  it('reads its own consequence sentence when one is passed', async () => {
    render(DeleteWithConfirmation, {
      props: {
        name: 'resource-01',
        open: true,
        consequence: 'The bucket and all its files will be deleted.'
      }
    })
    const panel = await confirmPanel()
    expect(panel.textContent).toContain('The bucket and all its files will be deleted.')
    expect(panel.textContent).not.toContain('associated settings')
  })

  it('rewords its title, warning and buttons through labels, the noun inside the sentence', async () => {
    const labels = {
      noun: 'recurso',
      action: (noun: string) => `Excluir ${noun}`,
      warning: 'Esta ação é permanente.'
    }
    render(DeleteWithConfirmation, { props: { name: 'resource-01', open: true, labels } })
    const panel = await confirmPanel()
    expect(panel.textContent).toContain('Excluir recurso')
    expect(panel.textContent).toContain('Esta ação é permanente.')
  })

  it('places the Help Center link where the translated sentence puts it, at docs-href', async () => {
    const labels = {
      docs: 'Veja a {link} antes de excluir.',
      helpCenter: 'Central de Ajuda'
    }
    render(DeleteWithConfirmation, {
      props: {
        name: 'resource-01',
        open: true,
        labels,
        docsHref: 'https://example.com/help/delete'
      }
    })
    const panel = await confirmPanel()
    const link = Array.from(panel.querySelectorAll('a')).find(
      (a) => a.textContent?.trim() === 'Central de Ajuda'
    ) as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('https://example.com/help/delete')
    expect(link.parentElement?.textContent?.replace(/\s+/g, ' ').trim()).toContain(
      'Veja a Central de Ajuda antes de excluir.'
    )
  })

  it('leaves the success toast to the page when notify is false', async () => {
    const view = render(DeleteWithConfirmation, {
      props: { open: true, notify: false, name: 'quiet-01' }
    })
    const panel = await confirmPanel()
    await fireEvent.update(panel.querySelector('input') as HTMLInputElement, 'quiet-01')
    await fireEvent.click(deleteButton(panel))
    await view.rerender({ open: true, loading: true, notify: false, name: 'quiet-01' })
    await view.rerender({ open: true, loading: false, notify: false, name: 'quiet-01' })
    await waitFor(() => expect(view.emitted('update:open')).toBeTruthy())
    expect(document.body.textContent).not.toContain('quiet-01 deleted.')
  })

  it('SettingsRow renders the block with its own trigger and closes after the delete', async () => {
    const view = render(SettingsRow)
    const trigger = view.getByRole('button', { name: 'Delete resource' })
    expect(trigger.querySelector('.az-trash')).toBeTruthy()
    await userEvent.click(trigger)
    const panel = await confirmPanel()
    expect(panel.textContent).toContain('Help Center')
    await fireEvent.update(panel.querySelector('input') as HTMLInputElement, 'resource-01')
    await fireEvent.click(deleteButton(panel))
    await waitFor(() => expect(panel.isConnected).toBe(false), { timeout: 3000 })
    await waitFor(() => expect(document.body.textContent).toContain('resource-01 deleted.'))
  })
})
