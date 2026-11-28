import {
  accessibleName,
  active,
  definePattern,
  describeElement,
  idref,
  isDisabled,
  waitFor
} from './harness'
import { currentOption, optionsOf, visibleListbox } from './listbox'

export interface ComboboxPatternOptions {
  alwaysOpen?: boolean
}

export const describeComboboxPattern = definePattern<ComboboxPatternOptions>(
  'combobox',
  '[role="combobox"]',
  async (input, ctx, options) => {
    if (!accessibleName(input)) ctx.fail('combobox-name', 'the combobox has no accessible name')
    const expanded = () => input.getAttribute('aria-expanded')
    if (!options.alwaysOpen && expanded() !== 'false')
      ctx.fail('combobox-expanded', `the closed combobox has aria-expanded="${expanded()}"`)

    input.focus()
    await ctx.press('{ArrowDown}')
    let listbox = await waitFor(() => visibleListbox(input))
    if (!listbox) return ctx.fail('combobox-open', 'ArrowDown did not open the listbox')
    if (expanded() !== 'true')
      ctx.fail('combobox-expanded', 'the open combobox lacks aria-expanded="true"')
    const controlled = idref(input, 'aria-controls')
    if (!controlled || !(controlled === listbox || controlled.contains(listbox)))
      ctx.fail('combobox-controls', 'aria-controls does not point at the listbox')
    if (!currentOption()) await ctx.press('{ArrowDown}')
    if (active() !== input)
      ctx.fail(
        'combobox-focus',
        `DOM focus moved to ${describeElement(active())} instead of staying on the combobox`
      )
    const enabled = optionsOf(listbox).filter((o) => !isDisabled(o))
    const first = currentOption()
    if (!first || !enabled.includes(first))
      return ctx.fail('combobox-active', 'no option became the active descendant')
    const index = enabled.indexOf(first)
    if (enabled.length > index + 1) {
      await ctx.press('{ArrowDown}')
      if (currentOption() !== enabled[index + 1])
        ctx.fail('combobox-down', `ArrowDown made ${describeElement(currentOption())} active`)
      await ctx.press('{ArrowUp}')
      if (currentOption() !== first)
        ctx.fail('combobox-up', `ArrowUp made ${describeElement(currentOption())} active`)
    }

    if (!options.alwaysOpen) {
      await ctx.press('{Escape}')
      if (!(await waitFor(() => !visibleListbox(input))) || expanded() !== 'false')
        ctx.fail('combobox-escape', 'Escape did not close the listbox')
      if (active() !== input)
        ctx.fail('combobox-escape', `Escape moved focus to ${describeElement(active())}`)

      const letter = accessibleName(first).charAt(0).toLowerCase()
      await ctx.type(letter)
      listbox = await waitFor(() => visibleListbox(input))
      if (!listbox) ctx.fail('combobox-type-open', `typing "${letter}" did not open the listbox`)
      await ctx.press(`{Control>}a{/Control}{Backspace}`)
      await ctx.press('{Escape}')
      input.focus()
      await ctx.press('{ArrowDown}')
      if (!currentOption()) await ctx.press('{ArrowDown}')
    }

    const choice = currentOption()
    if (!choice) return ctx.fail('combobox-active', 'no option is active before Enter')
    const label = accessibleName(choice)
    await ctx.press('{Enter}')
    if (!options.alwaysOpen) {
      if (!(await waitFor(() => !visibleListbox(input))) || expanded() !== 'false')
        ctx.fail('combobox-select', 'Enter did not close the listbox')
      if (active() !== input)
        ctx.fail('combobox-select', `Enter moved focus to ${describeElement(active())}`)
      const value = ((input as HTMLInputElement).value ?? '').trim()
      const shown = value || (input.textContent ?? '').trim()
      if (!shown || !(label.includes(shown) || shown.includes(label)))
        ctx.fail('combobox-select', `the combobox does not show the chosen "${label}"`)
    }
  }
)
