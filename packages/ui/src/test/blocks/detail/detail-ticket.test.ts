import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import DetailTicket, {
  type DetailTicketPropertyChange,
  type DetailTicketSendPayload
} from '../../../../blocks/detail/detail-ticket/detail-ticket.vue'
import { sampleTicketPage } from '../../../../blocks/detail/detail-ticket/sample'
import DetailTicketError from '../../../../blocks/detail/detail-ticket/variants/error.vue'
import DetailTicketInternalNote from '../../../../blocks/detail/detail-ticket/variants/internal-note.vue'
import DetailTicketLoading from '../../../../blocks/detail/detail-ticket/variants/loading.vue'
import DetailTicketSendError from '../../../../blocks/detail/detail-ticket/variants/send-error.vue'
import DetailTicketSending from '../../../../blocks/detail/detail-ticket/variants/sending.vue'
import DetailTicketSolved from '../../../../blocks/detail/detail-ticket/variants/solved.vue'
import { expectNoA11yViolations } from '../../axe'

const draft = (body: string) => ({ mode: 'reply' as const, cc: [], body, files: [] })

describe('detail/detail-ticket block', () => {
  it('renders the sample ticket with the subject as the only h1, without axe violations', async () => {
    const view = render(DetailTicket, { props: sampleTicketPage })
    const headings = view.container.querySelectorAll('h1')
    expect(headings).toHaveLength(1)
    expect(headings[0].textContent).toContain('Custom domain returns a certificate error')
    expect(view.container.textContent).toContain('#4812')
    expect(view.container.textContent).toContain('Sam Lee is viewing')
    expect(view.getByRole('list', { name: 'Ticket 4812 conversation' })).toBeTruthy()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('says the ticket was not found and shows no sample when it is given nothing', () => {
    const view = render(DetailTicket)
    expect(view.container.textContent).toContain('Ticket not found')
    expect(view.container.textContent).not.toContain('#4812')
    expect(view.container.textContent).not.toContain('Alex Morgan')
    expect(view.queryByRole('button', { name: 'Merge' })).toBeNull()
  })

  it('keeps the group and the assignee of a ticket whose lists were left out', () => {
    const { ticket } = sampleTicketPage
    const view = render(DetailTicket, { props: { ticket } })
    expect(view.getByRole('combobox', { name: 'Group' }).textContent).toContain(ticket.group)
    expect(view.getByRole('combobox', { name: 'Assignee' }).textContent).toContain(ticket.assignee)
  })

  it('keeps a space between the To label and the recipient name', () => {
    const view = render(DetailTicket, { props: sampleTicketPage })
    const recipient = Array.from(view.container.querySelectorAll('p')).find((node) =>
      node.textContent?.trim().startsWith('To:')
    )
    const name = recipient?.querySelector('bdi')?.textContent ?? ''
    expect(name).not.toBe('')
    expect(recipient?.textContent).toContain(`To: ${name}`)
  })

  it('shows the photo the requester and the agents have on their messages', () => {
    const view = render(DetailTicket, { props: sampleTicketPage })
    const avatars = [...view.container.querySelectorAll('article [data-slot="avatar"]')]
    expect(avatars).toHaveLength(3)
    for (const avatar of avatars) expect(avatar.querySelector('img')).not.toBeNull()
  })

  it('collapses the middle of a long thread and keeps the first two and last three', () => {
    const view = render(DetailTicket, { props: sampleTicketPage })
    const thread = view.getByRole('list', { name: 'Ticket 4812 conversation' })
    expect(thread.textContent).toContain('Show 5 earlier messages')
    expect(thread.textContent).toContain('Safari still shows the old certificate')
    expect(thread.textContent).not.toContain('the CNAME still points')
  })

  it('emits send with the draft, event first, and Send stays disabled on an empty draft', async () => {
    const view = render(DetailTicket, {
      props: { ...sampleTicketPage, draft: draft(''), 'onUpdate:draft': () => undefined }
    })
    const send = view.getByRole('button', { name: 'Send' }) as HTMLButtonElement
    expect(send.disabled).toBe(true)
    await view.rerender({ draft: draft('The new certificate is live.') })
    await fireEvent.click(view.getByRole('button', { name: 'Send' }))
    const sent = view.emitted<[MouseEvent, DetailTicketSendPayload]>('send')
    expect(sent).toHaveLength(1)
    expect(sent[0][0]).toBeInstanceOf(MouseEvent)
    expect(sent[0][1]).toMatchObject({
      mode: 'reply',
      body: 'The new certificate is live.',
      status: ''
    })
  })

  it('shows the Command Enter key on the Send button itself and names it there', () => {
    const view = render(DetailTicket, {
      props: {
        ...sampleTicketPage,
        draft: draft('The new certificate is live.'),
        'onUpdate:draft': () => undefined
      }
    })
    const send = view.getByRole('button', { name: 'Send' })
    expect(send.getAttribute('aria-keyshortcuts')).toBeTruthy()
    expect(send.querySelector('[data-testid="composer-footer__send-key"]')).not.toBeNull()
  })

  it('switches the composer to Internal note and says it is private in words', async () => {
    const view = render(DetailTicket, { props: sampleTicketPage })
    await fireEvent.click(view.getByRole('radio', { name: 'Internal note' }))
    await waitFor(() =>
      expect(view.container.textContent).toContain('Only your team can see internal notes.')
    )
    const field = view.getByRole('textbox', { name: 'Internal note' })
    const describedBy = field.getAttribute('aria-describedby') ?? ''
    expect(document.getElementById(describedBy.split(' ')[0])?.textContent).toContain(
      'Only your team can see internal notes.'
    )
    expect(view.queryByText('Cc')).toBeNull()
    const updates = view.emitted<[{ mode: string }]>('update:draft')
    expect(updates.at(-1)?.[0].mode).toBe('note')
  })

  it('emits property-change with the field and value when the status changes', async () => {
    const view = render(DetailTicket, { props: sampleTicketPage })
    await fireEvent.click(view.getByRole('combobox', { name: 'Status' }))
    const option = await waitFor(() => {
      const found = Array.from(document.body.querySelectorAll('[role=option]')).find(
        (node) => node.textContent?.trim() === 'Pending'
      )
      if (!found) throw new Error('Pending option not open')
      return found as HTMLElement
    })
    await fireEvent.click(option)
    const changes = view.emitted<[DetailTicketPropertyChange]>('property-change')
    expect(changes.at(-1)?.[0]).toEqual({ field: 'status', value: 'Pending' })
  })

  it('emits open-customer and merge with their subjects', async () => {
    const view = render(DetailTicket, { props: sampleTicketPage })
    const profile = view.getByRole('link', { name: 'View customer profile' })
    expect(profile.getAttribute('href')).toBe('/customers/cus_1042')
    await fireEvent.click(profile)
    await fireEvent.click(view.getByRole('button', { name: 'Merge' }))
    expect(view.emitted<[MouseEvent, { email: string }]>('open-customer')[0][1].email).toBe(
      'alex.morgan@example.com'
    )
    expect(view.emitted<[MouseEvent, { id: string }]>('merge')[0][1].id).toBe('4812')
  })

  it('shows the loading and error states without the sample', () => {
    const loading = render(DetailTicketLoading)
    expect(loading.container.querySelector('h1')?.textContent).toContain('Ticket')
    expect(loading.container.textContent).not.toContain('#4812')
    const failed = render(DetailTicketError)
    expect(failed.getByRole('button', { name: 'Try again' })).toBeTruthy()
    expect(failed.container.textContent).toContain('The ticket could not be loaded.')
  })

  it('marks the composer busy while sending', () => {
    const view = render(DetailTicketSending)
    expect(view.container.querySelector('[aria-busy="true"]')).toBeTruthy()
  })

  it('keeps the draft after a failed send and offers Try again', () => {
    const view = render(DetailTicketSendError)
    expect(view.container.textContent).toContain('Your draft is kept')
    const field = view.getByRole('textbox', {
      name: 'Reply to the customer'
    }) as HTMLTextAreaElement
    expect(field.value).toContain('hard refresh')
  })

  it('offers Reopen in place of the composer on a solved ticket', async () => {
    const view = render(DetailTicketSolved)
    expect(view.queryByRole('textbox', { name: 'Reply to the customer' })).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Reopen' }))
    expect(view.container.textContent).toContain('This ticket is solved.')
    expect(view.container.textContent).toContain('Status changed to Solved')
    expect(view.container.textContent).not.toContain('Next reply due')
  })

  it('renders the internal note variant with Add note', () => {
    const view = render(DetailTicketInternalNote)
    expect(view.getByRole('button', { name: /Add note/ })).toBeTruthy()
  })

  it('rewords its panels and actions through labels', () => {
    const view = render(DetailTicket, {
      props: {
        ...sampleTicketPage,
        labels: { propertiesTitle: 'Propriedades', merge: 'Mesclar', statusOpen: 'Aberto' }
      }
    })
    expect(view.container.textContent).toContain('Propriedades')
    expect(view.getByRole('button', { name: 'Mesclar' })).toBeTruthy()
    expect(view.container.textContent).toContain('Requester')
  })
})
