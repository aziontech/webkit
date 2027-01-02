import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { type Component, h, nextTick, ref, type VNode } from 'vue'

import Command from '../components/overlay/command'
import ConfirmDialog from '../components/overlay/confirm-dialog/confirm-dialog.vue'
import Dialog from '../components/overlay/dialog'
import Drawer from '../components/overlay/drawer'
import ShortcutsDialog from '../components/overlay/shortcuts-dialog/shortcuts-dialog.vue'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const panel = (Root: typeof Dialog | typeof Drawer, description = '') => ({
  default: () =>
    h(Root.Content, null, () => [
      h(Root.Header, null, () =>
        h('div', [
          h(Root.Title, null, () => 'Edit rule'),
          description ? h(Root.Description, null, () => description) : null
        ])
      ),
      h(Root.Body, null, () => 'Body')
    ])
})

const OVERLAYS: [string, Component, Record<string, unknown>, Record<string, () => VNode>][] = [
  ['Dialog', Dialog, {}, panel(Dialog)],
  ['Drawer', Drawer, {}, panel(Drawer)],
  ['ConfirmDialog', ConfirmDialog, { title: 'Delete rule', confirmLabel: 'Delete' }, {}],
  ['Command', Command, {}, {}],
  ['ShortcutsDialog', ShortcutsDialog, {}, {}]
]

const mountBeside = (
  overlay: (typeof OVERLAYS)[number],
  mounted: { value: boolean },
  open: { value: boolean }
) => {
  const [, Root, props, slots] = overlay
  const { getByTestId } = render({
    setup: () => () =>
      h('div', { class: 'flex w-full gap-(--spacing-xl)' }, [
        h('article', { 'data-testid': 'page', class: 'min-w-0 flex-1' }, 'Page'),
        mounted.value
          ? h(
              Root,
              {
                ...props,
                open: open.value,
                'onUpdate:open': (value: boolean) => (open.value = value)
              },
              slots
            )
          : null
      ])
  })
  return () => getByTestId('page').getBoundingClientRect().width
}

afterEach(() => {
  document.body.style.overflow = ''
})

describe('an overlay opened by v-model takes no room in the page', () => {
  it.each(OVERLAYS)('%s keeps the page width before, during and after', async (...overlay) => {
    const mounted = ref(false)
    const open = ref(false)
    const width = mountBeside(overlay, mounted, open)
    const before = width()
    mounted.value = true
    await nextTick()
    expect(width()).toBe(before)
    open.value = true
    await wait(100)
    expect(document.querySelector('[role=dialog], [role=alertdialog]')).not.toBeNull()
    expect(width()).toBe(before)
    open.value = false
    await wait(600)
    expect(width()).toBe(before)
  })

  it.each([
    ['Dialog', Dialog],
    ['Drawer', Drawer]
  ])('%s with a trigger still shows it', (_name, Root) => {
    const { getByRole } = render(Root, {
      slots: { default: () => h(Root.Trigger, null, () => h('button', 'Open')) }
    })
    expect(getByRole('button', { name: 'Open' }).getBoundingClientRect().height).toBeGreaterThan(0)
  })
})

describe('the close button stays at the top end corner', () => {
  it.each([
    ['Dialog', Dialog],
    ['Drawer', Drawer]
  ])('%s, with one line and with a long description', async (_name, Root) => {
    const offsets: { top: number; end: number; height: number }[] = []
    for (const description of ['', 'What this rule does. '.repeat(20)]) {
      const { unmount } = render(Root, { props: { open: true }, slots: panel(Root, description) })
      await wait(500)
      const header = document.querySelector('[data-slot=panel-header]')!.getBoundingClientRect()
      const close = document
        .querySelector('[data-slot=panel-header] button')!
        .getBoundingClientRect()
      offsets.push({
        top: Math.round(close.top - header.top),
        end: Math.round(header.right - close.right),
        height: header.height
      })
      unmount()
      await nextTick()
    }
    const [one, long] = offsets as [(typeof offsets)[0], (typeof offsets)[0]]
    expect(long.height).toBeGreaterThan(one.height + 20)
    expect(long.top).toBe(one.top)
    expect(long.end).toBe(one.end)
    expect(Math.abs(long.top - long.end)).toBeLessThanOrEqual(4)
  })
})
