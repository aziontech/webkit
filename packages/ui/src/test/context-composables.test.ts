import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { type Component, defineComponent, h, type InjectionKey } from 'vue'

import { useToastContext } from '../components/feedback/toast'
import { ToastInjectionKey } from '../components/feedback/toast/injection-key'
import DatePicker, { useDatePickerContext } from '../components/input/date-picker'
import { DatePickerInjectionKey } from '../components/input/date-picker/injection-key'
import Field, { useFieldContext } from '../components/input/field'
import { FieldInjectionKey } from '../components/input/field/injection-key'
import RadioGroup, { useRadioGroupContext } from '../components/input/radio-group'
import { RadioGroupInjectionKey } from '../components/input/radio-group/injection-key'
import Dialog, { useDialogContext } from '../components/overlay/dialog'
import { DialogInjectionKey } from '../components/overlay/dialog/injection-key'
import Drawer, { useDrawerContext } from '../components/overlay/drawer'
import { DrawerInjectionKey } from '../components/overlay/drawer/injection-key'
import Panel, { usePanelContext } from '../components/overlay/panel'
import { PanelInjectionKey } from '../components/overlay/panel/injection-key'
import Popover, { usePopoverContext } from '../components/overlay/popover'
import { PopoverInjectionKey } from '../components/overlay/popover/injection-key'

// The eight context composables the controls lane exported (CODE_QUALITY.md 3.5, R1 W2
// controls): each throws a named error outside its root, returns what its root provides, and
// (where the root renders a slot a part can sit in) resolves inside the real root.

interface Case {
  name: string
  use: () => unknown
  key: InjectionKey<unknown>
  root: string
  /** Renders the real root around `probe`; left out when the root has no slot for a part. */
  host?: (probe: Component) => Component
}

const around =
  (root: Component, slot: string, props: Record<string, unknown> = {}) =>
  (probe: Component) =>
    defineComponent({ setup: () => () => h(root, props, { [slot]: () => h(probe) }) })

const CASES: Case[] = [
  {
    name: 'useDialogContext',
    use: useDialogContext,
    key: DialogInjectionKey as InjectionKey<unknown>,
    root: 'Dialog',
    host: around(Dialog, 'default')
  },
  {
    name: 'useDrawerContext',
    use: useDrawerContext,
    key: DrawerInjectionKey as InjectionKey<unknown>,
    root: 'Drawer',
    host: around(Drawer, 'default')
  },
  {
    name: 'usePanelContext',
    use: usePanelContext,
    key: PanelInjectionKey as InjectionKey<unknown>,
    root: 'Panel',
    host: around(Panel, 'default')
  },
  {
    name: 'usePopoverContext',
    use: usePopoverContext,
    key: PopoverInjectionKey as InjectionKey<unknown>,
    root: 'Popover',
    host: around(Popover, 'default')
  },
  {
    name: 'useFieldContext',
    use: useFieldContext,
    key: FieldInjectionKey as InjectionKey<unknown>,
    root: 'Field',
    host: around(Field, 'default')
  },
  {
    name: 'useRadioGroupContext',
    use: useRadioGroupContext,
    key: RadioGroupInjectionKey as InjectionKey<unknown>,
    root: 'RadioGroup',
    host: around(RadioGroup as unknown as Component, 'default')
  },
  {
    name: 'useDatePickerContext',
    use: useDatePickerContext,
    key: DatePickerInjectionKey as InjectionKey<unknown>,
    root: 'DatePicker',
    host: around(DatePicker, 'trigger', { ariaLabel: 'Start date' })
  },
  {
    name: 'useToastContext',
    use: useToastContext,
    key: ToastInjectionKey as InjectionKey<unknown>,
    root: 'Toaster'
  }
]

const probe = (use: () => unknown, seen: unknown[]) =>
  defineComponent({
    setup() {
      seen.push(use())
      return () => null
    }
  })

describe('context composables', () => {
  it.each(CASES)('$name throws a named error outside <$root>', ({ use, root }) => {
    expect(() => render(probe(use, []))).toThrow(`must be used inside <${root}>`)
  })

  it.each(CASES)('$name returns the context its key provides', ({ use, key }) => {
    const seen: unknown[] = []
    const context = { provided: true }
    render(probe(use, seen), { global: { provide: { [key as symbol]: context } } })
    expect(seen).toEqual([context])
    expect(seen[0]).toBe(context)
  })

  it.each(CASES.filter((entry) => entry.host))(
    '$name resolves inside the real <$root>',
    ({ use, host }) => {
      const seen: unknown[] = []
      render(host!(probe(use, seen)))
      expect(seen).toHaveLength(1)
      expect(seen[0]).toBeTruthy()
    }
  )
})
