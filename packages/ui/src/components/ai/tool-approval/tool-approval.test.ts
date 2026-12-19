import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import Approved from '../../../../examples/tool-approval/approved.vue'
import Default from '../../../../examples/tool-approval/default.vue'
import Denied from '../../../../examples/tool-approval/denied.vue'
import Editable from '../../../../examples/tool-approval/editable.vue'
import Expired from '../../../../examples/tool-approval/expired.vue'
import Irreversible from '../../../../examples/tool-approval/irreversible.vue'
import { announced } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeDisclosurePattern } from '../../../test/patterns'
import ToolApproval from './tool-approval.vue'

const base = { title: 'Allow `npm test`?', description: 'Runs the test suite of `storefront`.' }

describe('ToolApproval', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(render(ToolApproval, { props: base }).getByTestId('tool-approval')).toBeTruthy()
    expect(
      render(ToolApproval, { props: base, attrs: { 'data-testid': 'mine' } }).getByTestId('mine')
    ).toBeTruthy()
  })

  it('is a group named by its title, with backticks as code and no HTML', () => {
    const { getByRole, getByTestId } = render(ToolApproval, {
      props: { title: 'Allow `rm <b>x</b>`?' }
    })
    expect(getByRole('group', { name: 'Allow rm <b>x</b>?' })).toBeTruthy()
    const title = getByTestId('tool-approval__title')
    expect(title.querySelector('code')).toMatchTextContent('rm <b>x</b>')
    expect(title.querySelector('b')).toBeNull()
  })

  it('emits approve and deny from the buttons, without stealing focus', async () => {
    const { getByRole, emitted } = render(ToolApproval, { props: base })
    expect(document.activeElement).toBe(document.body)
    await userEvent.click(getByRole('button', { name: 'Deny' }))
    await userEvent.click(getByRole('button', { name: 'Approve' }))
    expect(emitted('deny')).toHaveLength(1)
    expect(emitted('approve')).toHaveLength(1)
    expect(emitted<unknown[]>('deny')![0]![0]).toBeInstanceOf(MouseEvent)
    expect(emitted<unknown[]>('approve')![0]![0]).toBeInstanceOf(MouseEvent)
    expect(emitted<unknown[]>('approve')![0]![1]).toBe('')
  })

  it('emits deny with the event from the keyboard', async () => {
    const { getByRole, emitted } = render(ToolApproval, { props: base })
    getByRole('button', { name: 'Deny' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(emitted<unknown[]>('deny')![0]![0]).toBeInstanceOf(Event)
  })

  it('defaults to the primary variant', () => {
    const { getByTestId } = render(ToolApproval, { props: base })
    expect(getByTestId('tool-approval')).toHaveAttribute('data-variant', 'primary')
  })

  it('uses the approve label and the danger variant', () => {
    const { getByRole, getByTestId } = render(ToolApproval, {
      props: { ...base, variant: 'danger', approveLabel: 'Delete' }
    })
    expect(getByRole('button', { name: 'Delete' })).toBeTruthy()
    expect(getByTestId('tool-approval')).toHaveAttribute('data-variant', 'danger')
  })

  it('keeps Approve disabled until the phrase is typed', async () => {
    const { getByRole, getByLabelText, emitted } = render(ToolApproval, {
      props: { ...base, confirmationPhrase: 'storefront' }
    })
    const approve = getByRole('button', { name: 'Approve' })
    expect(approve).toBeDisabled()
    await userEvent.type(getByLabelText('Type storefront to confirm'), 'storefront')
    expect(approve).not.toBeDisabled()
    await userEvent.click(approve)
    expect(emitted('approve')).toHaveLength(1)
  })

  it('sets the phrase apart as code and says when the typed text does not match', async () => {
    const { getByLabelText, getByTestId, queryByTestId, getByRole } = render(ToolApproval, {
      props: { ...base, confirmationPhrase: 'storefront' }
    })
    expect(getByTestId('tool-approval__phrase-text').tagName).toBe('CODE')
    const field = getByLabelText('Type storefront to confirm')
    expect(field).toHaveAttribute('autocapitalize', 'off')
    await userEvent.type(field, 'store')
    expect(queryByTestId('tool-approval__phrase-error')).toBeNull()
    expect(field).not.toHaveAttribute('aria-invalid')
    await userEvent.type(field, 'frnt!')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(getByTestId('tool-approval__phrase-error')).toMatchTextContent('storefront')
    expect(field.getAttribute('aria-describedby')).toContain(
      getByTestId('tool-approval__phrase-error').id
    )
    expect(getByRole('button', { name: 'Approve' })).toBeDisabled()
  })

  it('keeps the edited arguments on their lines instead of soft-wrapping them', () => {
    const { getByLabelText } = render(ToolApproval, {
      props: { ...base, editable: true, modelValue: '{}' }
    })
    expect(getByLabelText('Arguments')).toHaveAttribute('wrap', 'off')
  })

  it('moves focus to its heading when the decision removes the focused button', async () => {
    const view = render(ToolApproval, { props: base })
    view.getByRole('button', { name: 'Approve' }).focus()
    await view.rerender({ ...base, status: 'approved' })
    await nextTick()
    expect(document.activeElement).toBe(view.getByTestId('tool-approval__title'))
  })

  it('leaves focus alone when it was elsewhere on the page', async () => {
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.focus()
    const view = render(ToolApproval, { props: base })
    await view.rerender({ ...base, status: 'denied' })
    await nextTick()
    expect(document.activeElement).toBe(outside)
    outside.remove()
  })

  it('shows no input field unless editable', () => {
    const { queryByLabelText } = render(ToolApproval, { props: { ...base, modelValue: '{}' } })
    expect(queryByLabelText('Arguments')).toBeNull()
  })

  it('lets the reader edit the input and approves with the edit', async () => {
    const { getByRole, getByLabelText, emitted } = render(ToolApproval, {
      props: { ...base, editable: true, modelValue: '{"limit":10}' }
    })
    const field = getByLabelText('Arguments')
    expect(field).toHaveValue('{"limit":10}')
    expect(field).toHaveAttribute('dir', 'ltr')
    await userEvent.clear(field)
    await userEvent.type(field, '[[1]')
    expect(emitted<string[]>('update:modelValue')!.at(-1)).toEqual(['[1]'])
    await userEvent.click(getByRole('button', { name: 'Approve' }))
    expect(emitted<unknown[]>('approve')![0]![1]).toBe('[1]')
  })

  it('keeps Approve disabled and describes the error while the input is invalid', async () => {
    const { getByRole, getByLabelText, getByTestId, emitted } = render(ToolApproval, {
      props: { ...base, editable: true, invalid: true, modelValue: '{' }
    })
    await nextTick()
    const field = getByLabelText('Arguments')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription(
      'These arguments are not valid. Correct them to approve.'
    )
    expect(getByTestId('tool-approval__arguments-error')).toMatchTextContent(
      'These arguments are not valid. Correct them to approve.'
    )
    const approve = getByRole('button', { name: 'Approve' })
    expect(approve).toBeDisabled()
    await userEvent.click(approve)
    expect(emitted('approve')).toBeUndefined()
  })

  it('needs both a valid input and the phrase', async () => {
    const { getByRole, getByLabelText, rerender } = render(ToolApproval, {
      props: { ...base, editable: true, invalid: true, confirmationPhrase: 'storefront' }
    })
    await userEvent.type(getByLabelText('Type storefront to confirm'), 'storefront')
    expect(getByRole('button', { name: 'Approve' })).toBeDisabled()
    await rerender({ ...base, editable: true, invalid: false, confirmationPhrase: 'storefront' })
    expect(getByRole('button', { name: 'Approve' })).not.toBeDisabled()
  })

  it('disables the field while loading and keeps it read-only as the record once resolved', async () => {
    const { getByLabelText, queryByTestId, rerender } = render(ToolApproval, {
      props: { ...base, editable: true, loading: true, invalid: true, modelValue: '{"limit":5}' }
    })
    expect(getByLabelText('Arguments')).toBeDisabled()
    await rerender({
      ...base,
      editable: true,
      invalid: true,
      modelValue: '{"limit":5}',
      status: 'approved'
    })
    const field = getByLabelText('Arguments')
    expect(field).not.toBeDisabled()
    expect(field).toHaveAttribute('readonly')
    expect(field).toHaveValue('{"limit":5}')
    expect(field).not.toHaveAttribute('aria-invalid')
    expect(queryByTestId('tool-approval__arguments-error')).toBeNull()
  })

  it('ignores invalid without editable', async () => {
    const { getByRole, emitted } = render(ToolApproval, { props: { ...base, invalid: true } })
    await userEvent.click(getByRole('button', { name: 'Approve' }))
    expect(emitted('approve')).toHaveLength(1)
  })

  it('emits nothing while loading', async () => {
    const { getByRole, emitted } = render(ToolApproval, { props: { ...base, loading: true } })
    await userEvent.click(getByRole('button', { name: 'Deny' }))
    expect(emitted('deny')).toBeUndefined()
  })

  it.each([
    ['approved', 'Approved'],
    ['denied', 'Denied'],
    ['expired', 'Request expired']
  ] as const)('replaces the buttons with the %s outcome in text', async (status, text) => {
    const { queryByRole, getByTestId, rerender } = render(ToolApproval, { props: base })
    await rerender({ ...base, status })
    expect(queryByRole('button')).toBeNull()
    expect(getByTestId('tool-approval__outcome')).toMatchTextContent(text)
    expect(announced()).toBe(text)
    expect(getByTestId('tool-approval')).toHaveAttribute('data-status', status)
  })

  it('shows the details open while pending, toggles them from the keyboard and folds them on a decision', async () => {
    const { getByTestId, rerender } = render(ToolApproval, {
      props: base,
      slots: { default: () => 'npm test' }
    })
    const trigger = getByTestId('tool-approval__details-trigger')
    const details = getByTestId('tool-approval__details')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', details.id)
    expect(details).toBeVisible()
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger.querySelector('[data-state]')).toHaveAttribute('data-state', 'closed')
    await userEvent.keyboard(' ')
    expect(trigger.querySelector('[data-state]')).toHaveAttribute('data-state', 'open')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await rerender({ ...base, status: 'approved' })
    expect(getByTestId('tool-approval__details-trigger')).toHaveAttribute('aria-expanded', 'false')
    const plain = render(ToolApproval, { props: base, attrs: { 'data-testid': 'plain' } })
    expect(plain.getByTestId('plain')).toBeTruthy()
    expect(plain.queryByTestId('plain__details-trigger')).toBeNull()
  })

  it('moves focus to its heading through focus()', async () => {
    const wrapper = render(ToolApproval, { props: base })
    const heading = wrapper.getByTestId('tool-approval__title')
    heading.focus()
    await nextTick()
    expect(document.activeElement).toBe(heading)
    expect(heading).toHaveAttribute('tabindex', '-1')
  })

  it('has no axe violations pending and resolved', async () => {
    const pending = render(ToolApproval, {
      props: { ...base, confirmationPhrase: 'x', editable: true, invalid: true, modelValue: '{' },
      slots: { default: () => 'npm test' }
    })
    await expectNoA11yViolations(pending.container)
    pending.unmount()
    const resolved = render(ToolApproval, { props: { ...base, status: 'approved' } })
    await expectNoA11yViolations(resolved.container)
  })

  it('wraps the title only between words, and the example keeps each flag with its value', async () => {
    const view = render(ToolApproval, {
      props: { title: 'Allow `azion deploy --env production`?' }
    })
    const title = view.getByTestId('tool-approval__title')
    expect(title.classList.contains('[overflow-wrap:break-word]')).toBe(true)
    expect(title.classList.contains('[overflow-wrap:anywhere]')).toBe(false)
    view.unmount()
    const example = render(Default)
    const runs = Array.from(example.container.querySelectorAll('code .whitespace-nowrap')).map(
      (run) => run.textContent
    )
    expect(runs).toEqual(['--env production', '--workload storefront'])
    expect(example.getByLabelText('Command to run').querySelector('code')?.textContent).toBe(
      'azion deploy --env production --workload storefront'
    )
  })

  it.each([
    ['Default', Default, 'primary', 'pending'],
    ['Irreversible', Irreversible, 'danger', 'pending'],
    ['Approved', Approved, 'primary', 'approved'],
    ['Denied', Denied, 'primary', 'denied'],
    ['Expired', Expired, 'primary', 'expired']
  ] as const)(
    'renders exactly the look and status its name says in the %s example',
    async (_, example, variant, status) => {
      const view = render(example)
      const cards = view.getAllByTestId('tool-approval')
      expect(cards).toHaveLength(1)
      expect(cards[0]).toHaveAttribute('data-variant', variant)
      expect(cards[0]).toHaveAttribute('data-status', status)
      if (status === 'pending') expect(view.getAllByRole('button').length).toBeGreaterThan(1)
      else expect(view.queryByRole('button')).toBeNull()
      await expectNoA11yViolations(view.container)
    }
  )

  it('keeps Delete disabled in the Irreversible example until the domain is typed', async () => {
    const view = render(Irreversible)
    const remove = view.getByRole('button', { name: 'Delete' })
    expect(remove).toBeDisabled()
    await userEvent.type(view.getByLabelText('Type www.example.com to confirm'), 'www.example.com')
    expect(remove).not.toBeDisabled()
  })

  it('blocks Purge while the JSON does not parse and keeps the ran arguments read-only in the Editable example', async () => {
    const view = render(Editable)
    const field = view.getByLabelText('Arguments')
    const purge = view.getByRole('button', { name: 'Purge' })
    expect(purge).not.toBeDisabled()
    await userEvent.type(field, '{{')
    expect(purge).toBeDisabled()
    await userEvent.keyboard('{Backspace}')
    expect(purge).not.toBeDisabled()
    await userEvent.click(purge)
    expect(view.getByTestId('tool-approval')).toHaveAttribute('data-status', 'approved')
    expect(view.getByLabelText('Arguments')).toHaveAttribute('readonly')
  })
})

describeDisclosurePattern(Default)
