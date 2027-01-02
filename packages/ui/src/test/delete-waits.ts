import { fireEvent, waitFor, within } from '@testing-library/vue'
import { expect } from 'vitest'

interface RenderedBlock {
  emitted: () => Record<string, unknown[]>
  rerender: (props: Record<string, unknown>) => Promise<void>
}

interface DeleteWaits {
  view: RenderedBlock
  /** The event the confirmed dialog emits. */
  event?: string
  /** The props that carry the request; an action with another name has its own pair. */
  request?: { busy: string; error: string }
  /** Opens the confirmation. */
  ask: () => Promise<unknown>
  /** The label of the button that confirms. */
  confirm: string
  /** The words typed before the button enables. */
  phrase?: string
  /** Whether the record is still on the page. */
  listed: () => boolean
  /** The props of the page once the server removed the record. */
  removed: Record<string, unknown>
}

const REFUSED = 'The server refused this one.'

const dialog = () => document.querySelector<HTMLElement>('[role="alertdialog"]')

const confirmButton = (name: string): HTMLButtonElement =>
  within(dialog()!).getByRole('button', { name })

export const expectDeleteWaits = async ({
  view,
  event = 'delete',
  request = { busy: 'deleting', error: 'deleteError' },
  ask,
  confirm,
  phrase,
  listed,
  removed
}: DeleteWaits): Promise<void> => {
  const count = () => view.emitted()[event]?.length ?? 0
  const open = async () => {
    await ask()
    await waitFor(() => expect(dialog()).not.toBeNull())
    if (phrase) await fireEvent.update(within(dialog()!).getByRole('textbox'), phrase)
    await waitFor(() => expect(confirmButton(confirm).disabled).toBe(false))
  }

  await open()
  await fireEvent.click(confirmButton(confirm))
  expect(count()).toBe(1)
  await view.rerender({ [request.busy]: true })
  expect(dialog()?.querySelector('[data-loading]')).not.toBeNull()
  expect(listed()).toBe(true)

  await view.rerender({ [request.busy]: false, [request.error]: REFUSED })
  await waitFor(() => expect(dialog()?.textContent).toContain(REFUSED))
  expect(listed()).toBe(true)

  await fireEvent.click(within(dialog()!).getByRole('button', { name: 'Cancel' }))
  await waitFor(() => expect(dialog()).toBeNull())
  expect(listed()).toBe(true)
  await open()
  expect(dialog()?.textContent).not.toContain(REFUSED)

  await fireEvent.click(confirmButton(confirm))
  expect(count()).toBe(2)
  await view.rerender({ [request.busy]: true, [request.error]: '' })
  expect(dialog()).not.toBeNull()
  await view.rerender({ [request.busy]: false, ...removed })
  await waitFor(() => expect(dialog()).toBeNull())
  await waitFor(() => expect(listed()).toBe(false))
}
