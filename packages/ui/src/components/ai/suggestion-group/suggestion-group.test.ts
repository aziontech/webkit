import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import SuggestionGroup from './suggestion-group.vue'

const items = [
  { id: 'ttl', label: 'What TTL should my images use?' },
  { id: 'purge', label: 'How do I purge one URL?', icon: 'az az-bolt' }
]

describe('SuggestionGroup', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(
      render(SuggestionGroup, { props: { items } }).getByTestId('suggestion-group')
    ).toBeTruthy()
    expect(
      render(SuggestionGroup, { props: { items }, attrs: { 'data-testid': 'mine' } }).getByTestId(
        'mine'
      )
    ).toBeTruthy()
  })

  it('draws a glyph only for an item that names one', () => {
    const { getAllByRole } = render(SuggestionGroup, { props: { items } })
    const [plain, withIcon] = getAllByRole('button')
    expect(plain?.querySelector('i')).toBeNull()
    expect(withIcon?.querySelector('i.az-bolt')).not.toBeNull()
  })

  it('lets each generated label pick its own direction', () => {
    const { getAllByRole } = render(SuggestionGroup, { props: { items } })
    for (const button of getAllByRole('button')) {
      expect(button.querySelector('span')).toHaveAttribute('dir', 'auto')
    }
  })

  it('is a named group of buttons', () => {
    const { getByRole, getAllByRole } = render(SuggestionGroup, { props: { items } })
    expect(getByRole('group', { name: 'Suggested prompts' })).toBeTruthy()
    expect(getAllByRole('button')).toHaveLength(2)
  })

  it('emits select with the event and the item on click and on Enter', async () => {
    const { getAllByRole, emitted } = render(SuggestionGroup, { props: { items } })
    await userEvent.click(getAllByRole('button')[0] as HTMLElement)
    const [pointer, first] = emitted('select')![0] as [Event, unknown]
    expect(pointer).toBeInstanceOf(MouseEvent)
    expect(first).toEqual(items[0])
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const [keyboard, second] = emitted('select')![1] as [Event, unknown]
    expect(keyboard).toBeInstanceOf(Event)
    expect(second).toEqual(items[1])
  })

  it('emits nothing while disabled', async () => {
    const { getAllByRole, emitted } = render(SuggestionGroup, { props: { items, disabled: true } })
    const first = getAllByRole('button')[0] as HTMLButtonElement
    expect(first).toBeDisabled()
    await userEvent.click(first)
    expect(emitted('select')).toBeUndefined()
  })

  it('maps orientation to data-orientation', () => {
    const { getByTestId } = render(SuggestionGroup, { props: { items, orientation: 'vertical' } })
    expect(getByTestId('suggestion-group')).toHaveAttribute('data-orientation', 'vertical')
  })

  it('maps variant to data-variant, outline by default', () => {
    const { getByTestId, unmount } = render(SuggestionGroup, { props: { items } })
    expect(getByTestId('suggestion-group')).toHaveAttribute('data-variant', 'outline')
    unmount()
    const ghost = render(SuggestionGroup, { props: { items, variant: 'ghost' } })
    expect(ghost.getByTestId('suggestion-group')).toHaveAttribute('data-variant', 'ghost')
  })

  it('renders nothing without items', () => {
    expect(render(SuggestionGroup).queryByRole('group')).toBeNull()
  })

  it('has no axe violations', async () => {
    const { container } = render(SuggestionGroup, { props: { items } })
    await expectNoA11yViolations(container)
  })
})
