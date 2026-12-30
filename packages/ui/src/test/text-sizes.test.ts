import './reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { commands, page, server } from 'vitest/browser'
import { type Component, nextTick } from 'vue'

import BreadcrumbDefault from '../../examples/breadcrumb/default.vue'
import ButtonSizes from '../../examples/button/sizes.vue'
import ChipSizes from '../../examples/chip/sizes.vue'
import ComboboxSizes from '../../examples/combobox/sizes.vue'
import CommandDefault from '../../examples/command/default.vue'
import DatePickerSizes from '../../examples/date-picker/sizes.vue'
import DateRangePickerSizes from '../../examples/date-range-picker/sizes.vue'
import DropdownMenuDefault from '../../examples/dropdown-menu/default.vue'
import FieldDefault from '../../examples/field/default.vue'
import FilterMenuDefault from '../../examples/filter-menu/default.vue'
import InputSizes from '../../examples/input/sizes.vue'
import InputGroupSizes from '../../examples/input-group/sizes.vue'
import LanguageSelectDefault from '../../examples/language-select/default.vue'
import MultiSelectSizes from '../../examples/multi-select/sizes.vue'
import NumberInputSizes from '../../examples/number-input/sizes.vue'
import PaginationDefault from '../../examples/pagination/default.vue'
import PasswordInputSizes from '../../examples/password-input/sizes.vue'
import PhoneInputDefault from '../../examples/phone-input/default.vue'
import PropertyFilterDefault from '../../examples/property-filter/default.vue'
import SearchTriggerDefault from '../../examples/search-trigger/default.vue'
import SelectSizes from '../../examples/select/sizes.vue'
import TableDefault from '../../examples/table/default.vue'
import TabsDefault from '../../examples/tabs/default.vue'
import TransferListDefault from '../../examples/transfer-list/default.vue'

interface Kind {
  name: string
  example: Component
  /** The parts of this kind; every piece of text inside takes one size. */
  parts: string
  /** Opens the list first: the control to press. */
  open?: string
}

const TYPED =
  'input:not([type=checkbox], [type=radio], [type=file], [type=hidden]), textarea, select'

const FIELD: Kind[] = [
  { name: 'Input', example: InputSizes, parts: TYPED },
  { name: 'NumberInput', example: NumberInputSizes, parts: TYPED },
  { name: 'PasswordInput', example: PasswordInputSizes, parts: TYPED },
  {
    name: 'InputGroup and its addons',
    example: InputGroupSizes,
    parts: `${TYPED}, [data-testid=input-group-addon]`
  },
  {
    name: 'PhoneInput and its dial code',
    example: PhoneInputDefault,
    parts: `${TYPED}, [role=combobox]`
  },
  { name: 'Select', example: SelectSizes, parts: '[role=combobox]' },
  { name: 'Select options', example: SelectSizes, parts: '[role=option]', open: '[role=combobox]' },
  { name: 'MultiSelect', example: MultiSelectSizes, parts: '[role=combobox]' },
  {
    name: 'MultiSelect options',
    example: MultiSelectSizes,
    parts: '[role=option]',
    open: '[role=combobox]'
  },
  { name: 'Combobox', example: ComboboxSizes, parts: '[role=combobox]' },
  {
    name: 'Combobox options',
    example: ComboboxSizes,
    parts: '[role=option]',
    open: '[role=combobox]'
  },
  { name: 'LanguageSelect', example: LanguageSelectDefault, parts: '[role=combobox]' },
  { name: 'DatePicker', example: DatePickerSizes, parts: '[aria-haspopup=dialog]' },
  {
    name: 'DateRangePicker',
    example: DateRangePickerSizes,
    parts: '[data-testid=date-range-picker__value]'
  },
  {
    name: 'DateRangePicker ranges',
    example: DateRangePickerSizes,
    parts: '[data-testid=date-range-picker__option], [data-testid=date-range-picker__custom-range]',
    open: '[aria-haspopup=dialog]'
  },
  { name: 'PropertyFilter', example: PropertyFilterDefault, parts: '[role=combobox]' },
  {
    name: 'PropertyFilter suggestions',
    example: PropertyFilterDefault,
    parts: '[role=option]',
    open: '[role=combobox]'
  },
  {
    name: 'FilterMenu search and fields',
    example: FilterMenuDefault,
    parts: `[role=dialog] :is(${TYPED}), [data-testid^="filter-menu__field-"]`,
    open: '[aria-haspopup]'
  },
  {
    name: 'SearchTrigger',
    example: SearchTriggerDefault,
    parts: '[data-testid=search-trigger__label]'
  },
  {
    name: 'Command rows',
    example: CommandDefault,
    parts: '[role=option]',
    open: '[data-testid=search-trigger], button'
  },
  {
    name: 'Pagination numbers and page size',
    example: PaginationDefault,
    parts: '[data-testid=pagination-button], select'
  },
  { name: 'TransferList rows', example: TransferListDefault, parts: '[role=option], li' }
]

const SMALL: Kind[] = [
  {
    name: 'Button, small and medium',
    example: ButtonSizes,
    parts: 'button:not([data-size=large])'
  },
  { name: 'Chip', example: ChipSizes, parts: '[data-slot=chip]' },
  { name: 'Field label and helper text', example: FieldDefault, parts: 'label, p' },
  {
    name: 'DropdownMenu items',
    example: DropdownMenuDefault,
    parts: '[role=menuitem]',
    open: '[aria-haspopup=menu]'
  },
  { name: 'Table headings', example: TableDefault, parts: 'th' }
]

const MEDIUM: Kind[] = [
  { name: 'Button, large', example: ButtonSizes, parts: 'button[data-size=large]' },
  { name: 'Tabs', example: TabsDefault, parts: '[role=tab]' },
  { name: 'Breadcrumb', example: BreadcrumbDefault, parts: 'a, [aria-current=page]' },
  { name: 'Table cells', example: TableDefault, parts: 'td' }
]

const STANDARD: [string, { mouse: number; touch: number }, Kind[]][] = [
  ['a field, its value and its options', { mouse: 12, touch: 16 }, FIELD],
  ['a button, a chip, a menu item and a label', { mouse: 12, touch: 12 }, SMALL],
  ['a large button, a tab, a crumb and a table cell', { mouse: 14, touch: 14 }, MEDIUM]
]

const holdsText = (el: Element): boolean =>
  el.matches(TYPED) ||
  [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.nodeValue?.trim())

const drawn = (el: Element): boolean =>
  el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
  !el.closest('[inert]') &&
  !el.closest('kbd, [data-slot=kbd], [data-slot=avatar], [data-slot=badge], [data-slot=tag]') &&
  el.getBoundingClientRect().width > 2

const sizesOf = (parts: string): Record<string, number> =>
  Object.fromEntries(
    [...document.body.querySelectorAll(parts)]
      .flatMap((part) => [part, ...part.querySelectorAll('*')])
      .filter((el) => holdsText(el) && drawn(el))
      .map((el) => {
        const text = el.matches(TYPED) ? el.tagName.toLowerCase() : el.textContent!.trim()
        return [text, parseFloat(getComputedStyle(el).fontSize)]
      })
  )

const measure = async ({ example, parts, open }: Kind): Promise<Record<string, number>> => {
  render(example)
  await nextTick()
  if (open) {
    const control = document.body.querySelector<HTMLElement>(open)!
    control.focus()
    await fireEvent.click(control)
  }
  await vi.waitFor(() => expect(Object.keys(sizesOf(parts)).length).toBeGreaterThan(0), 5000)
  return sizesOf(parts)
}

const outliers = (sizes: Record<string, number>, size: number) =>
  Object.fromEntries(Object.entries(sizes).filter(([, own]) => own !== size))

describe('one text size per kind of element (styled)', () => {
  describe.each(STANDARD)('%s', (_, size, kinds) => {
    it.each(kinds.map((kind) => [kind.name, kind] as const))(
      `%s reads at ${size.mouse}px on a mouse`,
      async (_name, kind) => {
        await page.viewport(1280, 900)
        expect(outliers(await measure(kind), size.mouse)).toEqual({})
      }
    )

    describe.skipIf(server.browser !== 'chromium')('on touch', () => {
      beforeEach(async () => {
        await page.viewport(390, 844)
        await commands.emulateTouch(true)
      })
      afterEach(async () => {
        await commands.emulateTouch(false)
      })

      it.each(kinds.map((kind) => [kind.name, kind] as const))(
        `%s reads at ${size.touch}px`,
        async (_name, kind) => {
          expect(outliers(await measure(kind), size.touch)).toEqual({})
        }
      )
    })
  })
})
