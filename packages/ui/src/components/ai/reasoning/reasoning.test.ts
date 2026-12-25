import userEvent from '@testing-library/user-event'
import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import PatternReasoningDefault from '../../../../examples/reasoning/default.vue'
import { announced } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeDisclosurePattern } from '../../../test/patterns'
import Reasoning from './reasoning.vue'

const slots = { default: () => 'Checking the cache settings first.' }

describe('Reasoning', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(render(Reasoning, { slots }).getByTestId('reasoning')).toBeTruthy()
    expect(
      render(Reasoning, { slots, attrs: { 'data-testid': 'mine' } }).getByTestId('mine')
    ).toBeTruthy()
  })

  it('reads Thinking while streaming and the duration when done', async () => {
    const { getByTestId, rerender } = render(Reasoning, { props: { streaming: true }, slots })
    expect(getByTestId('reasoning__label')).toMatchTextContent('Thinking')
    expect(getByTestId('reasoning')).toHaveAttribute('data-streaming')
    await rerender({ streaming: false, duration: 14 })
    expect(getByTestId('reasoning__label')).toMatchTextContent('Thought for 14 seconds')
    expect(announced()).toBe('Thought for 14 seconds')
  })

  it('measures the duration when the server gives none', async () => {
    const { getByTestId, rerender } = render(Reasoning, { props: { streaming: true }, slots })
    await rerender({ streaming: false })
    expect(getByTestId('reasoning__label')).toMatchTextContent('Thought for 1 second')
  })

  it('says a few seconds when nothing was measured', () => {
    const { getByTestId } = render(Reasoning, { slots })
    expect(getByTestId('reasoning__label')).toMatchTextContent('Thought for a few seconds')
  })

  it('is collapsed by default and toggles by keyboard', async () => {
    const { getByRole, getByTestId, emitted } = render(Reasoning, { props: { duration: 3 }, slots })
    const trigger = getByRole('button', { name: /Thought for 3 seconds/ })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-controls', getByTestId('reasoning__content').id)
    expect(getByTestId('reasoning__content')).not.toBeVisible()
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(getByTestId('reasoning__content')).toBeVisible()
    expect(emitted('update:open')?.[0]).toEqual([true])
  })

  it('starts from defaultOpen when unbound and follows the parent when bound', async () => {
    const free = render(Reasoning, { props: { defaultOpen: true }, slots })
    expect(free.getByTestId('reasoning__content')).toBeVisible()
    expect(free.emitted('update:open')).toBeUndefined()
    free.unmount()
    const bound = render(Reasoning, {
      props: { open: true, 'onUpdate:open': () => undefined },
      slots
    })
    await userEvent.click(bound.getByRole('button'))
    expect(bound.emitted('update:open')?.[0]).toEqual([false])
    expect(bound.getByTestId('reasoning__content')).toBeVisible()
    await bound.rerender({ open: false, 'onUpdate:open': () => undefined })
    expect(bound.getByTestId('reasoning__content')).not.toBeVisible()
  })

  it('offers Skip thinking only while streaming and skippable', async () => {
    const { queryByRole, getByRole, emitted, rerender } = render(Reasoning, {
      props: { streaming: true, skippable: true },
      slots
    })
    await userEvent.click(getByRole('button', { name: 'Skip thinking' }))
    expect(emitted('skip')).toHaveLength(1)
    expect(emitted<unknown[]>('skip')![0]![0]).toBeInstanceOf(MouseEvent)
    await rerender({ streaming: false, skippable: true })
    expect(queryByRole('button', { name: 'Skip thinking' })).toBeNull()
  })

  it('moves focus from Skip thinking to the trigger when the owner ends the reasoning', async () => {
    const { getByRole, getByTestId, rerender } = render(Reasoning, {
      props: { streaming: true, skippable: true },
      slots
    })
    getByRole('button', { name: 'Skip thinking' }).focus()
    await userEvent.keyboard('{Enter}')
    await rerender({ streaming: false, skippable: true })
    await waitFor(() => expect(document.activeElement).toBe(getByTestId('reasoning__trigger')))
  })

  it('gives the toggle a 44px touch target under a coarse pointer', () => {
    const trigger = render(Reasoning, { slots }).getByTestId('reasoning__trigger')
    const target = trigger.querySelector('[data-slot="touch-target"]')
    expect(target?.getAttribute('aria-hidden')).toBe('true')
    expect(target?.classList.contains('pointer-coarse:block')).toBe(true)
    expect(trigger.classList.contains('relative')).toBe(true)
  })

  it('pairs the shimmering label with a reduced-motion escape', () => {
    const { getByTestId } = render(Reasoning, { props: { streaming: true }, slots })
    const label = getByTestId('reasoning__label')
    expect(label.hasAttribute('data-streaming')).toBe(true)
    expect(label.className).toContain('motion-safe:animate-shimmer')
    expect(label.className).toContain('motion-reduce:animate-none')
  })

  it('has no axe violations open and closed', async () => {
    const closed = render(Reasoning, { props: { duration: 2 }, slots })
    await expectNoA11yViolations(closed.container)
    closed.unmount()
    const open = render(Reasoning, {
      props: { defaultOpen: true, streaming: true, skippable: true },
      slots
    })
    await expectNoA11yViolations(open.container)
  })
})

describeDisclosurePattern(PatternReasoningDefault)
