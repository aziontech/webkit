import {
  accessibleName,
  active,
  activeDescendant,
  definePattern,
  describeElement,
  idref,
  isDisabled,
  isVisible,
  type PatternContext,
  waitFor
} from './harness'

export interface ListboxPatternOptions {
  trigger?: string
  typeahead?: boolean
  inline?: boolean
}

export function currentOption(): HTMLElement | null {
  const focused = active()
  if (focused instanceof HTMLElement && focused.getAttribute('role') === 'option') return focused
  const descendant = activeDescendant()
  if (descendant) return descendant
  return focused instanceof HTMLElement ? focused.closest<HTMLElement>('[role="option"]') : null
}

export function visibleListbox(owner?: Element | null): HTMLElement | null {
  const controlled = owner ? idref(owner, 'aria-controls') : null
  if (controlled) {
    const box = controlled.matches('[role="listbox"]')
      ? controlled
      : controlled.querySelector<HTMLElement>('[role="listbox"]')
    if (isVisible(box)) return box
  }
  return (
    Array.from(document.querySelectorAll<HTMLElement>('[role="listbox"]')).find(isVisible) ?? null
  )
}

export function optionsOf(listbox: HTMLElement): HTMLElement[] {
  return Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]')).filter(isVisible)
}

export function uniquePrefix(options: HTMLElement[], skip: HTMLElement | null): HTMLElement[] {
  const labels = options.map((o) => accessibleName(o).toLowerCase())
  return options.filter((option, i) => {
    if (option === skip || isDisabled(option)) return false
    const first = labels[i]!.charAt(0)
    return /[a-z0-9]/.test(first) && labels.filter((l) => l.charAt(0) === first).length === 1
  })
}

export async function checkOptionKeys(
  ctx: PatternContext,
  listbox: HTMLElement,
  options: { typeahead: boolean; prefix: string }
): Promise<void> {
  const { prefix } = options
  const list = optionsOf(listbox)
  const enabled = list.filter((o) => !isDisabled(o))
  if (enabled.length < 2) return
  const before = currentOption()
  if (!before || !list.includes(before))
    return ctx.fail(
      `${prefix}-active`,
      `no option is active, focus is on ${describeElement(active())}`
    )
  const index = enabled.indexOf(before)
  if (index < enabled.length - 1) {
    await ctx.press('{ArrowDown}')
    if (currentOption() !== enabled[index + 1])
      ctx.fail(
        `${prefix}-down`,
        `ArrowDown made ${describeElement(currentOption())} active, expected ${describeElement(enabled[index + 1])}`
      )
    await ctx.press('{ArrowUp}')
    if (currentOption() !== before)
      ctx.fail(
        `${prefix}-up`,
        `ArrowUp made ${describeElement(currentOption())} active, expected ${describeElement(before)}`
      )
  } else {
    await ctx.press('{ArrowUp}')
    if (currentOption() !== enabled[index - 1])
      ctx.fail(`${prefix}-up`, `ArrowUp made ${describeElement(currentOption())} active`)
  }
  await ctx.press('{End}')
  if (currentOption() !== enabled.at(-1))
    ctx.fail(`${prefix}-end`, `End made ${describeElement(currentOption())} active`)
  await ctx.press('{Home}')
  if (currentOption() !== enabled[0])
    ctx.fail(`${prefix}-home`, `Home made ${describeElement(currentOption())} active`)
  if (!options.typeahead) return
  const target = uniquePrefix(enabled, currentOption())[0]
  if (!target) return
  await ctx.type(accessibleName(target).charAt(0).toLowerCase())
  if (currentOption() !== target)
    ctx.fail(
      `${prefix}-typeahead`,
      `typing "${accessibleName(target).charAt(0)}" made ${describeElement(currentOption())} active, expected ${describeElement(target)}`
    )
}

async function checkInline(root: HTMLElement, ctx: PatternContext, options: ListboxPatternOptions) {
  const listbox = Array.from(root.querySelectorAll<HTMLElement>('[role="listbox"]')).find(
    (box) => isVisible(box) && optionsOf(box).filter((o) => !isDisabled(o)).length > 1
  )
  if (!listbox) return ctx.fail('listbox-root', 'no visible listbox with two or more options')
  if (!accessibleName(listbox)) ctx.fail('listbox-name', 'the listbox has no accessible name')
  const list = optionsOf(listbox)
  for (const option of list)
    if (!accessibleName(option)) ctx.fail('option-name', `${describeElement(option)} has no name`)
  const stops = [listbox, ...list].filter((el) => el.tabIndex >= 0)
  if (stops.length !== 1)
    ctx.fail(
      'listbox-roving',
      `${stops.length} elements of the listbox are in the tab sequence, expected 1`
    )
  ;(stops[0] ?? listbox).focus()
  await checkOptionKeys(ctx, listbox, { typeahead: options.typeahead !== false, prefix: 'listbox' })
  const current = currentOption()
  if (!current || listbox.getAttribute('aria-multiselectable') !== 'true') return
  const was = current.getAttribute('aria-selected') === 'true'
  await ctx.press(' ')
  if ((current.getAttribute('aria-selected') === 'true') === was)
    ctx.fail('listbox-toggle', 'Space did not toggle aria-selected in a multi-select listbox')
}

export const describeListboxPattern = definePattern<ListboxPatternOptions>(
  'listbox',
  ':container',
  async (root, ctx, options) => {
    if (options.inline) return checkInline(root, ctx, options)
    const trigger = root.querySelector<HTMLElement>(
      options.trigger ?? '[aria-haspopup="listbox"], [role="combobox"], button[aria-expanded]'
    )
    if (!trigger) return ctx.fail('listbox-trigger', 'no element opens the listbox')
    if (!accessibleName(trigger)) ctx.fail('trigger-name', 'the trigger has no accessible name')
    if (trigger.getAttribute('aria-expanded') !== 'false')
      ctx.fail(
        'trigger-expanded',
        `the closed trigger has aria-expanded="${trigger.getAttribute('aria-expanded')}"`
      )
    if (
      trigger.getAttribute('role') !== 'combobox' &&
      trigger.getAttribute('aria-haspopup') !== 'listbox'
    )
      ctx.fail(
        'trigger-haspopup',
        'the trigger is neither role="combobox" nor aria-haspopup="listbox"'
      )

    trigger.focus()
    await ctx.press('{ArrowDown}')
    const listbox = await waitFor(() => visibleListbox(trigger))
    if (!listbox) return ctx.fail('listbox-open', 'ArrowDown on the trigger did not open a listbox')
    if (trigger.getAttribute('aria-expanded') !== 'true')
      ctx.fail('trigger-expanded', 'the open trigger lacks aria-expanded="true"')
    if (!idref(trigger, 'aria-controls')?.contains(listbox))
      ctx.fail('trigger-controls', 'aria-controls on the trigger does not point at the listbox')
    if (!accessibleName(listbox) && !listbox.hasAttribute('aria-labelledby'))
      ctx.fail('listbox-name', 'the listbox has no accessible name')
    const list = optionsOf(listbox)
    for (const option of list)
      if (!accessibleName(option)) ctx.fail('option-name', `${describeElement(option)} has no name`)
    await waitFor(() => currentOption())

    await checkOptionKeys(ctx, listbox, {
      typeahead: options.typeahead !== false,
      prefix: 'listbox'
    })

    const multiple = listbox.getAttribute('aria-multiselectable') === 'true'
    const choice = optionsOf(listbox)
      .filter((o) => !isDisabled(o))
      .at(-1)
    if (!choice) return
    await ctx.press('{End}')
    if (multiple) {
      const was = choice.getAttribute('aria-selected') === 'true'
      await ctx.press(' ')
      if ((choice.getAttribute('aria-selected') === 'true') === was)
        ctx.fail('listbox-toggle', 'Space did not toggle aria-selected in a multi-select listbox')
      if (!isVisible(listbox)) ctx.fail('listbox-toggle', 'Space closed the multi-select listbox')
    } else {
      const label = accessibleName(choice)
      await ctx.press('{Enter}')
      const closed = await waitFor(() => !visibleListbox(trigger))
      if (!closed) ctx.fail('listbox-select', 'Enter did not close the listbox')
      if (trigger.getAttribute('aria-expanded') !== 'false')
        ctx.fail('trigger-expanded', 'the trigger kept aria-expanded="true" after Enter')
      if (active() !== trigger)
        ctx.fail('listbox-focus-return', `focus went to ${describeElement(active())} after Enter`)
      if (!`${trigger.textContent} ${(trigger as HTMLInputElement).value ?? ''}`.includes(label))
        ctx.fail('listbox-select', `the trigger does not show the chosen "${label}"`)
      trigger.focus()
      await ctx.press('{ArrowDown}')
      const reopened = await waitFor(() => visibleListbox(trigger))
      const picked = reopened && optionsOf(reopened).find((o) => accessibleName(o) === label)
      if (picked && picked.getAttribute('aria-selected') !== 'true')
        ctx.fail('option-selected', `the chosen option lacks aria-selected="true"`)
      if (picked && currentOption() !== picked)
        ctx.fail(
          'listbox-reopen',
          `reopening made ${describeElement(currentOption())} active, not the chosen option`
        )
    }
    await ctx.press('{Escape}')
    if (!(await waitFor(() => !visibleListbox(trigger))))
      ctx.fail('listbox-escape', 'Escape did not close the listbox')
    if (active() !== trigger)
      ctx.fail('listbox-focus-return', `Escape left focus on ${describeElement(active())}`)
  }
)
