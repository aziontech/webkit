import '../../../test/reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { createSSRApp, defineComponent, h, nextTick, reactive, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory, createRouter } from 'vue-router'

import Default from '../../../../examples/docked-panel/default.vue'
import FullScreen from '../../../../examples/docked-panel/full-screen.vue'
import TwoPanels from '../../../../examples/docked-panel/two-panels.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import { withRouter } from '../../../test/test-router'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import AppLayout from '../app-layout/app-layout.vue'
import ConsoleLayout from '../console-layout/console-layout.vue'
import DockedPanel, { type DockedPanelSide, type DockedPanelSizes } from './docked-panel.vue'

interface PanelState {
  open: boolean
  pinned: boolean
  side: DockedPanelSide
  sizes: DockedPanelSizes
  minSizes?: DockedPanelSizes
  fullScreen: boolean
}

const panelState = (given: Partial<PanelState> = {}): PanelState =>
  reactive({
    open: false,
    pinned: false,
    side: 'end',
    sizes: {},
    fullScreen: false,
    ...given
  })

const navigation = [
  {
    id: 'home',
    label: 'Home',
    icon: 'az az-home',
    items: [
      { id: 'one', label: 'One', href: '/' },
      { id: 'two', label: 'Two', href: '/two' }
    ]
  }
]

const panelOf = (title: string, state: PanelState) =>
  h(
    DockedPanel,
    {
      title,
      'data-testid': title.toLowerCase(),
      ...state,
      'onUpdate:open': (value: boolean) => (state.open = value),
      'onUpdate:pinned': (value: boolean) => (state.pinned = value),
      'onUpdate:side': (value: DockedPanelSide) => (state.side = value),
      'onUpdate:sizes': (value: DockedPanelSizes) => (state.sizes = value),
      'onUpdate:fullScreen': (value: boolean) => (state.fullScreen = value)
    },
    {
      default: () => h('textarea', { 'aria-label': `${title} draft` }),
      'title-trailing': () => h('span', 'Preview'),
      'header-actions': () => h('button', { type: 'button' }, `New ${title}`)
    }
  )

const shell = (states: Record<string, PanelState>, props: Record<string, unknown> = {}) =>
  defineComponent({
    render: () =>
      h(
        ConsoleLayout,
        { navigation, ...props },
        {
          actions: () =>
            Object.entries(states).map(([title, state]) =>
              h(
                'button',
                { type: 'button', onClick: () => (state.open = !state.open) },
                `Toggle ${title}`
              )
            ),
          default: () => h('div', [h('h1', 'Page'), h('input', { 'aria-label': 'Page field' })]),
          'docked-panels': () => Object.entries(states).map(([t, state]) => panelOf(t, state))
        }
      )
  })

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  await nextTick()
}

const box = (el: Element) => el.getBoundingClientRect()

beforeEach(() => page.viewport(1440, 900))
afterEach(() => page.viewport(414, 896))

const mountShell = async (
  states: Record<string, PanelState>,
  props: Record<string, unknown> = {}
) => {
  const view = render(shell(states, props), { global: { stubs: { transition: false } } })
  await settle()
  return {
    ...view,
    button: (name: string) => view.getByRole('button', { name }),
    main: () => view.getByRole('main')
  }
}

describe('DockedPanel', () => {
  it('opens as a region named by its title, takes the focus and gives it back when it closes', async () => {
    const chat = panelState()
    const view = await mountShell({ Chat: chat })
    expect(view.queryByRole('region', { name: 'Chat' })).toBeNull()

    await userEvent.click(view.button('Toggle Chat'))
    const panel = view.getByRole('region', { name: 'Chat' })
    await waitFor(() => expect(document.activeElement).toBe(panel))
    expect(panel.querySelectorAll('h1, h2, h3')).toHaveLength(1)
    expect(chat.open).toBe(true)

    await userEvent.click(view.button('Close Chat'))
    expect(chat.open).toBe(false)
    await waitFor(() => expect(document.activeElement).toBe(view.button('Toggle Chat')))
    await waitFor(() => expect(panel).not.toBeVisible())
  })

  it('says its place in data attributes and reads in order with Tab', async () => {
    const chat = panelState({ open: true, pinned: true })
    const view = await mountShell({ Chat: chat })
    const panel = view.getByRole('region', { name: 'Chat' })
    expect(panel).toHaveAttribute('data-side', 'end')
    expect(panel).toHaveAttribute('data-pinned')
    expect(panel).not.toHaveAttribute('data-full-screen')
    expect(view.getByText('Preview')).toBeVisible()

    view.getByRole('separator', { name: 'Resize Chat' }).focus()
    const stops: string[] = []
    for (let stop = 0; stop < 6; stop += 1) {
      await userEvent.keyboard('{Tab}')
      const active = document.activeElement
      stops.push(active?.getAttribute('aria-label') ?? active?.textContent ?? '')
    }
    expect(stops).toEqual([
      'New Chat',
      'Move Chat to the bottom',
      'Unpin Chat',
      'Show Chat in full screen',
      'Close Chat',
      'Chat draft'
    ])
    await userEvent.click(view.button('Show Chat in full screen'))
    expect(panel).toHaveAttribute('data-full-screen')
  })

  it('leaves the focus alone when it is open from the start', async () => {
    const view = await mountShell({ Chat: panelState({ open: true, pinned: true }) })
    expect(view.getByRole('region', { name: 'Chat' })).toBeVisible()
    expect(document.activeElement).toBe(document.body)
  })

  it('floats over the page, and pushes it aside once pinned', async () => {
    const chat = panelState({ open: true })
    const view = await mountShell({ Chat: chat })
    const wide = box(view.main()).width
    const panel = view.getByRole('region', { name: 'Chat' })
    expect(box(panel).width).toBe(400)
    expect(box(panel).right).toBe(1440)
    expect(box(panel).height).toBe(900)

    await userEvent.click(view.button('Pin Chat'))
    expect(chat.pinned).toBe(true)
    expect(box(view.main()).right).toBeLessThanOrEqual(box(panel).left)
    expect(document.activeElement).toBe(view.button('Unpin Chat'))

    await userEvent.click(view.button('Unpin Chat'))
    expect(box(view.main()).width).toBe(wide)
  })

  it('moves to the bottom and back without mounting its content again', async () => {
    const chat = panelState({ open: true, pinned: true })
    const view = await mountShell({ Chat: chat })
    const draft = view.getByRole('textbox', { name: 'Chat draft' })
    await userEvent.fill(draft, 'Why 502?')

    await userEvent.click(view.button('Move Chat to the bottom'))
    const panel = view.getByRole('region', { name: 'Chat' })
    expect(chat.side).toBe('bottom')
    expect(box(panel).bottom).toBe(900)
    expect(box(panel).height).toBe(360)
    expect(box(view.main()).bottom).toBeLessThanOrEqual(box(panel).top)

    await userEvent.click(view.button('Show Chat in full screen'))
    expect(view.getByRole('dialog', { name: 'Chat' })).toHaveAttribute('aria-modal', 'true')
    expect(view.getByRole('textbox', { name: 'Chat draft' })).toBe(draft)
    expect(draft).toHaveValue('Why 502?')
  })

  it('covers the layout in full screen, keeps the rest out of reach, and Escape brings it back', async () => {
    const chat = panelState({ open: true, fullScreen: true })
    const view = await mountShell({ Chat: chat })
    const panel = view.getByRole('dialog', { name: 'Chat' })
    expect(box(panel).width).toBe(1440)
    expect(box(panel).height).toBe(900)
    expect(view.main().closest('[inert]')).not.toBeNull()
    expect(view.queryByRole('separator', { name: 'Resize Chat' })).toBeNull()
    expect(view.queryByRole('button', { name: 'Pin Chat' })).toBeNull()

    view.getByRole('textbox', { name: 'Chat draft' }).focus()
    await userEvent.keyboard('{Escape}')
    expect(chat).toMatchObject({ open: true, fullScreen: false })
    expect(view.main().closest('[inert]')).toBeNull()
  })

  it('Escape closes a floating panel and never a pinned one', async () => {
    const chat = panelState({ open: true, pinned: true })
    const view = await mountShell({ Chat: chat })
    const draft = view.getByRole('textbox', { name: 'Chat draft' })
    draft.focus()
    await userEvent.keyboard('{Escape}')
    expect(chat.open).toBe(true)

    chat.pinned = false
    await settle()
    view.getByRole('textbox', { name: 'Page field' }).focus()
    await userEvent.keyboard('{Escape}')
    expect(chat.open).toBe(true)
    draft.focus()
    await userEvent.keyboard('{Escape}')
    expect(chat.open).toBe(false)
  })

  it('slides a floating panel in and out, and moves a pinned one at once', async () => {
    const chat = panelState()
    await mountShell({ Chat: chat })
    chat.open = true
    await nextTick()
    const panel = document.querySelector<HTMLElement>('[data-slot="docked-panel"]')!
    expect(panel).toHaveClass('animate-slide-in-end', 'motion-reduce:animate-none')
    await waitFor(() => expect(panel).not.toHaveClass('animate-slide-in-end'))

    chat.open = false
    await nextTick()
    expect(panel).toHaveClass('animate-slide-out-end', 'motion-reduce:animate-none')
    expect(panel).toHaveAttribute('inert')
    await waitFor(() => expect(panel).not.toBeVisible())

    chat.pinned = true
    chat.open = true
    await nextTick()
    expect(panel).not.toHaveClass('animate-slide-in-end')
    expect(panel).toBeVisible()
    chat.open = false
    await nextTick()
    expect(panel).not.toBeVisible()
  })

  it('resizes by keyboard, by the menu of the separator and within what the page can give', async () => {
    const chat = panelState({ open: true, pinned: true })
    const view = await mountShell({ Chat: chat })
    const separator = view.getByRole('separator', { name: 'Resize Chat' })
    expect(separator).toHaveAttribute('aria-valuenow', '400')
    expect(separator).toHaveAttribute('aria-valuemin', '360')
    expect(separator).toHaveAttribute('aria-valuemax', '760')

    separator.focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(chat.sizes.end).toBe(424)
    await userEvent.keyboard('{End}')
    expect(chat.sizes.end).toBe(760)
    await userEvent.keyboard('{Home}')
    expect(chat.sizes.end).toBe(360)

    await userEvent.click(separator, { position: { x: 2, y: 300 } })
    await userEvent.click(await view.findByRole('menuitem', { name: /Wider/ }))
    expect(chat.sizes.end).toBe(408)
  })

  it('holds a stored size to the layout without overwriting it', async () => {
    await page.viewport(1100, 700)
    const chat = panelState({ open: true, sizes: { end: 700 } })
    const view = await mountShell({ Chat: chat })
    expect(box(view.getByRole('region', { name: 'Chat' })).width).toBe(540)
    expect(chat.sizes.end).toBe(700)
  })

  it('keeps one panel per side: the newest closes the other, which opens again as it was', async () => {
    const chat = panelState({ open: true, pinned: true })
    const events = panelState({ side: 'bottom' })
    const view = await mountShell({ Chat: chat, Events: events })
    await userEvent.fill(view.getByRole('textbox', { name: 'Chat draft' }), 'Draft')

    await userEvent.click(view.button('Toggle Events'))
    expect(chat.open && events.open).toBe(true)
    const side = view.getByRole('region', { name: 'Chat' })
    const bottom = view.getByRole('region', { name: 'Events' })
    expect(box(side).height).toBe(900)
    expect(box(bottom).right).toBeLessThanOrEqual(box(side).left)

    await userEvent.click(view.button('Unpin Chat'))
    expect(box(bottom).right).toBeLessThanOrEqual(box(side).left)

    await userEvent.click(view.button('Move Events to the side'))
    expect(events.open).toBe(true)
    expect(chat.open).toBe(false)

    chat.open = true
    await settle()
    expect(events.open).toBe(false)
    expect(view.getByRole('textbox', { name: 'Chat draft' })).toHaveValue('Draft')
  })

  it('hands the console over when another panel opens, so nothing stays out of reach', async () => {
    const chat = panelState({ open: true, fullScreen: true })
    const events = panelState({ side: 'bottom' })
    const view = await mountShell({ Chat: chat, Events: events })
    view.getByRole('textbox', { name: 'Chat draft' }).focus()
    events.open = true
    const bottom = await view.findByRole('region', { name: 'Events' })
    await waitFor(() => expect(document.activeElement).toBe(bottom))
    expect(chat).toMatchObject({ open: true, fullScreen: false })
    expect(bottom).not.toHaveAttribute('inert')
    expect(view.main().closest('[inert]')).toBeNull()
  })

  it('lets one panel at a time cover the console', async () => {
    const chat = panelState({ open: true, pinned: true, fullScreen: true })
    const events = panelState({ open: true, pinned: true, side: 'bottom' })
    const view = await mountShell({ Chat: chat, Events: events })
    chat.fullScreen = true
    await settle()
    events.fullScreen = true
    await settle()
    expect(chat.fullScreen).toBe(false)
    const dialog = view.getByRole('dialog', { name: 'Events' })
    expect(dialog).not.toHaveAttribute('inert')
    dialog.focus()
    await userEvent.keyboard('{Escape}')
    expect(events).toMatchObject({ open: true, fullScreen: false })
    expect(view.main().closest('[inert]')).toBeNull()
  })

  it('never gets smaller than its content asks for', async () => {
    const chat = panelState({
      open: true,
      pinned: true,
      side: 'bottom',
      sizes: { bottom: 240 },
      minSizes: { bottom: 440 }
    })
    const view = await mountShell({ Chat: chat })
    const panel = view.getByRole('region', { name: 'Chat' })
    const separator = view.getByRole('separator', { name: 'Resize Chat' })
    expect(box(panel).height).toBe(440)
    expect(chat.sizes.bottom).toBe(240)
    expect(separator).toHaveAttribute('aria-valuemin', '440')
    separator.focus()
    await userEvent.keyboard('{ArrowUp}{Home}')
    expect(chat.sizes.bottom).toBe(440)

    chat.minSizes = { bottom: 100, end: 420 }
    await settle()
    expect(separator).toHaveAttribute('aria-valuemin', '240')
    chat.minSizes = { bottom: 440 }
    await page.viewport(1440, 600)
    await waitFor(() => expect(box(panel).height).toBe(440))
    await page.viewport(1440, 420)
    await waitFor(() => expect(box(panel).height).toBe(420))
  })

  it.each([
    ['a width that is not a number', { sizes: { end: Number.NaN } }],
    ['a width written as text', { sizes: { end: '700' } }],
    ['no sizes', { sizes: null }],
    ['an unknown side', { side: 'top' }],
    ['no side', { side: null }]
  ])('reads a stored value of %s as the default', async (_name, stored) => {
    const chat = panelState({ open: true, pinned: true, ...(stored as object) })
    const view = await mountShell({ Chat: chat })
    const panel = view.getByRole('region', { name: 'Chat' })
    expect(box(panel).width).toBe(400)
    expect(box(panel).right).toBe(1440)
    expect(panel).toHaveAttribute('data-side', 'end')
    view.getByRole('separator', { name: 'Resize Chat' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(chat.sizes).toEqual({ end: 424 })
    await userEvent.click(view.button('Move Chat to the bottom'))
    expect(chat.side).toBe('bottom')
    expect(box(panel).height).toBe(360)
  })

  it('measures its own layout when a page nests another one', async () => {
    const chat = panelState({ open: true, pinned: true })
    const Shell = defineComponent({
      render: () =>
        h(
          ConsoleLayout,
          { navigation },
          {
            default: () =>
              h('div', { style: 'height: 300px; width: 480px' }, [
                h(AppLayout, { compactBelow: 600 }, { default: () => h('p', 'Nested') })
              ]),
            'docked-panels': () => panelOf('Chat', chat)
          }
        )
    })
    const view = render(Shell, { global: { stubs: { transition: false } } })
    await settle()
    const panel = await view.findByRole('region', { name: 'Chat' })
    expect(box(panel).height).toBe(900)
    expect(view.getByRole('separator', { name: 'Resize Chat' })).toHaveAttribute(
      'aria-valuemax',
      '760'
    )
    expect(view.container.querySelectorAll('[data-compact]')).toHaveLength(1)
  })

  it('tells its content the largest length the layout leaves at each side', async () => {
    await page.viewport(1280, 800)
    const events = panelState({ open: true, side: 'bottom' })
    let panel: InstanceType<typeof DockedPanel> | null = null
    const Shell = defineComponent({
      render: () =>
        h(
          ConsoleLayout,
          { navigation },
          {
            'docked-panels': () =>
              h(DockedPanel, {
                ref: (el) => {
                  panel = el as InstanceType<typeof DockedPanel> | null
                },
                title: 'Events',
                ...events
              })
          }
        )
    })
    const view = render(Shell)
    await settle()
    const layoutHeight = () =>
      view.container.querySelector('[data-testid="docked-panel"]')!.parentElement!.clientHeight
    expect(panel!.maxSize()).toBe(layoutHeight() - 200)
    await page.viewport(1280, 900)
    await waitFor(() => expect(panel!.maxSize()).toBe(layoutHeight() - 200))
    events.side = 'end'
    await settle()
    expect(panel!.maxSize()).toBe(720)
    await page.viewport(700, 900)
    await waitFor(() => expect(panel!.maxSize()).toBeNull())
  })

  it('collapses the navigation to its icon bar while a pinned panel leaves no room for it', async () => {
    await page.viewport(1280, 800)
    const chat = panelState({ open: true })
    const navigationOpen = ref(true)
    const view = await mountShell(
      { Chat: chat },
      {
        activityBar: true,
        navigationOpen: navigationOpen.value,
        'onUpdate:navigationOpen': (value: boolean) => (navigationOpen.value = value)
      }
    )
    const rail = () => view.container.querySelector('[data-testid="console-layout__navigation"]')
    const railState = () => rail()?.getAttribute('data-state')
    const before = railState()
    chat.pinned = true
    await settle()
    expect(railState()).not.toBe(before)
    expect(view.getByRole('navigation', { name: 'Sections' })).toBeVisible()
    expect(navigationOpen.value).toBe(true)
    chat.open = false
    await settle()
    expect(railState()).toBe(before)
  })

  it('mirrors in right-to-left', async () => {
    const chat = panelState({ open: true, pinned: true })
    const Shell = shell({ Chat: chat })
    const view = render({ render: () => h('div', { dir: 'rtl' }, [h(Shell)]) })
    await settle()
    const panel = view.getByRole('region', { name: 'Chat' })
    expect(box(panel).left).toBe(0)
    view.getByRole('separator', { name: 'Resize Chat' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(chat.sizes.end).toBe(424)
  })

  it.each(['pt-BR', 'es'])('names its controls in %s', async (locale) => {
    const chat = panelState({ open: true })
    const Shell = shell({ Chat: chat })
    const view = render({
      render: () => h(ConfigProvider, { locale, catalogs: LOCALES }, { default: () => h(Shell) })
    })
    await settle()
    const names = view
      .getAllByRole('button')
      .map((button) => button.getAttribute('aria-label') ?? '')
      .filter((name) => name.includes('Chat'))
    expect(names).toHaveLength(4)
    expect(names.join(' ')).not.toMatch(/\b(Close|Pin|Move|Show)\b/)
  })
  describe('and the page', () => {
    const routes = async (states: Record<string, PanelState>) => {
      const router = createRouter({
        history: createMemoryHistory(),
        routes: ['/', '/two'].map((path) => ({ path, component: { render: () => h('div') } }))
      })
      await router.push('/')
      const Shell = shell(states)
      const view = render(Shell, withRouter(router))
      await settle()
      return { router, view }
    }

    it('closes a floating panel when the page changes, and keeps a pinned one with its content', async () => {
      const chat = panelState({ open: true })
      const events = panelState({ open: true, pinned: true, side: 'bottom', fullScreen: true })
      const { router, view } = await routes({ Chat: chat, Events: events })
      const draft = view.getByRole('textbox', { name: 'Events draft', hidden: true })
      await userEvent.fill(draft, 'status:500')
      await router.push('/two')
      await settle()
      expect(chat.open).toBe(false)
      expect(events).toMatchObject({ open: true, fullScreen: false })
      expect(view.getByRole('textbox', { name: 'Events draft' })).toHaveValue('status:500')
    })
  })

  describe('below the desktop width', () => {
    it.each([390, 820])('is a drawer with no pin, move or resize at %i px', async (width) => {
      await page.viewport(width, 844)
      const chat = panelState({ pinned: true, side: 'bottom' })
      const view = await mountShell({ Chat: chat })
      await userEvent.click(view.button('Toggle Chat'))
      const drawer = await view.findByRole('dialog', { name: 'Chat' })
      expect(drawer).toHaveAttribute('aria-modal', 'true')
      for (const name of [
        'Pin Chat',
        'Unpin Chat',
        'Move Chat to the side',
        'Move Chat to the bottom'
      ])
        expect(view.queryByRole('button', { name })).toBeNull()
      expect(view.queryByRole('separator', { name: 'Resize Chat' })).toBeNull()
      const full = view.queryByRole('button', { name: 'Show Chat in full screen' })
      if (width < 640) {
        expect(full).toBeNull()
        return
      }
      await userEvent.click(full!)
      await waitFor(() => expect(box(drawer).width).toBe(width))
      await userEvent.keyboard('{Escape}')
      expect(chat).toMatchObject({ open: true, fullScreen: false })
    })

    it('does not open a stored pinned panel over the page', async () => {
      await page.viewport(390, 844)
      const chat = panelState({ open: true, pinned: true })
      const view = await mountShell({ Chat: chat })
      expect(chat.open).toBe(true)
      expect(view.queryByRole('dialog')).toBeNull()
      expect(view.queryByRole('textbox', { name: 'Chat draft' })).toBeNull()
    })

    it('closes a floating panel when the window becomes narrow', async () => {
      const chat = panelState({ open: true })
      await mountShell({ Chat: chat })
      await page.viewport(820, 900)
      await waitFor(() => expect(chat.open).toBe(false))
    })

    it('hides a pinned panel while the window is narrow and brings it back as it was', async () => {
      const chat = panelState({ open: true, pinned: true })
      const view = await mountShell({ Chat: chat })
      const draft = view.getByRole('textbox', { name: 'Chat draft' })
      await userEvent.fill(draft, 'Why 502?')
      await page.viewport(820, 900)
      await waitFor(() => expect(view.queryByRole('region', { name: 'Chat' })).toBeNull())
      expect(view.queryByRole('dialog')).toBeNull()
      await waitFor(() => expect(document.activeElement?.id).toMatch(/-content$/))
      expect(chat).toMatchObject({ open: true, pinned: true })

      await page.viewport(1440, 900)
      await waitFor(() => expect(view.getByRole('region', { name: 'Chat' })).toBeVisible())
      expect(view.getByRole('textbox', { name: 'Chat draft' })).toBe(draft)
      expect(draft).toHaveValue('Why 502?')
      expect(view.getByRole('region', { name: 'Chat' }).contains(document.activeElement)).toBe(
        false
      )
    })

    it('opens a hidden panel as a drawer with one press, and hides it again when the page changes', async () => {
      await page.viewport(820, 900)
      const router = createRouter({
        history: createMemoryHistory(),
        routes: ['/', '/two'].map((path) => ({ path, component: { render: () => h('div') } }))
      })
      await router.push('/')
      const chat = panelState({ open: true, pinned: true })
      const panel = ref<InstanceType<typeof DockedPanel> | null>(null)
      const Shell = defineComponent({
        render: () =>
          h(
            ConsoleLayout,
            { navigation },
            {
              actions: () =>
                h(
                  'button',
                  {
                    type: 'button',
                    'aria-expanded': panel.value?.shown() ?? false,
                    onClick: () => panel.value?.toggle()
                  },
                  'Toggle Chat'
                ),
              'docked-panels': () =>
                h(
                  DockedPanel,
                  {
                    ref: (el) => {
                      panel.value = el as InstanceType<typeof DockedPanel> | null
                    },
                    title: 'Chat',
                    ...chat,
                    'onUpdate:open': (value: boolean) => (chat.open = value)
                  },
                  { default: () => h('textarea', { 'aria-label': 'Chat draft' }) }
                )
            }
          )
      })
      const view = render(Shell, withRouter(router))
      await settle()
      const toggle = view.getByRole('button', { name: 'Toggle Chat' })
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      await userEvent.click(toggle)
      expect(await view.findByRole('dialog', { name: 'Chat' })).toBeVisible()
      expect(toggle).toHaveAttribute('aria-expanded', 'true')

      await router.push('/two')
      await waitFor(() => expect(view.queryByRole('dialog')).toBeNull())
      expect(chat.open).toBe(true)
      await page.viewport(1440, 900)
      await waitFor(() => expect(view.getByRole('region', { name: 'Chat' })).toBeVisible())
      await userEvent.click(view.getByRole('button', { name: 'Toggle Chat' }))
      expect(chat.open).toBe(false)
    })

    it('gives the side to the panel the reader opens while another is hidden there', async () => {
      await page.viewport(820, 900)
      const chat = panelState({ open: true, pinned: true })
      const notes = panelState({ pinned: true })
      const view = await mountShell({ Chat: chat, Notes: notes })
      await userEvent.click(view.button('Toggle Notes'))
      expect(await view.findByRole('dialog', { name: 'Notes' })).toBeVisible()
      await page.viewport(1440, 900)
      await waitFor(() => expect(view.getByRole('region', { name: 'Notes' })).toBeVisible())
      expect(view.queryByRole('region', { name: 'Chat' })).toBeNull()
      expect(chat.open).toBe(false)
    })

    it('keeps the content of the drawer while it is closed and when the window grows', async () => {
      await page.viewport(820, 900)
      const chat = panelState()
      const view = await mountShell({ Chat: chat })
      await userEvent.click(view.button('Toggle Chat'))
      const drawer = await view.findByRole('dialog', { name: 'Chat' })
      const draft = view.getByRole('textbox', { name: 'Chat draft' })
      expect(drawer.contains(draft)).toBe(true)
      await waitFor(() => expect(draft).toHaveFocus())
      await userEvent.fill(draft, 'Why 502?')
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(view.queryByRole('dialog')).toBeNull())
      expect(view.queryByRole('textbox', { name: 'Chat draft' })).toBeNull()

      await userEvent.click(view.button('Toggle Chat'))
      await view.findByRole('dialog', { name: 'Chat' })
      expect(view.getByRole('textbox', { name: 'Chat draft' })).toBe(draft)
      expect(draft).toHaveValue('Why 502?')

      await page.viewport(1440, 900)
      const region = await view.findByRole('region', { name: 'Chat' })
      await waitFor(() => expect(region.contains(draft)).toBe(true))
      expect(draft).toHaveValue('Why 502?')
    })
  })

  describe('examples', () => {
    it.each([
      ['Default', Default],
      ['FullScreen', FullScreen],
      ['TwoPanels', TwoPanels]
    ])('%s has no accessibility violations', async (_name, example) => {
      const { container } = render(example)
      await settle()
      await expectNoA11yViolations(container)
    })

    it('renders on the server without the panel, whose place needs a measured layout', async () => {
      const html = await renderToString(createSSRApp(TwoPanels))
      expect(html).toContain('edge-shop')
      expect(html).not.toContain('data-slot="docked-panel"')
    })

    it('shows as a drawer without a layout around it', async () => {
      const chat = panelState({ open: true })
      const view = render({ render: () => panelOf('Chat', chat) })
      expect(await view.findByRole('dialog', { name: 'Chat' })).toBeVisible()
    })
  })
})
