import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, nextTick, ref } from 'vue'
import { compileTemplate, parse } from 'vue/compiler-sfc'
import { renderToString } from 'vue/server-renderer'

import ClientRouting from '../../../../examples/sidebar-menu/client-routing.vue'
import CondensedExample from '../../../../examples/sidebar-menu/condensed.vue'
import SidebarMenuDefault from '../../../../examples/sidebar-menu/default.vue'
import DisabledExample from '../../../../examples/sidebar-menu/disabled.vue'
import DrillExample from '../../../../examples/sidebar-menu/drill.vue'
import WithBackLink from '../../../../examples/sidebar-menu/with-back-link.vue'
import WithFilter from '../../../../examples/sidebar-menu/with-filter.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeDisclosurePattern } from '../../../test/patterns'
import Sidebar from '../../layout/sidebar/sidebar.vue'
import SidebarMenu, {
  SidebarMenuBack,
  SidebarMenuGroup,
  type SidebarMenuGroupNode,
  SidebarMenuItem,
  type SidebarMenuNode,
  SidebarMenuSub,
  SidebarMenuSubContent,
  SidebarMenuSubTrigger
} from './index'
import SidebarMenuFilter from './sidebar-menu-filter/sidebar-menu-filter.vue'
import menuGroupSource from './sidebar-menu-group/sidebar-menu-group.vue?raw'

const COMPONENTS = {
  SidebarMenu,
  SidebarMenuBack,
  SidebarMenuGroup,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubContent,
  SidebarMenuSubTrigger
}

const composed = (
  props: Record<string, unknown> = {},
  options: { inlineOpen?: boolean; disabled?: boolean } = {}
) =>
  defineComponent({
    components: COMPONENTS,
    setup: () => ({
      props,
      inlineOpen: options.inlineOpen ?? false,
      disabled: options.disabled ?? false
    }),
    template: `
      <SidebarMenu v-bind="props" aria-label="Console navigation">
        <SidebarMenuBack />
        <SidebarMenuGroup label="User agents">
          <SidebarMenuItem label="End User" icon="az az-user" href="/end-user" />
          <SidebarMenuItem label="Web Browser" href="/web-browser" />
        </SidebarMenuGroup>
        <SidebarMenuGroup label="Azion platform">
          <SidebarMenuSub :default-open="inlineOpen">
            <SidebarMenuSubTrigger label="Getting started" type="inline" />
            <SidebarMenuSubContent>
              <SidebarMenuItem label="Installation" href="/docs/install" />
            </SidebarMenuSubContent>
          </SidebarMenuSub>
          <SidebarMenuSub>
            <SidebarMenuSubTrigger
              label="Settings"
              type="drill"
              href="/settings"
              :disabled="disabled"
            />
            <SidebarMenuSubContent>
              <SidebarMenuGroup label="Account">
                <SidebarMenuItem label="General" href="/settings/general" />
              </SidebarMenuGroup>
            </SidebarMenuSubContent>
          </SidebarMenuSub>
        </SidebarMenuGroup>
      </SidebarMenu>
    `
  })

const GROUPS: SidebarMenuGroupNode[] = [
  {
    label: 'User agents',
    items: [
      { id: 'end-user', label: 'End User', icon: 'az az-user', href: '/end-user' },
      { id: 'web-browser', label: 'Web Browser', href: '/web-browser' }
    ]
  },
  {
    label: 'Azion platform',
    items: [
      {
        id: 'settings',
        label: 'Settings',
        type: 'drill',
        href: '/settings',
        children: [{ id: 'general', label: 'General', href: '/settings/general' }]
      },
      { id: 'blocked', label: 'Blocked', href: '/blocked', disabled: true }
    ]
  }
]

const restored = (options: { enterOnMount?: boolean } = {}) =>
  defineComponent({
    components: COMPONENTS,
    setup: () => ({ groups: GROUPS, enterOnMount: options.enterOnMount ?? false }),
    template: `
      <SidebarMenu
        :groups="groups"
        :path="['settings']"
        :enter-on-mount="enterOnMount"
        aria-label="Console navigation"
      >
        <SidebarMenuBack />
      </SidebarMenu>
    `
  })

const NESTED: SidebarMenuGroupNode[] = [
  {
    items: [
      {
        id: 'settings',
        label: 'Settings',
        type: 'drill',
        href: '/settings',
        groups: [
          {
            items: [
              {
                id: 'security',
                label: 'Security',
                type: 'drill',
                href: '/settings/security',
                children: [{ id: 'tokens', label: 'Tokens', href: '/settings/tokens' }]
              }
            ]
          }
        ]
      }
    ]
  }
]

const nested = (backProps = '', props: Record<string, unknown> = {}) =>
  defineComponent({
    components: COMPONENTS,
    setup: () => ({ groups: NESTED, props }),
    template: `
      <SidebarMenu v-bind="props" :groups="groups" aria-label="Console navigation">
        <SidebarMenuBack ${backProps} />
      </SidebarMenu>
    `
  })

const arrow = (view: ReturnType<typeof render>, label: string) =>
  view.getByRole('button', { name: `Open ${label} menu` })

const crumbs = (view: ReturnType<typeof render>) =>
  view.queryAllByTestId('sidebar-menu-back__crumb').map((el) => el.textContent?.trim() ?? '')

const crumb = (view: ReturnType<typeof render>, label: string) => {
  const found = view
    .getAllByTestId('sidebar-menu-back__crumb')
    .find((el) => el.textContent?.trim() === label)
  if (!found) throw new Error(`no crumb ${label}`)
  return found
}

const currentLevel = (view: ReturnType<typeof render>) =>
  view.getByTestId('sidebar-menu-back__current').textContent?.trim()

const arrowOfKind = (view: ReturnType<typeof render>, type: string) => {
  const row = view
    .getAllByTestId('sidebar-menu-sub-trigger')
    .find((el) => el.getAttribute('data-type') === type)
  const el = row?.querySelector('[data-testid="sidebar-menu-sub-trigger__chevron"]')
  if (!(el instanceof globalThis.HTMLElement)) throw new Error(`no ${type} arrow rendered`)
  return el
}

describe('SidebarMenu', () => {
  describe('composition, drill stack and data mode', () => {
    it('attaches every sub-component to the compound root for dot-notation', () => {
      expect(SidebarMenu).toBeDefined()
      expect(SidebarMenu?.Group).toBe(SidebarMenuGroup)
      expect(SidebarMenu?.Item).toBe(SidebarMenuItem)
      expect(SidebarMenu?.Sub).toBe(SidebarMenuSub)
      expect(SidebarMenu?.SubTrigger).toBe(SidebarMenuSubTrigger)
      expect(SidebarMenu?.SubContent).toBe(SidebarMenuSubContent)
      expect(SidebarMenu?.Back).toBe(SidebarMenuBack)
    })

    it('renders the navigation region with the fallback testid and its accessible name', () => {
      const view = render(composed())

      const root = view.getByTestId('sidebar-menu')
      expect(root.getAttribute('role')).toBe('navigation')
      expect(root.getAttribute('aria-label')).toBe('Console navigation')
    })

    it('lets a consumer override data-testid', () => {
      const view = render(composed({ 'data-testid': 'console-menu' }))

      expect(view.getByTestId('console-menu')).toBeTruthy()
      expect(view.queryByTestId('sidebar-menu')).toBeNull()
    })

    it('lets the host own the landmark by suppressing the role', () => {
      const view = render(composed({ role: 'presentation' }))

      expect(view.getByTestId('sidebar-menu').getAttribute('role')).toBe('presentation')
    })

    it('drops its accessible name when the host owns the landmark', async () => {
      const view = render(composed({ role: 'presentation' }))

      expect(view.getByTestId('sidebar-menu').getAttribute('aria-label')).toBeNull()
      await expectNoA11yViolations(view.container)
    })

    it('renders nothing with neither groups nor composed content', () => {
      const view = render(SidebarMenu)

      expect(view.queryByTestId('sidebar-menu')).toBeNull()
    })

    it('serves its groups as live markup, never inside an inert <template>', () => {
      const { descriptor } = parse(menuGroupSource, { filename: 'menu-group.vue' })
      const { code, errors } = compileTemplate({
        source: descriptor.template?.content ?? '',
        filename: 'menu-group.vue',
        id: 'menu-group',
        ssr: true,
        ssrCssVars: []
      })

      expect(errors).toEqual([])
      expect(code).toContain('<section')
      expect(code).not.toContain('<template>')
    })

    it('renders the data-driven tree through the same sub-components', () => {
      const view = render(SidebarMenu, { props: { groups: GROUPS } })

      expect(view.getAllByTestId('sidebar-menu-group')).toHaveLength(2)
      expect(view.getByRole('link', { name: 'End User' })).toBeTruthy()
      expect(view.getByRole('link', { name: 'Web Browser' })).toBeTruthy()
      expect(view.getByTestId('sidebar-menu-sub-trigger').getAttribute('data-type')).toBe('drill')
    })

    it('marks the activeKey node as the current page', () => {
      const view = render(SidebarMenu, { props: { groups: GROUPS, activeKey: 'end-user' } })

      expect(view.getByRole('link', { name: 'End User' }).getAttribute('aria-current')).toBe('page')
      expect(
        view.getByRole('link', { name: 'Web Browser' }).getAttribute('aria-current')
      ).toBeNull()
    })

    it('moves the current page when activeKey changes', async () => {
      const view = render(SidebarMenu, { props: { groups: GROUPS, activeKey: 'end-user' } })

      await view.rerender({ groups: GROUPS, activeKey: 'web-browser' })

      expect(view.getByRole('link', { name: 'End User' }).getAttribute('aria-current')).toBeNull()
      expect(view.getByRole('link', { name: 'Web Browser' }).getAttribute('aria-current')).toBe(
        'page'
      )
    })

    it('shows the new rows when the groups are replaced under the same labels', async () => {
      const view = render(SidebarMenu, { props: { groups: GROUPS } })
      const renamed = GROUPS.map((group) => ({
        ...group,
        items: group.items.map((item) => ({ ...item, label: `${item.label} v2` }))
      }))

      await view.rerender({ groups: renamed })

      expect(view.getByRole('link', { name: 'End User v2' })).toBeTruthy()
      expect(view.queryByRole('link', { name: 'End User' })).toBeNull()
    })

    it('emits navigate with the DOM event first and the activated node second', async () => {
      const events: Array<[globalThis.MouseEvent, SidebarMenuNode]> = []
      const view = render(SidebarMenu, {
        props: {
          groups: GROUPS,
          onNavigate: (event: globalThis.MouseEvent, node: SidebarMenuNode) =>
            events.push([event, node])
        }
      })

      await fireEvent.click(view.getByRole('link', { name: 'End User' }))

      expect(events).toHaveLength(1)
      expect(events[0][0]).toBeInstanceOf(globalThis.MouseEvent)
      expect(events[0][1].id).toBe('end-user')
    })

    it('routes client-side from href rows: navigate hands the href to the router and moves the selection', async () => {
      const view = render(ClientRouting)
      const functions = view.getByRole('link', { name: 'Functions' })

      expect(functions.getAttribute('href')).toBe('/functions')
      expect(view.getByRole('link', { name: 'Applications' }).getAttribute('aria-current')).toBe(
        'page'
      )

      await fireEvent.click(functions)

      expect(view.getByTestId('client-routing-path').textContent).toContain('/functions')
      expect(functions.getAttribute('aria-current')).toBe('page')
    })

    it('a linked drill row follows its link and opens its level from the label', async () => {
      const events: SidebarMenuNode[] = []
      const paths: string[][] = []
      const view = render(SidebarMenu, {
        props: {
          groups: GROUPS,
          onNavigate: (_event: globalThis.MouseEvent, node: SidebarMenuNode) => events.push(node),
          'onUpdate:path': (value: string[]) => paths.push(value)
        }
      })

      const link = view.getByRole('link', { name: 'Settings' })
      expect(link.getAttribute('href')).toBe('/settings')

      await fireEvent.click(link)

      expect(events.map((node) => node.id)).toEqual(['settings'])
      expect(paths).toEqual([['settings']])
      await waitFor(() => expect(view.getByRole('link', { name: 'General' })).toBeTruthy())
    })

    it('a click that opens a new tab leaves the menu where it is', async () => {
      const paths: string[][] = []
      const view = render(SidebarMenu, {
        props: {
          groups: GROUPS,
          onNavigate: (event: globalThis.MouseEvent) => event.preventDefault(),
          'onUpdate:path': (value: string[]) => paths.push(value)
        }
      })

      const link = view.getByRole('link', { name: 'Settings' })
      await fireEvent.click(link, { ctrlKey: true })
      await fireEvent.click(link, { metaKey: true })

      expect(paths).toEqual([])
    })

    it('the drill arrow opens the level without navigating', async () => {
      const events: SidebarMenuNode[] = []
      const paths: string[][] = []
      const view = render(SidebarMenu, {
        props: {
          groups: GROUPS,
          onNavigate: (_event: globalThis.MouseEvent, node: SidebarMenuNode) => events.push(node),
          'onUpdate:path': (value: string[]) => paths.push(value)
        }
      })

      await userEvent.click(arrow(view, 'Settings'))

      await waitFor(() => expect(paths[0]).toEqual(['settings']))
      expect(events).toEqual([])
      await waitFor(() => expect(view.getByRole('link', { name: 'General' })).toBeTruthy())
    })

    it('a link-less condensed row reveals its children from the WHOLE row and emits no navigate', async () => {
      const events: SidebarMenuNode[] = []
      const view = render(SidebarMenu, {
        props: {
          groups: [
            {
              items: [
                {
                  id: 'getting-started',
                  label: 'Getting started',
                  children: [{ id: 'install', label: 'Installation', href: '/docs/install' }]
                }
              ]
            }
          ] satisfies SidebarMenuGroupNode[],
          onNavigate: (_event: globalThis.MouseEvent, node: SidebarMenuNode) => events.push(node)
        }
      })

      const row = view.getByRole('button', { name: 'Getting started' })
      expect(row.getAttribute('aria-expanded')).toBe('false')

      await fireEvent.click(row)

      await waitFor(() => expect(row.getAttribute('aria-expanded')).toBe('true'))
      expect(view.getByRole('link', { name: 'Installation' })).toBeTruthy()
      expect(events).toEqual([])
    })

    it('a linked inline row opens from its link and closes from its arrow', async () => {
      const events: SidebarMenuNode[] = []
      const view = render(SidebarMenu, {
        props: {
          groups: [
            {
              items: [
                {
                  id: 'getting-started',
                  label: 'Getting started',
                  href: '/docs/getting-started',
                  children: [{ id: 'install', label: 'Installation', href: '/docs/install' }]
                }
              ]
            }
          ] satisfies SidebarMenuGroupNode[],
          onNavigate: (_event: globalThis.MouseEvent, node: SidebarMenuNode) => events.push(node)
        }
      })

      const link = view.getByRole('link', { name: 'Getting started' })
      expect(link.getAttribute('href')).toBe('/docs/getting-started')
      expect(link.hasAttribute('aria-expanded')).toBe(false)

      await userEvent.click(arrowOfKind(view, 'inline'))
      await waitFor(() => expect(view.getByRole('link', { name: 'Installation' })).toBeTruthy())
      expect(events).toEqual([])

      await fireEvent.click(link)
      expect(events.map((node) => node.id)).toEqual(['getting-started'])
      expect(view.getByRole('link', { name: 'Installation' })).toBeTruthy()

      await userEvent.click(arrowOfKind(view, 'inline'))
      await waitFor(() => expect(view.queryByRole('link', { name: 'Installation' })).toBeNull())
      await fireEvent.click(link)
      await waitFor(() => expect(view.getByRole('link', { name: 'Installation' })).toBeTruthy())
    })

    it('marks a label in another language with lang on the label element only', () => {
      const view = render(SidebarMenu, {
        props: {
          groups: [
            {
              items: [
                { id: 'brand', label: 'Brand', href: '/brand', lang: 'en' },
                { id: 'inicio', label: 'Início', href: '/' },
                {
                  id: 'content',
                  label: 'Content',
                  href: '/content',
                  lang: 'en',
                  type: 'drill',
                  children: [{ id: 'voice', label: 'Voice', href: '/content/voice' }]
                },
                {
                  id: 'guias',
                  label: 'Guias',
                  children: [{ id: 'install', label: 'Instalação', href: '/install' }]
                }
              ]
            }
          ] satisfies SidebarMenuGroupNode[]
        }
      })

      const [brand, inicio] = view.getAllByTestId('sidebar-menu-item')
      expect(
        brand.querySelector('[data-testid="sidebar-menu-item__label"]')?.getAttribute('lang')
      ).toBe('en')
      expect(brand.querySelector('a')?.hasAttribute('lang')).toBe(false)
      expect(
        inicio.querySelector('[data-testid="sidebar-menu-item__label"]')?.hasAttribute('lang')
      ).toBe(false)

      const [content, guias] = view.getAllByTestId('sidebar-menu-sub-trigger')
      expect(
        content
          .querySelector('[data-testid="sidebar-menu-sub-trigger__label"]')
          ?.getAttribute('lang')
      ).toBe('en')
      expect(
        content
          .querySelector('[data-testid="sidebar-menu-sub-trigger__chevron"]')
          ?.hasAttribute('lang')
      ).toBe(false)
      expect(
        guias.querySelector('[data-testid="sidebar-menu-sub-trigger__label"]')?.hasAttribute('lang')
      ).toBe(false)
    })

    it('renders a drill trigger icon and withholds one from an inline trigger', () => {
      const view = render(SidebarMenu, {
        props: {
          groups: [
            {
              items: [
                {
                  id: 'settings',
                  label: 'Settings',
                  icon: 'az az-settings',
                  type: 'drill',
                  children: [{ id: 'general', label: 'General', href: '/settings/general' }]
                },
                {
                  id: 'getting-started',
                  label: 'Getting started',
                  icon: 'az az-book',
                  children: [{ id: 'install', label: 'Installation', href: '/docs/install' }]
                }
              ]
            }
          ] satisfies SidebarMenuGroupNode[]
        }
      })

      const [drill, inline] = view.getAllByTestId('sidebar-menu-sub-trigger')
      expect(drill.querySelector('[data-testid="sidebar-menu-sub-trigger__icon"] i')).toBeTruthy()
      expect(inline.querySelector('[data-testid="sidebar-menu-sub-trigger__icon"]')).toBeNull()
    })

    it('renders a group title as static text that names the section and never folds it', () => {
      const view = render(composed())

      expect(view.queryByRole('button', { name: 'User agents' })).toBeNull()

      const group = view.getAllByTestId('sidebar-menu-group')[0]
      expect(group.hasAttribute('data-state')).toBe(false)
      expect(view.queryByTestId('sidebar-menu-group__toggle')).toBeNull()

      const label = view.getAllByTestId('sidebar-menu-group__label')[0]
      expect(label.textContent?.trim()).toBe('User agents')
      expect(group.getAttribute('aria-labelledby')).toBe(label.id)
      expect(view.getByRole('region', { name: 'User agents' })).toBe(group)

      expect(view.getByRole('link', { name: 'End User' })).toBeTruthy()
    })

    it('a link-less condensed row expands in place, wiring aria-expanded and aria-controls on the row', async () => {
      const view = render(composed())

      const trigger = view.getByRole('button', { name: 'Getting started' })
      expect(trigger.getAttribute('data-testid')).toBe('sidebar-menu-sub-trigger__control')
      expect(
        trigger.closest('[data-testid="sidebar-menu-sub-trigger"]')?.getAttribute('data-type')
      ).toBe('inline')
      expect(trigger.getAttribute('aria-expanded')).toBe('false')

      const arrowButton = arrowOfKind(view, 'inline')
      expect(arrowButton.getAttribute('tabindex')).toBe('-1')
      expect(arrowButton.getAttribute('aria-hidden')).toBe('true')
      expect(arrowButton.hasAttribute('aria-expanded')).toBe(false)
      expect(view.queryByRole('link', { name: 'Installation' })).toBeNull()

      await userEvent.click(trigger)

      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'))
      const content = view.getByRole('list', { name: 'Getting started' })
      expect(trigger.getAttribute('aria-controls')).toBe(content.id)
      expect(content.getAttribute('data-type')).toBe('inline')
      expect(content.getAttribute('data-level')).toBe('0')
      expect(view.getByRole('link', { name: 'Installation' })).toBeTruthy()
    })

    it('ArrowRight expands and ArrowLeft collapses a condensed sub', async () => {
      const view = render(composed())
      const trigger = view.getByRole('button', { name: 'Getting started' })

      trigger.focus()
      await fireEvent.keyDown(trigger, { key: 'ArrowRight' })
      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'))

      await fireEvent.keyDown(trigger, { key: 'ArrowLeft' })
      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'))
    })

    const inlineSub = (open: { value?: boolean; events: boolean[] }) =>
      defineComponent({
        components: COMPONENTS,
        setup: () => ({ open }),
        template: `
        <SidebarMenu aria-label="Console navigation">
          <SidebarMenuGroup label="Azion platform">
            <SidebarMenuSub
              v-if="open.value === undefined"
              @update:open="(value) => open.events.push(value)"
            >
              <SidebarMenuSubTrigger label="Getting started" type="inline" />
              <SidebarMenuSubContent>
                <SidebarMenuItem label="Installation" href="/docs/install" />
              </SidebarMenuSubContent>
            </SidebarMenuSub>
            <SidebarMenuSub
              v-else
              v-model:open="open.value"
              @update:open="(value) => open.events.push(value)"
            >
              <SidebarMenuSubTrigger label="Getting started" type="inline" />
              <SidebarMenuSubContent>
                <SidebarMenuItem label="Installation" href="/docs/install" />
              </SidebarMenuSubContent>
            </SidebarMenuSub>
          </SidebarMenuGroup>
        </SidebarMenu>
      `
      })

    it('an inline sub with only an update:open listener stays uncontrolled and reports each toggle', async () => {
      const state = ref<{ value?: boolean; events: boolean[] }>({ events: [] })
      const view = render(inlineSub(state.value))
      const trigger = view.getByRole('button', { name: 'Getting started' })
      expect(trigger.getAttribute('aria-expanded')).toBe('false')

      await userEvent.click(trigger)
      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'))
      await userEvent.click(trigger)
      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'))

      expect(state.value.events).toEqual([true, false])
    })

    it('v-model:open drives an inline sub and receives its toggles', async () => {
      const state = ref<{ value?: boolean; events: boolean[] }>({ value: true, events: [] })
      const view = render(inlineSub(state.value))
      const trigger = view.getByRole('button', { name: 'Getting started' })
      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'))

      await userEvent.click(trigger)
      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'))
      expect(state.value.value).toBe(false)
      expect(state.value.events).toEqual([false])

      state.value.value = true
      await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'))
    })

    it('renders no Back button at the root level', () => {
      const view = render(composed())

      expect(view.queryByTestId('sidebar-menu-back')).toBeNull()
    })

    it('a drill trigger pushes a level, focuses Back, and pops back to the trigger', async () => {
      const paths: string[][] = []
      const view = render(composed({ 'onUpdate:path': (value: string[]) => paths.push(value) }))

      expect(view.getByRole('link', { name: 'Settings' }).hasAttribute('aria-expanded')).toBe(false)
      const open = arrow(view, 'Settings')
      expect(open.hasAttribute('aria-expanded')).toBe(false)

      await userEvent.click(open)

      await waitFor(() => expect(paths).toHaveLength(1))
      expect(paths[0]).toHaveLength(1)

      const back = await waitFor(() => view.getByTestId('sidebar-menu-back'))
      expect(back.tagName).toBe('NAV')
      expect(back.getAttribute('aria-label')).toBe('Menu path')
      expect(crumbs(view)).toEqual(['Menu'])
      expect(currentLevel(view)).toBe('Settings')
      const root = crumb(view, 'Menu')
      await waitFor(() => expect(document.activeElement).toBe(root))

      const level = view.getByRole('group', { name: 'Settings' })
      expect(level.getAttribute('data-type')).toBe('drill')
      expect(level.getAttribute('data-state')).toBe('open')
      expect(view.getByRole('link', { name: 'General' })).toBeTruthy()

      const levelGroup = view.getByRole('region', { name: 'Account' })
      expect(level.contains(levelGroup)).toBe(true)
      expect(levelGroup.hasAttribute('aria-hidden')).toBe(false)
      expect(levelGroup.hasAttribute('inert')).toBe(false)

      for (const group of view.getAllByTestId('sidebar-menu-group')) {
        if (level.contains(group)) continue
        expect(group.getAttribute('aria-hidden')).toBe('true')
        expect(group.hasAttribute('inert')).toBe(true)
      }

      await userEvent.click(root)

      await waitFor(() => expect(paths[1]).toEqual([]))
      await waitFor(() => expect(view.queryByTestId('sidebar-menu-back')).toBeNull())
      await waitFor(() => expect(document.activeElement).toBe(open))
      expect(view.getAllByTestId('sidebar-menu-group')[0].hasAttribute('inert')).toBe(false)
    })

    it('the data-driven drill stack carries the node ids', async () => {
      const paths: string[][] = []
      const view = render(SidebarMenu, {
        props: { groups: GROUPS, 'onUpdate:path': (value: string[]) => paths.push(value) }
      })

      await userEvent.click(arrow(view, 'Settings'))

      await waitFor(() => expect(paths[0]).toEqual(['settings']))
    })

    it('a stack supplied through v-model:path names its level and offers Back', async () => {
      const view = render(restored())

      await waitFor(() => view.getByTestId('sidebar-menu-back'))
      expect(crumbs(view)).toEqual(['Menu'])
      expect(currentLevel(view)).toBe('Settings')
      expect(view.getByRole('group', { name: 'Settings' })).toBeTruthy()
      expect(view.getByRole('link', { name: 'General' })).toBeTruthy()
    })

    it('the trail lists every level above the current one, and a crumb returns to its level', async () => {
      const view = render(nested())

      await userEvent.click(arrow(view, 'Settings'))
      await waitFor(() => expect(currentLevel(view)).toBe('Settings'))
      expect(crumbs(view)).toEqual(['Menu'])
      expect(view.queryByTestId('sidebar-menu-back__title')).toBeNull()
      expect(view.getByTestId('sidebar-menu-back__current').getAttribute('aria-current')).toBe(
        'location'
      )

      await userEvent.click(await waitFor(() => arrow(view, 'Security')))
      await waitFor(() => expect(crumbs(view)).toEqual(['Menu', 'Settings']))
      expect(currentLevel(view)).toBe('Security')
      await waitFor(() => expect(document.activeElement).toBe(crumb(view, 'Settings')))

      await userEvent.click(crumb(view, 'Settings'))
      await waitFor(() => expect(currentLevel(view)).toBe('Settings'))
      expect(crumbs(view)).toEqual(['Menu'])
    })

    it('a trail wider than its level stays on one line, shows its last crumbs and fades the start', async () => {
      const style = document.createElement('style')
      style.textContent =
        '[data-testid="sidebar-menu-back"] ol { display: flex; overflow-x: auto; width: 96px }' +
        '[data-testid="sidebar-menu-back"] li { flex-shrink: 0; white-space: nowrap }'
      document.head.append(style)
      try {
        const view = render(nested('label="A long menu root"'))

        await userEvent.click(arrow(view, 'Settings'))
        await userEvent.click(await waitFor(() => arrow(view, 'Security')))
        await waitFor(() => expect(currentLevel(view)).toBe('Security'))

        const list = view.getByTestId('sidebar-menu-back').querySelector('ol')
        if (!list) throw new Error('no trail list')
        await waitFor(() => {
          expect(list.scrollWidth).toBeGreaterThan(list.clientWidth)
          expect(list.scrollLeft + list.clientWidth).toBeGreaterThanOrEqual(list.scrollWidth - 1)
          expect(list.style.getPropertyValue('--sidebar-menu-back-fade-left')).not.toBe('0px')
          expect(list.style.getPropertyValue('--sidebar-menu-back-fade-right')).toBe('0px')
        })
      } finally {
        style.remove()
      }
    })

    it('the root crumb leaves every level at once and refocuses the row that opened the first', async () => {
      const paths: string[][] = []
      const view = render(nested('', { 'onUpdate:path': (value: string[]) => paths.push(value) }))

      await userEvent.click(arrow(view, 'Settings'))
      await userEvent.click(await waitFor(() => arrow(view, 'Security')))
      await waitFor(() => expect(crumbs(view)).toEqual(['Menu', 'Settings']))

      await userEvent.click(crumb(view, 'Menu'))

      await waitFor(() => expect(paths[paths.length - 1]).toEqual([]))
      await waitFor(() => expect(view.queryByTestId('sidebar-menu-back')).toBeNull())
      await waitFor(() => expect(document.activeElement).toBe(arrow(view, 'Settings')))
    })

    it('label names the menu root, the first crumb', async () => {
      const view = render(nested('label="app"'))

      await userEvent.click(arrow(view, 'Settings'))

      await waitFor(() => expect(crumbs(view)).toEqual(['app']))
    })

    it('with an href, Back is a link at the root level that names its page', async () => {
      const view = render(WithBackLink)

      const back = view.getByTestId('sidebar-menu-back')
      expect(back.tagName).toBe('A')
      expect(back.getAttribute('href')).toBe('/docs')
      expect(back.hasAttribute('type')).toBe(false)
      expect(back.hasAttribute('aria-current')).toBe(false)
      expect(back.hasAttribute('aria-label')).toBe(false)
      expect(view.getByRole('link', { name: 'Back to Documentation' })).toBe(back)
      expect(back.getAttribute('data-slot')).toBe('sidebar-menu-back')
      await expectNoA11yViolations(view.container)
    })

    it('an unsafe href never makes Back a link: it keeps the trail', async () => {
      const view = render(nested('href="javascript:alert(1)" label="Documentation"'))
      expect(view.queryByTestId('sidebar-menu-back')).toBeNull()
      await fireEvent.click(view.getByText('Settings'))
      const back = await waitFor(() => view.getByTestId('sidebar-menu-back'))
      expect(back.tagName).toBe('NAV')
      expect(view.container.querySelector('[href^="javascript"]')).toBeNull()
    })

    it('a link Back is reached by Tab and followed with Enter, without leaving a level', async () => {
      const clicks = vi.fn()
      const paths: string[][] = []
      const view = render(
        defineComponent({
          components: COMPONENTS,
          setup: () => ({ clicks, onPath: (value: string[]) => paths.push(value) }),
          template: `
            <SidebarMenu aria-label="Docs navigation" @update:path="onPath">
              <SidebarMenuBack href="/docs" label="Documentation" data-testid="docs-back" @click="clicks" />
              <SidebarMenuGroup label="Components">
                <SidebarMenuItem label="Button" href="/docs/components/button" />
              </SidebarMenuGroup>
            </SidebarMenu>
          `
        })
      )

      await userEvent.tab()
      const back = view.getByTestId('docs-back')
      expect(document.activeElement).toBe(back)
      expect(back.getAttribute('data-testid')).toBe('docs-back')

      await userEvent.keyboard('{Enter}')
      expect(clicks).toHaveBeenCalledTimes(1)
      expect(clicks.mock.calls[0][0]).toBeInstanceOf(MouseEvent)
      expect(paths).toEqual([])
    })

    it('a link Back moves into a drilled level and follows its link instead of popping', async () => {
      const paths: string[][] = []
      const view = render(
        nested('href="/docs" label="Documentation"', {
          'onUpdate:path': (value: string[]) => paths.push(value)
        })
      )

      expect(view.getByRole('link', { name: 'Back to Documentation' })).toBeTruthy()

      await userEvent.click(arrow(view, 'Settings'))
      const level = await waitFor(() => view.getByRole('group', { name: 'Settings' }))
      const back = await waitFor(() => {
        const el = view.getByTestId('sidebar-menu-back')
        expect(level.contains(el)).toBe(true)
        return el
      })
      expect(back.tagName).toBe('A')
      expect(view.getAllByTestId('sidebar-menu-back')).toHaveLength(1)
      const pushed = paths.length

      await userEvent.click(back)
      await nextTick()
      expect(paths).toHaveLength(pushed)
      expect(view.getByRole('group', { name: 'Settings' })).toBeTruthy()
    })

    it('a link Back is in the served markup; the button is not', async () => {
      const link = await renderToString(createSSRApp(WithBackLink))
      expect(link).toMatch(
        /<a[^>]*href="\/docs"[^>]*data-slot="sidebar-menu-back"|<a[^>]*data-slot="sidebar-menu-back"[^>]*href="\/docs"/
      )
      expect(link).toContain('Back to Documentation')

      const button = await renderToString(createSSRApp(DrillExample))
      expect(button).not.toContain('data-slot="sidebar-menu-back"')
    })

    it('a restored stack arrives in the push motion when enterOnMount is set', async () => {
      const view = render(restored({ enterOnMount: true }))

      const level = await waitFor(() => view.getByTestId('sidebar-menu-sub-content'))
      expect(level.getAttribute('data-motion')).toBe('push')
    })

    it('a restored stack renders in place by default', async () => {
      const view = render(restored())

      const level = await waitFor(() => view.getByTestId('sidebar-menu-sub-content'))
      expect(level.getAttribute('data-motion')).toBe('none')
    })

    it('an empty stack arrives in the pop motion when enterOnMount is set', async () => {
      const view = render(SidebarMenu, { props: { groups: GROUPS, enterOnMount: true } })

      await nextTick()
      for (const group of view.getAllByTestId('sidebar-menu-group')) {
        expect(group.getAttribute('data-motion')).toBe('pop')
      }
    })

    it('an empty stack renders in place by default', async () => {
      const view = render(SidebarMenu, { props: { groups: GROUPS } })

      await nextTick()
      for (const group of view.getAllByTestId('sidebar-menu-group')) {
        expect(group.getAttribute('data-motion')).toBe('none')
      }
    })

    it.each([
      ['with an href', '/settings'],
      ['without an href', '']
    ])('a drill row opened from the icon rail takes focus back on pop: %s', async (_name, href) => {
      const view = render(
        defineComponent({
          components: { ...COMPONENTS, Sidebar },
          setup: () => ({
            open: ref(false),
            groups: [
              {
                items: [
                  {
                    id: 'settings',
                    label: 'Settings',
                    icon: 'az az-settings',
                    type: 'drill',
                    href,
                    children: [{ id: 'general', label: 'General', href: '/settings/general' }]
                  }
                ]
              }
            ],
            stay: (event: globalThis.MouseEvent) => event.preventDefault()
          }),
          template: `
            <Sidebar v-model:open="open" collapsible="icon" aria-label="Console">
              <SidebarMenu :groups="groups" role="presentation" @navigate="stay">
                <SidebarMenuBack />
              </SidebarMenu>
            </Sidebar>
          `
        })
      )
      const row = () => view.getByTestId('sidebar-menu-sub-trigger')
      await waitFor(() => expect(within(row()).queryByRole('button', { name: /menu/ })).toBeNull())

      await userEvent.click(within(row()).getByRole(href ? 'link' : 'button', { name: 'Settings' }))
      await waitFor(() => expect(currentLevel(view)).toBe('Settings'))
      await waitFor(() => expect(view.getByTestId('sidebar').hasAttribute('data-rail')).toBe(false))
      await fireEvent.keyDown(view.getByTestId('sidebar-menu-back'), { key: 'Escape' })

      await waitFor(() => expect(row().contains(document.activeElement)).toBe(true))
    })

    it('a stack supplied through v-model:path restores focus to its trigger on pop', async () => {
      const view = render(restored())

      await userEvent.click(await waitFor(() => crumb(view, 'Menu')))

      await waitFor(() => expect(globalThis.document.activeElement).toBe(arrow(view, 'Settings')))
    })

    it('pop() leaves the current level the way Back does, for a host with its own way back', async () => {
      const path = ref(['settings'])
      const view = render(
        defineComponent({
          components: COMPONENTS,
          setup: () => ({ groups: GROUPS, path, menu: ref<{ pop: () => void } | null>(null) }),
          template: `
          <button type="button" @click="menu?.pop()">Leave level</button>
          <SidebarMenu ref="menu" v-model:path="path" :groups="groups" aria-label="Console navigation" />
        `
        })
      )

      await waitFor(() => view.getByRole('group', { name: 'Settings' }))
      await userEvent.click(view.getByRole('button', { name: 'Leave level' }))

      await waitFor(() => expect(path.value).toEqual([]))
      await waitFor(() => expect(globalThis.document.activeElement).toBe(arrow(view, 'Settings')))
    })

    it('Escape pops one drill level', async () => {
      const paths: string[][] = []
      const view = render(composed({ 'onUpdate:path': (value: string[]) => paths.push(value) }))

      await userEvent.click(arrow(view, 'Settings'))
      await waitFor(() => expect(paths).toHaveLength(1))

      await fireEvent.keyDown(view.getByTestId('sidebar-menu-back'), { key: 'Escape' })

      await waitFor(() => expect(paths[1]).toEqual([]))
    })

    it('a disabled row is out of the tab order and emits no navigate', async () => {
      const events: Array<[globalThis.MouseEvent, SidebarMenuNode]> = []
      const view = render(SidebarMenu, {
        props: {
          groups: GROUPS,
          onNavigate: (event: globalThis.MouseEvent, node: SidebarMenuNode) =>
            events.push([event, node])
        }
      })

      const blocked = view.getByRole('button', { name: 'Blocked' })
      expect(blocked.hasAttribute('disabled')).toBe(true)
      expect(blocked.getAttribute('aria-disabled')).toBe('true')

      await fireEvent.click(blocked)

      expect(events).toEqual([])
    })

    it('a disabled drill trigger pushes nothing', async () => {
      const paths: string[][] = []
      const view = render(
        composed({ 'onUpdate:path': (value: string[]) => paths.push(value) }, { disabled: true })
      )

      expect(view.queryByRole('link', { name: 'Settings' })).toBeNull()
      const settings = view.getByTestId('sidebar-menu-sub-trigger__reference')
      expect(settings.getAttribute('data-disabled')).toBe('')
      expect(settings.getAttribute('aria-disabled')).toBe('true')
      expect(settings.hasAttribute('href')).toBe(false)
      expect(settings.getAttribute('tabindex')).toBe('-1')

      const open = arrow(view, 'Settings')
      expect(open.hasAttribute('disabled')).toBe(true)

      await fireEvent.click(settings)
      await fireEvent.keyDown(settings, { key: 'ArrowRight' })
      await fireEvent.click(open)

      expect(paths).toEqual([])
      expect(view.queryByTestId('sidebar-menu-back')).toBeNull()
    })

    it('has no axe violations composed, with an inline sub expanded', async () => {
      const view = render(composed({}, { inlineOpen: true }))

      await expectNoA11yViolations(view.container)
    })

    it('has no axe violations in data-driven mode', async () => {
      const view = render(SidebarMenu, { props: { groups: GROUPS, activeKey: 'end-user' } })

      await expectNoA11yViolations(view.container)
    })
  })

  describe('SidebarMenuGroup slot presence', () => {
    it('follows a v-if label slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { getByTestId, queryByTestId } = render({
        components: COMPONENTS,
        setup: () => ({ shown }),
        template: `
        <SidebarMenu aria-label="Console navigation">
          <SidebarMenuGroup aria-label="Fallback name">
            <template v-if="shown" #label><span data-testid="probe">User agents</span></template>
            <SidebarMenuItem label="End User" href="/end-user" />
          </SidebarMenuGroup>
        </SidebarMenu>
      `
      })
      const group = getByTestId('sidebar-menu-group')
      expect(queryByTestId('sidebar-menu-group__label')).toBeNull()
      expect(group.getAttribute('aria-label')).toBe('Fallback name')

      shown.value = true
      await nextTick()
      const label = getByTestId('sidebar-menu-group__label')
      expect(queryByTestId('probe')).not.toBeNull()
      expect(group.getAttribute('aria-labelledby')).toBe(label.id)
      expect(group.hasAttribute('aria-label')).toBe(false)

      shown.value = false
      await nextTick()
      expect(queryByTestId('sidebar-menu-group__label')).toBeNull()
      expect(queryByTestId('probe')).toBeNull()
      expect(group.hasAttribute('aria-labelledby')).toBe(false)
      expect(group.getAttribute('aria-label')).toBe('Fallback name')
    })
  })

  describe('audit fixes', () => {
    it('says a new-tab link opens a new tab, in its name and with the external glyph', () => {
      const view = render(
        defineComponent({
          components: { SidebarMenuItem },
          template: `
          <ul>
            <SidebarMenuItem label="Docs" href="https://example.com/docs" target="_blank" />
            <SidebarMenuItem label="Status" href="https://example.com/status" target="_blank" tag-value="New" />
            <SidebarMenuItem label="Home" href="https://example.com" />
          </ul>`
        })
      )
      const [docsItem, statusItem, homeItem] = view.getAllByTestId('sidebar-menu-item')
      const linkOf = (item: HTMLElement | undefined) => item!.querySelector('a') as HTMLElement
      const text = (item: HTMLElement | undefined) =>
        linkOf(item).textContent!.replace(/\s+/g, ' ').trim()
      expect(linkOf(docsItem).getAttribute('rel')).toBe('noopener noreferrer')
      expect(text(docsItem)).toBe('Docs (opens in a new tab)')
      expect(
        docsItem!.querySelector('[data-testid="sidebar-menu-item__new-tab"]')!.classList
      ).toContain('sr-only')
      expect(docsItem!.querySelector('[data-testid="sidebar-menu-item__external"]')).not.toBeNull()
      expect(text(statusItem)).toMatch(/^Status.*New \(opens in a new tab\)$/)
      expect(statusItem!.querySelector('[data-testid="sidebar-menu-item__external"]')).toBeNull()
      expect(text(homeItem)).toBe('Home')
      expect(homeItem!.querySelector('[data-testid="sidebar-menu-item__new-tab"]')).toBeNull()
    })

    it('puts the active, disabled and icon state on the interactive element as data attributes', () => {
      const view = render(
        defineComponent({
          components: { SidebarMenuItem },
          template: `
          <ul>
            <SidebarMenuItem label="Home" href="https://example.com" icon="az az-home" active />
            <SidebarMenuItem label="Billing" disabled />
          </ul>`
        })
      )
      const [home, billing] = view.getAllByTestId('sidebar-menu-item')
      const link = home!.querySelector('a') as HTMLElement
      expect(link.hasAttribute('data-active')).toBe(true)
      expect(link.hasAttribute('data-icon')).toBe(true)
      expect(link.hasAttribute('data-disabled')).toBe(false)
      const button = billing!.querySelector('button') as HTMLElement
      expect(button.hasAttribute('data-disabled')).toBe(true)
      expect(button.hasAttribute('data-active')).toBe(false)
    })

    it('emits click on a sub-trigger with the event and its label and href', async () => {
      const calls: unknown[][] = []
      const { getByTestId } = render(
        defineComponent({
          components: COMPONENTS,
          setup: () => ({ onClick: (...args: unknown[]) => calls.push(args) }),
          template: `
          <SidebarMenu aria-label="Docs">
            <SidebarMenuGroup>
              <SidebarMenuSub>
                <SidebarMenuSubTrigger label="Guides" type="inline" href="/guides" @click="onClick" />
                <SidebarMenuSubContent><SidebarMenuItem label="Intro" /></SidebarMenuSubContent>
              </SidebarMenuSub>
            </SidebarMenuGroup>
          </SidebarMenu>
        `
        })
      )
      await fireEvent.click(getByTestId('sidebar-menu-sub-trigger__reference'))
      expect(calls).toHaveLength(1)
      expect(calls[0]?.[0]).toBeInstanceOf(MouseEvent)
      expect(calls[0]?.[1]).toEqual({ label: 'Guides', href: '/guides' })
    })

    it('still emits update:path and update:openKeys through defineModel', async () => {
      const openKeys = ref<string[]>([])
      const { getByTestId } = render(
        defineComponent({
          components: { SidebarMenu },
          setup: () => ({
            openKeys,
            groups: [
              {
                items: [
                  { id: 'guides', label: 'Guides', children: [{ id: 'intro', label: 'Intro' }] }
                ]
              }
            ]
          }),
          template: `<SidebarMenu v-model:open-keys="openKeys" :groups="groups" />`
        })
      )
      await fireEvent.click(getByTestId('sidebar-menu-sub-trigger__control'))
      await waitFor(() => expect(openKeys.value).toContain('guides'))
    })

    it('opens every defaultOpen section when open-keys is bound', async () => {
      const openKeys = ref<string[]>([])
      const { getAllByTestId } = render(
        defineComponent({
          components: { SidebarMenu },
          setup: () => ({
            openKeys,
            groups: [
              {
                items: [
                  {
                    id: 'get-started',
                    label: 'Get started',
                    defaultOpen: true,
                    children: [{ id: 'first-deploy', label: 'First deploy' }]
                  }
                ]
              },
              {
                items: [
                  {
                    id: 'agent-setup',
                    label: 'Agent setup',
                    defaultOpen: true,
                    children: [{ id: 'claude-code', label: 'Claude Code' }]
                  }
                ]
              }
            ]
          }),
          template: `<SidebarMenu v-model:open-keys="openKeys" :groups="groups" />`
        })
      )
      await waitFor(() => expect(openKeys.value).toEqual(['get-started', 'agent-setup']))
      for (const sub of getAllByTestId('sidebar-menu-sub')) {
        expect(sub.getAttribute('data-state')).toBe('open')
      }
    })
  })

  it('renders the Condensed example with inline triggers, the first one open', () => {
    const { getAllByTestId } = render(CondensedExample)
    const triggers = getAllByTestId('sidebar-menu-sub-trigger')

    expect(triggers.map((trigger) => trigger.getAttribute('data-type'))).toEqual([
      'inline',
      'inline',
      'inline'
    ])
    expect(triggers.map((trigger) => trigger.getAttribute('data-state'))).toEqual([
      'open',
      'closed',
      'closed'
    ])
  })

  it('renders the Drill example with a drill trigger', () => {
    const { getByTestId } = render(DrillExample)
    expect(getByTestId('sidebar-menu-sub-trigger').getAttribute('data-type')).toBe('drill')
  })

  it('renders the Disabled example with a disabled row and a disabled trigger beside an enabled row', () => {
    const { getAllByTestId, getByTestId } = render(DisabledExample)
    const rowOf = (label: string) =>
      getAllByTestId('sidebar-menu-item').find((row) => row.textContent?.includes(label))
    const trigger = getByTestId('sidebar-menu-sub-trigger')

    expect(rowOf('Applications')?.hasAttribute('data-disabled')).toBe(false)
    expect(rowOf('Real-Time Purge')?.hasAttribute('data-disabled')).toBe(true)
    expect(trigger.hasAttribute('data-disabled')).toBe(true)
    expect(trigger.getAttribute('data-state')).toBe('closed')
  })

  it('gives the drill example trigger an icon, so its label lines up with the icon rows', () => {
    const { getByTestId } = render(DrillExample)
    expect(getByTestId('sidebar-menu-sub-trigger__icon').querySelector('.az-settings')).toBeTruthy()
  })

  describe('shape warning', () => {
    const shapeWarnings = (spy: ReturnType<typeof vi.spyOn>) =>
      spy.mock.calls
        .map((call: unknown[]) => String(call[0]))
        .filter((message: string) => message.includes('<SidebarMenu>'))

    const FLATTENED: SidebarMenuGroupNode[] = [
      {
        label: 'Product UI',
        items: [
          { id: 'start', label: 'Get started', href: '/product-ui' },
          { id: 'components', label: 'Components', href: '/components' }
        ]
      },
      {
        label: 'Actions',
        items: [{ id: 'button', label: 'Button', href: '/components/button' }]
      }
    ]

    const DRILLED: SidebarMenuGroupNode[] = [
      {
        label: 'Product UI',
        items: [
          { id: 'start', label: 'Get started', href: '/product-ui' },
          {
            id: 'components',
            label: 'Components',
            href: '/components',
            type: 'drill',
            groups: [
              { items: [{ id: 'components-overview', label: 'Overview', href: '/components' }] },
              {
                label: 'Actions',
                items: [{ id: 'button', label: 'Button', href: '/components/button' }]
              }
            ]
          }
        ]
      }
    ]

    it('warns once in development when a group lists the children of another group’s row', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const view = render(SidebarMenu, { props: { groups: FLATTENED, ariaLabel: 'Docs' } })
        await nextTick()
        const [message, ...rest] = shapeWarnings(warn)
        expect(rest).toEqual([])
        expect(message).toContain('"Actions"')
        expect(message).toContain('"Components" (/components)')
        expect(message).toContain('azion-ui-navigation-levels')
        await view.rerender({ groups: [...FLATTENED] })
        await nextTick()
        expect(shapeWarnings(warn)).toHaveLength(1)
      } finally {
        warn.mockRestore()
      }
    })

    it('stays silent when the children live in the row’s drill level', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        render(SidebarMenu, { props: { groups: DRILLED, ariaLabel: 'Docs' } })
        await nextTick()
        expect(shapeWarnings(warn)).toEqual([])
      } finally {
        warn.mockRestore()
      }
    })

    it('warns about a third level', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        render(SidebarMenu, { props: { groups: NESTED, ariaLabel: 'Docs' } })
        await nextTick()
        expect(shapeWarnings(warn)).toEqual([
          expect.stringContaining('"Security" owns children on level 2')
        ])
      } finally {
        warn.mockRestore()
      }
    })
  })

  describe('SidebarMenuFilter', () => {
    const field = () =>
      waitFor(() => {
        const input = document.querySelector<HTMLInputElement>(
          '[data-testid="sidebar-menu-filter__input"]'
        )
        if (!input) throw new Error('no filter field yet')
        return input
      })
    const rows = (container: Element) =>
      [
        ...container.querySelectorAll<HTMLElement>(
          '[data-slot="sidebar-menu-sub-content"][data-state="open"] li a'
        )
      ].map((row) => row.textContent?.trim())
    const current = (container: Element) =>
      container
        .querySelector('[data-slot="sidebar-menu-sub-content"][data-state="open"]')
        ?.getAttribute('aria-label')

    it('renders on a level with more than 20 rows, named by the level', async () => {
      const { container } = render(WithFilter)
      const input = await field()
      expect(input.getAttribute('aria-label')).toBe('Filter Components')
      expect(input.getAttribute('placeholder')).toBe('Filter…')
      expect(container.querySelector('[data-slot="sidebar-menu-filter"]')).not.toBeNull()
      await expectNoA11yViolations(container)
    })

    it('keeps the Back trail above it, also while it holds a query', async () => {
      const { container } = render(WithFilter)
      const input = await field()
      const trail = () => container.querySelector('[data-slot="sidebar-menu-back"]')
      expect(trail()?.textContent).toContain('Components')
      await userEvent.type(input, 'tab')
      expect(trail()).not.toBeNull()
      const crumb = container.querySelector<HTMLElement>(
        '[data-testid="sidebar-menu-back__crumb"]'
      )!
      await userEvent.click(crumb)
      await waitFor(() => expect(current(container)).toBeUndefined())
    })

    it('searches the whole tree when the scope is Everywhere', async () => {
      const { container } = render(WithFilter)
      const input = await field()
      await userEvent.type(input, 'tab')
      const scope = await waitFor(() => {
        const group = container.querySelector<HTMLElement>(
          '[data-testid="sidebar-menu-filter__scope"]'
        )
        if (!group) throw new Error('no scope switch yet')
        return group
      })
      expect(scope.getAttribute('aria-label')).toBe('Search scope')
      const options = [...scope.querySelectorAll<HTMLElement>('button')]
      expect(
        options.map((option) => option.textContent?.replace(/[\u2068\u2069]/g, '').trim())
      ).toEqual(['In Components · 2', 'Everywhere · 4'])
      await userEvent.click(options[1])
      await waitFor(() =>
        expect(rows(container)).toEqual(['Table', 'Tabs', 'View Table', 'Tables'])
      )
      const open = container.querySelector(
        '[data-slot="sidebar-menu-sub-content"][data-state="open"]'
      )
      expect(open?.textContent).toContain('Blocks')
      expect(open?.textContent).toContain('Patterns')
      await expectNoA11yViolations(container)
      await userEvent.clear(input)
      await userEvent.type(input, 'zzz')
      await waitFor(() => expect(rows(container)).toEqual([]))
    })

    it('narrows the rows as you type and says when nothing matches', async () => {
      const { container } = render(WithFilter)
      const input = await field()
      await userEvent.type(input, 'tab')
      await waitFor(() => expect(rows(container)).toEqual(['Table', 'Tabs']))
      await userEvent.clear(input)
      await userEvent.type(input, 'zzz')
      await waitFor(() => expect(rows(container)).toEqual([]))
      expect(container.querySelector('[data-slot="list-state"]')?.textContent).toMatch(/\S/)
    })

    it('clears on Escape and keeps the level', async () => {
      const { container } = render(WithFilter)
      const input = await field()
      await userEvent.type(input, 'tab')
      await userEvent.keyboard('{Escape}')
      expect(input.value).toBe('')
      await waitFor(() => expect(rows(container).length).toBe(26))
      expect(current(container)).toBe('Components')
      await userEvent.keyboard('{ArrowLeft}')
      expect(current(container)).toBe('Components')
    })

    it('moves to the first row on ArrowDown and opens the first match on Enter', async () => {
      const { container } = render(WithFilter)
      const input = await field()
      input.focus()
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement?.textContent?.trim()).toBe('Accordion')
      input.focus()
      await userEvent.type(input, 'tooltip')
      const first = container.querySelector<HTMLAnchorElement>(
        '[data-slot="sidebar-menu-sub-content"][data-state="open"] li a'
      )
      const onClick = vi.fn((event: Event) => event.preventDefault())
      first?.addEventListener('click', onClick)
      await userEvent.keyboard('{Enter}')
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('jumps to another level of the parent from the picker', async () => {
      const { container } = render(WithFilter)
      await field()
      await userEvent.click(
        document.querySelector<HTMLElement>('[data-testid="sidebar-menu-filter__picker"]')!
      )
      const blocks = await waitFor(() => {
        const item = [...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]')].find(
          (row) => row.textContent?.includes('Blocks')
        )
        if (!item) throw new Error('no picker row yet')
        return item
      })
      await userEvent.click(blocks)
      await waitFor(() => expect(current(container)).toBe('Blocks'))
      expect(document.querySelector('[data-testid="sidebar-menu-filter__input"]')).toBeNull()
    })

    it('follows its threshold and placeholder, with no picker for a lone level', async () => {
      const view = render(
        defineComponent({
          components: { SidebarMenu, SidebarMenuBack, SidebarMenuFilter },
          setup: () => ({
            path: ref(['short']),
            groups: [
              {
                items: [
                  {
                    id: 'short',
                    label: 'Short',
                    type: 'drill',
                    groups: [
                      {
                        items: ['One', 'Two', 'Three'].map((label) => ({
                          id: label,
                          label,
                          href: `/${label}`
                        }))
                      }
                    ]
                  }
                ]
              }
            ]
          }),
          template: `
            <SidebarMenu v-model:path="path" :groups="groups" aria-label="Docs">
              <SidebarMenuBack />
              <SidebarMenuFilter :threshold="2" placeholder="Find a page" data-testid="finder" />
            </SidebarMenu>`
        })
      )
      const input = await waitFor(() => {
        const el = view.container.querySelector<HTMLInputElement>('[data-testid="finder__input"]')
        if (!el) throw new Error('no field yet')
        return el
      })
      expect(input.placeholder).toBe('Find a page')
      expect(view.container.querySelector('[data-testid="finder"]')).not.toBeNull()
      expect(view.container.querySelector('[data-testid="finder__picker"]')).toBeNull()
    })
  })

  describe('data-slot extension point', () => {
    it('marks its root with data-slot="sidebar-menu"', () => {
      const { container } = render(SidebarMenuDefault)
      expect(container.querySelector('[data-slot="sidebar-menu"]')).not.toBeNull()
    })
  })
})

describeDisclosurePattern(CondensedExample)
