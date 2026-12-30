import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/filter-menu/default.vue'
import Disabled from '../../../../examples/filter-menu/disabled.vue'
import Sizes from '../../../../examples/filter-menu/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import FilterMenu, {
  FilterMenuChipGroup,
  type FilterMenuField,
  type FilterMenuModel
} from './index'

const fields: FilterMenuField[] = [
  {
    id: 'owner',
    label: 'Author',
    options: [
      { value: 'jane', label: 'Jane Doe', avatar: '' },
      { value: 'john', label: 'John Smith', avatar: '' },
      { value: 'priya', label: 'Priya Patel', avatar: '' }
    ]
  },
  {
    id: 'status',
    label: 'Status',
    type: 'single',
    options: [
      { value: 'live', label: 'Live' },
      { value: 'inactive', label: 'Inactive' }
    ]
  },
  { id: 'modified', label: 'Last modified', type: 'date' }
]

const WAIT = { timeout: 3000 }

const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 10))

const byTestId = (id: string): HTMLElement | null =>
  document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`)
const trigger = (): HTMLButtonElement =>
  document.body.querySelector<HTMLButtonElement>('[data-testid="filter-menu__trigger"] button')!
const panel = (): HTMLElement | null => byTestId('filter-menu__panel')

function mount(start: FilterMenuModel = {}, withChips = false) {
  const model = ref<FilterMenuModel>(start)
  const updates: FilterMenuModel[] = []
  const edits: unknown[][] = []
  const removes: unknown[][] = []
  const onUpdate = (next: FilterMenuModel): void => {
    model.value = next
    updates.push(next)
  }
  const view = render(
    defineComponent({
      setup: () => () =>
        h('div', null, [
          h(FilterMenu, { fields, modelValue: model.value, 'onUpdate:modelValue': onUpdate }),
          withChips
            ? h(FilterMenuChipGroup, {
                fields,
                modelValue: model.value,
                'onUpdate:modelValue': onUpdate,
                onEdit: (...args: unknown[]) => edits.push(args),
                onRemove: (...args: unknown[]) => removes.push(args)
              })
            : null
        ])
    })
  )
  return { view, model, updates, edits, removes }
}

async function openMenu(): Promise<HTMLElement> {
  await settle()
  await fireEvent.click(trigger())
  return waitFor(() => {
    const found = panel()
    expect(found).not.toBeNull()
    return found as HTMLElement
  }, WAIT)
}

async function openField(id: string): Promise<void> {
  await openMenu()
  await fireEvent.click(byTestId(`filter-menu__field-${id}`)!)
  await waitFor(
    () => expect(panel()?.querySelector(`[data-level="values:${id}"]`)).not.toBeNull(),
    WAIT
  )
}

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

describe('FilterMenu', () => {
  it('renders the trigger with the data-testid fallback and lets a consumer data-testid win', () => {
    mount()
    expect(byTestId('filter-menu')).not.toBeNull()
    expect(trigger().textContent).toContain('Filter')
    document.body.innerHTML = ''
    render(FilterMenu, { props: { fields }, attrs: { 'data-testid': 'workload-filter' } })
    expect(byTestId('workload-filter')).not.toBeNull()
    expect(byTestId('filter-menu')).toBeNull()
  })

  it('counts the applied fields on a badge and in the trigger name, and drops the badge at zero', async () => {
    mount({ owner: ['jane', 'john'], status: ['live'], modified: [] })
    expect(byTestId('filter-menu__count')?.textContent?.trim()).toBe('2')
    expect(trigger().getAttribute('aria-label')).toBe('Filter, 2 applied')
    document.body.innerHTML = ''
    mount()
    expect(byTestId('filter-menu__count')).toBeNull()
    expect(trigger().getAttribute('aria-label')).toBe('Filter')
  })

  it('uses the label prop as the trigger text', () => {
    render(FilterMenu, { props: { fields, label: 'Filters' } })
    expect(trigger().textContent).toContain('Filters')
  })

  it('opens on the trigger, lists the fields with their applied summary, and marks the trigger expanded', async () => {
    mount({ owner: ['jane', 'priya'] })
    const opened = await openMenu()
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    expect(opened.querySelector('[data-level="fields"]')).not.toBeNull()
    const author = byTestId('filter-menu__field-owner')!
    expect(author.hasAttribute('data-applied')).toBe(true)
    expect(author.textContent).toContain('Jane Doe')
    expect(author.textContent).toContain('+1')
    expect(byTestId('filter-menu__field-status')?.hasAttribute('data-applied')).toBe(false)
  })

  it('drills into a multiple field: checkbox rows inside a named group toggle values in the model', async () => {
    const { updates } = mount({ owner: ['jane'] })
    await openField('owner')
    const group = panel()!.querySelector('[role="group"]')!
    expect(group.getAttribute('aria-label')).toBe('Author')
    const jane = byTestId('filter-menu__option-jane')!
    const john = byTestId('filter-menu__option-john')!
    expect(jane.getAttribute('role')).toBe('checkbox')
    expect(jane.getAttribute('aria-checked')).toBe('true')
    expect(john.getAttribute('aria-checked')).toBe('false')
    expect(jane.querySelector('[data-selected]')?.getAttribute('data-selected')).toBe('true')
    expect(john.querySelector('[data-selected]')?.getAttribute('data-selected')).toBe('false')
    await fireEvent.click(john)
    expect(updates.at(-1)).toEqual({ owner: ['jane', 'john'] })
    await fireEvent.click(byTestId('filter-menu__option-jane')!)
    expect(updates.at(-1)).toEqual({ owner: ['john'] })
  })

  it('picks one value of a single field as a radio and returns to the fields', async () => {
    const { updates } = mount()
    await openField('status')
    expect(panel()!.querySelector('[role="radiogroup"]')).not.toBeNull()
    const live = byTestId('filter-menu__option-live')!
    expect(live.getAttribute('role')).toBe('radio')
    await fireEvent.click(live)
    expect(updates.at(-1)).toEqual({ status: ['live'] })
    await waitFor(() => expect(panel()?.querySelector('[data-level="fields"]')).not.toBeNull())
  })

  it('clears a field with Clear and deletes its key from the model', async () => {
    const { updates } = mount({ owner: ['jane'], status: ['live'] })
    await openField('owner')
    const clear = byTestId('filter-menu__clear')!
    expect(clear.textContent).toContain('Clear Author')
    await fireEvent.click(clear)
    expect(updates.at(-1)).toEqual({ status: ['live'] })
  })

  it('moves focus from Clear to the first value, or to the search when none match', async () => {
    const { model } = mount({ owner: ['jane'] })
    await openField('owner')
    byTestId('filter-menu__clear')!.focus()
    await fireEvent.click(byTestId('filter-menu__clear')!)
    await waitFor(() => expect(document.activeElement).toBe(byTestId('filter-menu__option-jane')))

    model.value = { owner: ['jane'] }
    const holder = byTestId('filter-menu__search')!
    const input = holder.querySelector('input') ?? (holder as HTMLInputElement)
    await fireEvent.update(input, 'zzz')
    byTestId('filter-menu__clear')!.focus()
    await fireEvent.click(byTestId('filter-menu__clear')!)
    await waitFor(() => expect(document.activeElement).toBe(input))
  })

  it('goes back to the fields with the Back button', async () => {
    mount()
    await openField('owner')
    const back = byTestId('filter-menu__previous')!
    expect(back.getAttribute('aria-label')).toBe('Back to all filters')
    await fireEvent.click(back)
    await waitFor(() => expect(panel()?.querySelector('[data-level="fields"]')).not.toBeNull())
  })

  it('filters rows by the search and says when nothing matches', async () => {
    mount()
    await openField('owner')
    const input =
      byTestId('filter-menu__search')!.querySelector('input') ?? byTestId('filter-menu__search')!
    expect(input.getAttribute('aria-label')).toBe('Search Author values')
    await fireEvent.update(input as HTMLInputElement, 'pri')
    expect(byTestId('filter-menu__option-priya')).not.toBeNull()
    expect(byTestId('filter-menu__option-jane')).toBeNull()
    await fireEvent.update(input as HTMLInputElement, 'zzz')
    expect(panel()!.textContent).toContain('No match for “zzz”.')
  })

  it('offers the built-in periods and a custom range on a date field, and stores the period id', async () => {
    const { updates } = mount()
    await openField('modified')
    expect(byTestId('filter-menu__option-7d')?.textContent).toContain('Last 7 days')
    expect(byTestId('filter-menu__custom')?.textContent).toContain('Custom range')
    await fireEvent.click(byTestId('filter-menu__option-7d')!)
    expect(updates.at(-1)).toEqual({ modified: ['7d'] })
  })

  it('opens the custom range calendar from a date field and goes back to the periods', async () => {
    mount()
    await openField('modified')
    await fireEvent.click(byTestId('filter-menu__custom')!)
    await waitFor(() => expect(byTestId('filter-menu__calendar')).not.toBeNull())
    expect(panel()?.querySelector('[data-level="custom:modified"]')).not.toBeNull()
    expect(byTestId('filter-menu__previous')?.getAttribute('aria-label')).toBe(
      'Back to date periods'
    )
    await fireEvent.click(byTestId('filter-menu__previous')!)
    await waitFor(() =>
      expect(panel()?.querySelector('[data-level="values:modified"]')).not.toBeNull()
    )
  })

  it('commits a whole-day custom range from the range picker as dates', async () => {
    const { updates } = mount()
    await openField('modified')
    await fireEvent.click(byTestId('filter-menu__custom')!)
    const picker = await waitFor(() => {
      const el = byTestId('filter-menu__calendar__popover')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })
    await fireEvent.click(within(picker).getByRole('button', { name: /^Enter dates/ }))
    expect(within(picker).queryByLabelText('Start time')).toBeNull()
    const start = await waitFor(() => within(picker).getByLabelText('Start'))
    const end = within(picker).getByLabelText('End')
    await fireEvent.update(start, '11/2/2026')
    await fireEvent.change(start)
    await fireEvent.update(end, '11/9/2026')
    await fireEvent.change(end)
    await fireEvent.click(within(picker).getByRole('button', { name: 'Apply' }))
    const applied = updates.at(-1)?.['modified'] as { start: Date; end: Date }[]
    expect(applied[0].start).toBeInstanceOf(Date)
    expect(applied[0].start.getDate()).toBe(2)
    expect(applied[0].end.getDate()).toBe(9)
  })

  it('summarizes a custom range on the field row', async () => {
    mount({ modified: [{ start: new Date(2026, 10, 2), end: new Date(2026, 10, 9) }] })
    await openMenu()
    expect(byTestId('filter-menu__field-modified')?.textContent).toContain('Nov 2 – Nov 9')
  })

  it('moves focus between the rows of a level with the arrow keys, wrapping at the ends', async () => {
    mount()
    await openMenu()
    const rows = [...panel()!.querySelectorAll<HTMLElement>('[data-filter-row]')]
    rows[0]!.focus()
    await fireEvent.keyDown(rows[0]!, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(rows[1])
    await fireEvent.keyDown(rows[1]!, { key: 'ArrowUp' })
    await fireEvent.keyDown(rows[0]!, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(rows.at(-1))
  })

  it('focuses the first value when a field opens', async () => {
    mount()
    await openField('status')
    await waitFor(() => expect(document.activeElement).toBe(byTestId('filter-menu__option-live')))
  })

  it('opens at a field through the exposed open()', async () => {
    const menu = ref<InstanceType<typeof FilterMenu> | null>(null)
    render(defineComponent({ setup: () => () => h(FilterMenu, { ref: menu, fields }) }))
    menu.value?.open('status')
    await waitFor(() =>
      expect(panel()?.querySelector('[data-level="values:status"]')).not.toBeNull()
    )
  })

  it('has no a11y violations closed and open', async () => {
    const { view } = mount({ owner: ['jane'] })
    await expectNoA11yViolations(view.container)
    await openField('owner')
    await expectNoA11yViolations(panel()!)
  })

  describe('FilterMenu.ChipGroup', () => {
    it('renders one chip per applied field with its label, first value and +N, in a named group', () => {
      mount({ owner: ['jane', 'john', 'priya'], status: ['live'] }, true)
      const group = byTestId('filter-menu-chip-group')!
      expect(group.getAttribute('role')).toBe('group')
      expect(group.getAttribute('aria-label')).toBe('Applied filters')
      const owner = byTestId('filter-menu-chip-group__chip-owner')!
      expect(owner.textContent).toContain('Author')
      expect(owner.textContent).toContain('Jane Doe')
      expect(owner.textContent).toContain('+2')
      expect(
        [...owner.querySelectorAll('[data-slot="avatar"]')].map((avatar) =>
          avatar.textContent?.trim()
        )
      ).toEqual(['J', 'J', 'P'])
      expect(byTestId('filter-menu-chip-group__chip-status')?.textContent).toContain('Live')
      expect(byTestId('filter-menu-chip-group__chip-modified')).toBeNull()
    })

    it('renders nothing when no field is applied', () => {
      mount({}, true)
      expect(byTestId('filter-menu-chip-group')).toBeNull()
    })

    it('reopens the menu that shares its fields at the chip field, emitting edit with the event first', async () => {
      const { edits } = mount({ status: ['live'] }, true)
      await settle()
      const chip = byTestId('filter-menu-chip-group__chip-status')!
      const body = chip.querySelector<HTMLElement>('[role="button"], button') ?? chip
      await fireEvent.click(body)
      expect(edits.length).toBe(1)
      expect(edits[0]![0]).toBeInstanceOf(Event)
      expect((edits[0]![1] as FilterMenuField).id).toBe('status')
      await waitFor(() =>
        expect(panel()?.querySelector('[data-level="values:status"]')).not.toBeNull()
      )
    })

    it('removes a field from the model with the remove button, emitting remove with the event first', async () => {
      const { removes, updates } = mount({ owner: ['jane'], status: ['live'] }, true)
      const chip = byTestId('filter-menu-chip-group__chip-owner')!
      const remove =
        chip.querySelector<HTMLElement>('[data-testid$="__remove"]') ??
        [...chip.querySelectorAll<HTMLElement>('button')].at(-1)!
      await fireEvent.click(remove)
      expect(removes.length).toBe(1)
      expect(removes[0]![0]).toBeInstanceOf(MouseEvent)
      expect((removes[0]![1] as FilterMenuField).id).toBe('owner')
      expect(updates.at(-1)).toEqual({ status: ['live'] })
      await nextTick()
    })

    it('moves between the chips with ArrowRight, ArrowLeft, Home and End', async () => {
      mount({ owner: ['jane'], status: ['live'] }, true)
      const at = (id: string) => byTestId(`filter-menu-chip-group__chip-${id}`)!
      const stops = ['owner', 'status'].flatMap((id) => [
        ...at(id).querySelectorAll<HTMLElement>('button')
      ])
      const press = async (key: string) =>
        fireEvent.keyDown(document.activeElement as HTMLElement, { key })
      stops[0]!.focus()
      await press('ArrowRight')
      expect(document.activeElement).toBe(stops[1])
      await press('ArrowLeft')
      expect(document.activeElement).toBe(stops[0])
      await press('End')
      expect(document.activeElement).toBe(stops.at(-1))
      await press('Home')
      expect(document.activeElement).toBe(stops[0])
    })

    it('moves focus to the next chip, then the previous one, then the menu trigger', async () => {
      mount({ owner: ['jane'], status: ['live'], modified: ['7d'] }, true)
      const removeOf = (id: string): HTMLElement =>
        byTestId(`filter-menu-chip-group__chip-${id}__remove`)!
      removeOf('status').focus()
      await fireEvent.click(removeOf('status'))
      await waitFor(() => expect(document.activeElement).toBe(removeOf('modified')))
      await fireEvent.click(removeOf('modified'))
      await waitFor(() => expect(document.activeElement).toBe(removeOf('owner')))
      await fireEvent.click(removeOf('owner'))
      await waitFor(() => expect(document.activeElement).toBe(trigger()))
    })

    it('has no a11y violations', async () => {
      const { view } = mount({ owner: ['jane', 'john'] }, true)
      await expectNoA11yViolations(view.container)
    })
  })

  describe('examples', () => {
    it('render the Default and Sizes examples', async () => {
      const first = render(Default)
      expect(first.getByTestId('filter-menu')).toBeTruthy()
      expect(first.getByTestId('filter-menu-chip-group')).toBeTruthy()
      await expectNoA11yViolations(first.container)
      first.unmount()
      const sizes = render(Sizes)
      const badges = sizes.getAllByTestId('filter-menu__count')
      expect(badges).toHaveLength(3)
      const small = badges
        .map((badge) => badge.parentElement as HTMLElement)
        .find((holder) => holder.dataset['size'] === 'small') as HTMLElement
      expect(small.classList.contains('data-[size=small]:-end-3.5')).toBe(true)
      expect(badges.map((badge) => (badge.parentElement as HTMLElement).dataset['size'])).toEqual([
        'small',
        'medium',
        'large'
      ])
    })

    it('render the Disabled example with a trigger that does not open', async () => {
      const view = render(Disabled)
      await settle()
      expect(trigger().disabled).toBe(true)
      expect(byTestId('filter-menu')?.hasAttribute('data-disabled')).toBe(true)
      await fireEvent.click(trigger())
      await settle()
      expect(panel()).toBeNull()
      await expectNoA11yViolations(view.container)
    })
  })

  describe('open state, disabled and long value lists', () => {
    it('opens from defaultOpen and reports and follows v-model:open', async () => {
      const seeded = render(FilterMenu, { props: { fields, defaultOpen: true } })
      await waitFor(() => expect(panel()).not.toBeNull(), WAIT)
      seeded.unmount()
      document.body.innerHTML = ''

      const view = render(FilterMenu, { props: { fields, open: false, 'onUpdate:open': () => {} } })
      await settle()
      await fireEvent.click(trigger())
      expect(view.emitted()['update:open']).toEqual([[true]])
      expect(trigger().getAttribute('aria-expanded')).toBe('false')
      await view.rerender({ open: true })
      await waitFor(() => expect(panel()).not.toBeNull(), WAIT)
    })

    it('opens and closes through v-model:open', async () => {
      const open = ref(false)
      const opens: boolean[] = []
      render(
        defineComponent({
          setup: () => () =>
            h(FilterMenu, {
              fields,
              open: open.value,
              'onUpdate:open': (value: boolean) => {
                opens.push(value)
                open.value = value
              }
            })
        })
      )
      await settle()
      open.value = true
      await waitFor(() => expect(panel()).not.toBeNull(), WAIT)
      await fireEvent.click(trigger())
      expect(opens.at(-1)).toBe(false)
      await waitFor(() => expect(panel()).toBeNull(), WAIT)
    })

    it('returns focus to its own trigger when two menus share the default test id', async () => {
      const second = ref(false)
      render(
        defineComponent({
          setup: () => () =>
            h('div', null, [
              h(FilterMenu, { fields }),
              h(FilterMenu, {
                fields,
                open: second.value,
                'onUpdate:open': (value: boolean) => (second.value = value)
              })
            ])
        })
      )
      await settle()
      second.value = true
      const opened = await waitFor(() => {
        const found = panel()
        expect(found).not.toBeNull()
        return found as HTMLElement
      }, WAIT)
      const row = await waitFor(() => {
        const el = opened.querySelector<HTMLElement>('[data-testid^="filter-menu__field-"]')
        expect(el).not.toBeNull()
        return el as HTMLElement
      }, WAIT)
      row.focus()
      second.value = false
      const triggers = Array.from(
        document.body.querySelectorAll<HTMLElement>('[data-testid="filter-menu__trigger"] button')
      )
      expect(triggers).toHaveLength(2)
      await waitFor(() => expect(document.activeElement).toBe(triggers[1]), WAIT)
    })

    it('does not open while disabled', async () => {
      render(FilterMenu, { props: { fields, disabled: true } })
      await settle()
      expect(trigger().disabled).toBe(true)
      await fireEvent.click(trigger())
      await settle()
      expect(panel()).toBeNull()
    })

    it('stays closed while disabled when a chip or open() asks for it', async () => {
      const menu = ref<InstanceType<typeof FilterMenu> | null>(null)
      const modelValue: FilterMenuModel = { status: ['live'] }
      render(
        defineComponent({
          setup: () => () =>
            h('div', null, [
              h(FilterMenu, { ref: menu, fields, modelValue, disabled: true }),
              h(FilterMenuChipGroup, { fields, modelValue })
            ])
        })
      )
      await settle()
      await fireEvent.click(byTestId('filter-menu-chip-group__chip-status__body')!)
      await settle()
      expect(panel()).toBeNull()
      menu.value?.open('status')
      await settle()
      expect(panel()).toBeNull()
    })

    it('renders at most 100 values and says how many more there are', async () => {
      const hosts: FilterMenuField[] = [
        {
          id: 'host',
          label: 'Host',
          options: Array.from({ length: 1000 }, (_, i) => ({
            value: `h${i}`,
            label: `host-${i}.example.com`
          }))
        }
      ]
      render(FilterMenu, { props: { fields: hosts } })
      await openField('host')
      expect(panel()!.querySelectorAll('[data-filter-row][role="checkbox"]')).toHaveLength(100)
      expect(byTestId('filter-menu__more-values')?.textContent).toContain('900 more values')
    })

    it('warns when FilterMenu.ChipGroup has no FilterMenu with the same fields array', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      render(
        defineComponent({
          setup: () => () =>
            h('div', null, [
              h(FilterMenu, { fields: [...fields], modelValue: { status: ['live'] } }),
              h(FilterMenuChipGroup, { fields: [...fields], modelValue: { status: ['live'] } })
            ])
        })
      )
      await settle()
      const chip = byTestId('filter-menu-chip-group__chip-status')!
      await fireEvent.click(chip.querySelector<HTMLElement>('[role="button"], button') ?? chip)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('no FilterMenu has these fields'))
      warn.mockRestore()
    })

    it('does not warn when both share one fields array', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      mount({ status: ['live'] }, true)
      await settle()
      const chip = byTestId('filter-menu-chip-group__chip-status')!
      await fireEvent.click(chip.querySelector<HTMLElement>('[role="button"], button') ?? chip)
      expect(warn).not.toHaveBeenCalledWith(
        expect.stringContaining('no FilterMenu has these fields')
      )
      warn.mockRestore()
    })
  })
})
