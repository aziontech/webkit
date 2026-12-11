import userEvent from '@testing-library/user-event'
import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'

import Default from '../../../../examples/selection-bar/default.vue'
import WithSelectAll from '../../../../examples/selection-bar/with-select-all.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import SelectionBar from './selection-bar.vue'

const announcer = () => document.querySelector('[data-azion-announcer]')?.textContent ?? ''

describe('SelectionBar', () => {
  it('renders the count, Clear selection and the default testid', () => {
    const view = render(SelectionBar, { props: { count: 3 } })
    const root = view.getByTestId('selection-bar')
    expect(root.getAttribute('data-slot')).toBe('selection-bar')
    expect(view.getByTestId('selection-bar__count').textContent).toBe('3 selected')
    expect(view.getByRole('button', { name: 'Clear selection' })).toBeTruthy()
  })

  it('lets a consumer data-testid win over the fallback and carry to the parts', () => {
    const view = render(SelectionBar, {
      props: { count: 1 },
      attrs: { 'data-testid': 'files-bar' }
    })
    expect(view.getByTestId('files-bar')).toBeTruthy()
    expect(view.getByTestId('files-bar__panel')).toBeTruthy()
    expect(view.queryByTestId('selection-bar')).toBeNull()
  })

  it('merges a consumer class onto the root', () => {
    const view = render(SelectionBar, { props: { count: 1 }, attrs: { class: 'mt-0' } })
    expect(view.getByTestId('selection-bar').classList.contains('mt-0')).toBe(true)
  })

  it('names the panel as a group, from the catalog or ariaLabel', () => {
    const view = render(SelectionBar, { props: { count: 2 } })
    expect(view.getByRole('group', { name: 'Selection actions' })).toBeTruthy()
    const named = render(SelectionBar, { props: { count: 2, ariaLabel: 'File actions' } })
    expect(named.getByRole('group', { name: 'File actions' })).toBeTruthy()
  })

  it('emits clear with the click event', async () => {
    const view = render(SelectionBar, { props: { count: 2 } })
    await fireEvent.click(view.getByTestId('selection-bar__clear'))
    const emitted = view.emitted('clear') as [MouseEvent][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0]![0]).toBeInstanceOf(MouseEvent)
  })

  it('renders the start and actions slots in order', () => {
    const view = render(SelectionBar, {
      props: { count: 4 },
      slots: {
        start: '<button type="button">Select all 40 items</button>',
        actions: '<button type="button">Move</button>'
      }
    })
    const names = view.getAllByRole('button').map((button) => button.textContent?.trim())
    expect(names).toEqual(['Select all 40 items', 'Clear selection', 'Move'])
    expect(view.getByTestId('selection-bar__actions').textContent).toContain('Move')
  })

  it('moves with Tab from the start slot to Clear selection and the actions', async () => {
    const view = render(SelectionBar, {
      props: { count: 4 },
      slots: {
        start: '<button type="button">Select all 40 items</button>',
        actions: '<button type="button">Move</button>'
      }
    })
    const [selectAll, clear, move] = view.getAllByRole('button')
    selectAll!.focus()
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(clear)
    await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(move)
  })

  it('omits the actions region without actions', () => {
    const view = render(SelectionBar, { props: { count: 1 } })
    expect(view.queryByTestId('selection-bar__actions')).toBeNull()
  })

  it('speaks the count when it mounts and when it changes', async () => {
    const count = ref(2)
    render(
      defineComponent({
        components: { SelectionBar },
        setup: () => ({ count }),
        template: '<SelectionBar :count="count" />'
      })
    )
    await nextTick()
    expect(announcer()).toBe('2 selected')
    count.value = 5
    await nextTick()
    expect(announcer()).toBe('5 selected')
  })

  it('unmounts in the example when Clear selection empties the selection', async () => {
    const view = render(Default)
    expect(view.getByTestId('selection-bar__count').textContent).toBe('3 selected')
    await fireEvent.click(view.getByTestId('selection-bar__clear'))
    expect(view.queryByTestId('selection-bar')).toBeNull()
  })

  it('switches to every matching item from the start slot', async () => {
    const view = render(WithSelectAll)
    await fireEvent.click(view.getByRole('button', { name: 'Select all 128 tickets' }))
    expect(view.getByTestId('selection-bar__count').textContent).toBe('128 selected')
    expect(view.queryByRole('button', { name: 'Select all 128 tickets' })).toBeNull()
  })

  it('has no a11y violations', async () => {
    const view = render(Default)
    await expectNoA11yViolations(view.container as HTMLElement)
    const all = render(WithSelectAll)
    await expectNoA11yViolations(all.container as HTMLElement)
  })
})
