<script setup lang="ts">
  import { createReusableTemplate } from '@vueuse/core'
  import {
    computed,
    provide,
    proxyRefs,
    ref,
    shallowRef,
    useAttrs,
    useId,
    type VNodeArrayChildren,
    watch
  } from 'vue'

  import {
    type AppNavGroup,
    type AppNavItem,
    navLeaves,
    navSections,
    useAppNavigation
  } from '../../../composables/use-app-navigation'
  import { useAppNavigationMenu } from '../../../composables/use-app-navigation-menu'
  import { useRouterLinks } from '../../../composables/use-router-links'
  import { useShortcuts } from '../../../composables/use-shortcuts'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import { hasRenderedContent } from '../../../utils/rendered-content'
  import SearchTrigger from '../../action/search-trigger/search-trigger.vue'
  import Brand from '../../content/brand/brand.vue'
  import type { BreadcrumbItemData } from '../../navigation/breadcrumb/breadcrumb.vue'
  import type { DropdownMenuItemValue } from '../../navigation/dropdown-menu/injection-key'
  import type { SidebarMenuNode } from '../../navigation/sidebar-menu/injection-key'
  import SidebarMenu from '../../navigation/sidebar-menu/sidebar-menu.vue'
  import SidebarMenuBack from '../../navigation/sidebar-menu/sidebar-menu-back/sidebar-menu-back.vue'
  import ShortcutsDialog from '../../overlay/shortcuts-dialog/shortcuts-dialog.vue'
  import AppHeader from '../app-header/app-header.vue'
  import AppHeaderBrand from '../app-header/app-header-brand.vue'
  import AppHeaderCenter from '../app-header/app-header-center.vue'
  import AppHeaderEnd from '../app-header/app-header-end.vue'
  import AppHeaderStart from '../app-header/app-header-start.vue'
  import AppLayout from '../app-layout/app-layout.vue'
  import Sidebar, { type SidebarCollapsible } from '../sidebar/sidebar.vue'
  import { useConsoleLayoutNavAudit } from './composables/use-console-layout-nav-audit'
  import { useConsoleLayoutRouteFocus } from './composables/use-console-layout-route-focus'
  import {
    ConsoleLayoutInjectionKey,
    type ConsoleLayoutTrail,
    ConsoleLayoutTrailsInjectionKey
  } from './injection-key'
  import { dev } from './lib/dev'
  import { createLayoutContext } from './lib/layout-context'
  import { revealActive } from './lib/reveal-active'
  import ConsoleLayoutAccountRow from './parts/console-layout-account-row.vue'
  import ConsoleLayoutActivityBar, {
    type ConsoleLayoutActivity
  } from './parts/console-layout-activity-bar.vue'
  import ConsoleLayoutHeaderStart from './parts/console-layout-header-start.vue'
  import ConsoleLayoutPalette from './parts/console-layout-palette.vue'

  defineOptions({
    name: 'ConsoleLayout',
    inheritAttrs: false
  })

  export type { BreadcrumbItemData }

  /** One row of the console navigation; an in-app `href` is followed with the app's router. */
  export type ConsoleLayoutNavItem = AppNavItem

  /** A titled section of the console navigation. */
  export type ConsoleLayoutNavGroup = AppNavGroup

  /** The signed-in account. */
  export type ConsoleLayoutAccount = {
    /** Display name, shown in the rail and used for the avatar initials. */
    name: string
    /** Email, shown under the name in the account menu. */
    email?: string
    /** Avatar image URL. */
    src?: string
  }

  export interface ConsoleLayoutProps {
    /** The navigation tree: groups of rows, each with an id, a label and an `href`. */
    navigation?: ConsoleLayoutNavGroup[]
    /** Id of the current row. Empty matches the current route against each row's `href`. */
    activeKey?: string
    /** The trail shown in the header on wide layouts; the last one is the current page. */
    breadcrumbs?: BreadcrumbItemData[]
    /** Where the brand mark links. */
    home?: string
    /** The signed-in account, shown at the foot of the rail (or of the activity bar); the header never shows it. */
    account?: ConsoleLayoutAccount
    /** Accessible name of the navigation landmark. Empty uses the locale catalog (`Main navigation`). */
    ariaLabel?: string
    /** Placeholder of the palette's input. Empty uses the locale catalog (`Search pages and commands`). */
    searchPlaceholder?: string
    /** Title of the tools region (help, notifications). Empty uses the AppLayout catalog (`Help`). */
    toolsLabel?: string
    /** How the rail collapses on wide layouts: out of the layout (offcanvas) or down to an icon rail (icon). */
    navigationCollapsible?: SidebarCollapsible
    /** Shows the navigation as two bars, both at the layout's full height beside the content: an icon bar that never collapses, with the symbol, one button per group (its `id`, `label` and `icon`) and the account, and the sidebar with the open group's labelled groups (its own rows, then its `groups`), which collapses. */
    activityBar?: boolean
  }

  const props = withDefaults(defineProps<ConsoleLayoutProps>(), {
    navigation: () => [],
    activeKey: '',
    breadcrumbs: () => [],
    home: '/',
    account: undefined,
    ariaLabel: '',
    searchPlaceholder: '',
    toolsLabel: '',
    navigationCollapsible: 'offcanvas',
    activityBar: false
  })

  const emit = defineEmits<{
    /** A navigation row or a palette page was chosen; the layout then follows its `href`. */
    navigate: [event: globalThis.MouseEvent | globalThis.KeyboardEvent, item: ConsoleLayoutNavItem]
    /** A palette item from the `search` slot was chosen. */
    'search-select': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: string | number
    ]
    /** An option of the `account-menu` slot was chosen, by pointer or keyboard. */
    'account-select': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
  }>()

  /** Whether the search palette is open. Use with `v-model:search-open`. */
  const searchOpen = defineModel<boolean>('searchOpen', { default: false })

  /** Whether the tools region is open. Use with `v-model:tools-open`. */
  const toolsOpen = defineModel<boolean>('toolsOpen', { default: false })

  /** Whether the navigation rail is shown on wide layouts; false collapses it. Use with `v-model:navigation-open`. */
  const navigationOpen = defineModel<boolean>('navigationOpen', { default: true })

  /** Key of the group the activity panel shows. Empty follows the group of the current row. Use with `v-model:activity-key`. */
  const activityKey = defineModel<string>('activityKey', { default: '' })

  const slots = defineSlots<{
    /** The page body, rendered inside the layout's main landmark. */
    default(): unknown
    /** The app's header actions; render them icon-only while compact. */
    actions(props: { compact: boolean; toggleTools: () => void }): unknown
    /** Content at the start of the header, before the breadcrumbs. */
    'header-leading'(props: { compact: boolean }): unknown
    /** Content in the rail under the wordmark, above the navigation; compact is true in the compact drawer. */
    'sidebar-header'(props: { compact: boolean }): unknown
    /** The panel of an activity section that has no rows (an AI chat history); id is the section's key. */
    'activity-panel'(props: { id: string; compact: boolean }): unknown
    /** Pinned content in the rail between the navigation and the account row; rail is true in the icon rail. */
    'sidebar-secondary'(props: { rail: boolean; compact: boolean }): unknown
    /** A composed trail that replaces the one built from the breadcrumbs prop. */
    breadcrumbs(): unknown
    /** Flash messages above the page. */
    notifications(): unknown
    /** The tools region's body. */
    tools(): unknown
    /** Extra palette groups listed before the navigation pages. */
    search(props: { query: string }): unknown
    /** Groups of the account menu. */
    'account-menu'(): unknown
  }>()

  const toolsId = `${useId()}-tools`

  provide(ConsoleLayoutInjectionKey, createLayoutContext(searchOpen, toolsOpen, toolsId))

  const trails = shallowRef<ConsoleLayoutTrail[]>([])

  provide(ConsoleLayoutTrailsInjectionKey, {
    add: (trail) => {
      trails.value = [...trails.value.filter((entry) => entry !== trail), trail]
    },
    remove: (trail) => {
      trails.value = trails.value.filter((entry) => entry !== trail)
    }
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ consoleLayout: en.consoleLayout })

  useShortcuts({ keys: 'meta+k', label: () => t('consoleLayout.searchShortcut') })

  const railWidth = ref<number | null>(null)
  const menuPath = ref<string[]>([])
  const menuExpanded = ref<string[]>([])
  const navEl = ref<globalThis.HTMLElement | null>(null)
  const mainEl = ref<globalThis.HTMLElement | null>(null)

  const NAV_VALUE = 'console-layout:nav:'

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'console-layout')

  const appNavigation = useAppNavigation()
  useRouterLinks()
  const { currentPath, currentPage, hrefOf, follow } = appNavigation

  const appMenu = proxyRefs(
    useAppNavigationMenu(appNavigation, {
      navigation: () => props.navigation,
      activeKey: () => props.activeKey,
      menuPath,
      menuExpanded,
      searchOpen,
      valuePrefix: NAV_VALUE,
      emit
    })
  )

  const activityPanelId = `${useId()}-activity`

  const sidebarSecondaryRenders = () =>
    hasRenderedContent([
      (slots['sidebar-secondary']?.({ rail: false, compact: false }) ?? []) as VNodeArrayChildren
    ])

  const activities = computed<ConsoleLayoutActivity[]>(() => {
    let offset = 0
    return props.navigation.map((group, index) => {
      const count = navSections([group]).length
      const groups = appMenu.menuGroups.slice(offset, offset + count)
      offset += count
      return {
        id: group.id ?? `group-${index}`,
        label: group.label ?? '',
        icon: group.icon ?? 'az az-layout-grid',
        pinned: group.pinned ?? false,
        groups: groups.filter((section) => section.items.length)
      }
    })
  })

  const currentActivityId = computed(() => {
    const id = appMenu.currentId
    if (!id) return ''
    const index = props.navigation.findIndex((group) =>
      navSections([group]).some((section) =>
        navLeaves(section.items).some((item) => item.id === id)
      )
    )
    return index === -1 ? '' : (activities.value[index]?.id ?? '')
  })

  const selectedActivity = computed(
    () =>
      activities.value.find((activity) => activity.id === activityKey.value) ??
      activities.value.find((activity) => activity.id === currentActivityId.value) ??
      activities.value[0]
  )

  watch(currentActivityId, (id) => {
    if (props.activityBar && id) activityKey.value = id
  })

  const onActivitySelect = (id: string, drawer: boolean) => {
    if (!drawer && navigationOpen.value && id === selectedActivity.value?.id) {
      navigationOpen.value = false
      return
    }
    activityKey.value = id
    navigationOpen.value = true
  }

  const [DefineSidebar, ReuseSidebar] = createReusableTemplate<{
    drawer: boolean
    closeNavigation: () => void
  }>()

  const pageTrail = computed(() => trails.value[trails.value.length - 1] ?? null)

  const pageKey = ref(0)

  watch([() => appMenu.currentId, navEl], () => revealActive(navEl.value), { flush: 'post' })

  const navDrawer: { close: () => void } = { close: () => {} }

  watch(currentPage, (_next, previous) => {
    if (!previous) return
    pageKey.value += 1
  })

  watch(currentPath, (_next, previous) => {
    if (previous) navDrawer.close()
  })

  useConsoleLayoutRouteFocus(mainEl, pageKey)

  if (dev)
    useConsoleLayoutNavAudit(
      mainEl,
      currentPath,
      () => navSections(props.navigation),
      menuPath,
      hrefOf
    )

  const onMenuNavigate = (
    event: globalThis.MouseEvent,
    node: SidebarMenuNode,
    closeNavigation: () => void
  ) => {
    const item = appMenu.leaves.get(node.id)
    if (!item || node.groups || node.children) return
    appMenu.activate(event, item)
    closeNavigation()
  }

  const MAIN_CLASS =
    'flex min-h-full min-w-0 flex-col animate-page-enter ' +
    'has-[>[data-layout-fill]]:h-full has-[>[data-layout-fill]]:min-h-0 has-[>[data-layout-fill]]:flex-1 has-[>[data-layout-fill]]:overflow-hidden ' +
    'motion-reduce:animate-none [&_h1:focus]:outline-none ' +
    '[&>[data-layout-fill]]:h-auto [&>[data-layout-fill]]:min-h-0 [&>[data-layout-fill]]:flex-1'
</script>

<template>
  <div
    data-slot="console-layout"
    v-bind="$attrs"
    :data-testid="testId"
    data-type-set="console"
    :data-activity-bar="activityBar ? '' : null"
    :class="
      cn(
        'h-dvh [--sidebar-width:var(--container-2xs)] data-activity-bar:[--sidebar-width:var(--container-3xs)]',
        attrs['class'] as string | undefined
      )
    "
  >
    <DefineSidebar v-slot="{ drawer, closeNavigation }">
      <Sidebar
        :ref="() => (navDrawer.close = closeNavigation)"
        v-model:width="railWidth"
        v-model:open="navigationOpen"
        :resizable="!drawer"
        :collapsible="drawer ? false : activityBar ? 'column' : navigationCollapsible"
        :max-width-token="activityBar ? '--container-3xs' : undefined"
        :shortcut="!drawer && !activityBar"
        :aria-label="ariaLabel || t('consoleLayout.navigation')"
        :data-testid="`${testId}__navigation`"
      >
        <template
          v-if="!activityBar || $slots['sidebar-header']"
          #header="{ rail }"
        >
          <div
            :data-rail="rail ? '' : undefined"
            class="group/rail -m-(--spacing-md) flex flex-col data-[rail]:-mx-(--spacing-xs)"
          >
            <div
              v-if="!activityBar && (!drawer || pageTrail?.hasControl())"
              class="flex h-14 shrink-0 items-center border-b border-(--border-default) px-(--spacing-md) group-data-[rail]/rail:justify-center group-data-[rail]/rail:px-0"
            >
              <AppHeaderBrand
                :href="home"
                :aria-label="t('consoleLayout.home')"
                class="px-(--spacing-xs)"
              >
                <Brand
                  :variant="rail ? 'reduced' : 'default'"
                  size="small"
                />
              </AppHeaderBrand>
            </div>
            <div
              v-if="$slots['sidebar-header'] && !rail"
              :data-testid="`${testId}__sidebar-header`"
              class="px-(--spacing-md) pt-[calc(var(--layout-boundary-start)-var(--layout-group-gap))] *:first:mt-[calc(var(--spacing-md)-var(--layout-boundary-start)+var(--layout-group-gap))]"
            >
              <slot
                name="sidebar-header"
                :compact="drawer"
              />
            </div>
          </div>
        </template>

        <div
          v-if="activityBar"
          :id="activityPanelId"
          ref="navEl"
          :data-testid="`${testId}__activity-panel`"
        >
          <SidebarMenu
            v-if="selectedActivity && selectedActivity.groups.length"
            :key="selectedActivity.id"
            v-model:path="menuPath"
            v-model:open-keys="menuExpanded"
            :groups="selectedActivity.groups"
            :active-key="appMenu.currentId"
            role="presentation"
            @navigate="(event, node) => onMenuNavigate(event, node, closeNavigation)"
          >
            <SidebarMenuBack />
          </SidebarMenu>
          <slot
            v-else-if="selectedActivity"
            name="activity-panel"
            :id="selectedActivity.id"
            :compact="drawer"
          />
        </div>
        <div
          v-else
          ref="navEl"
          :data-sidebar-header="$slots['sidebar-header'] ? '' : undefined"
          class="-mt-(--spacing-2xs) pt-(--layout-boundary-start) data-[sidebar-header]:pt-(--layout-group-gap)"
        >
          <SidebarMenu
            v-model:path="menuPath"
            v-model:open-keys="menuExpanded"
            :groups="appMenu.menuGroups"
            :active-key="appMenu.currentId"
            role="presentation"
            @navigate="(event, node) => onMenuNavigate(event, node, closeNavigation)"
          >
            <SidebarMenuBack />
          </SidebarMenu>
        </div>

        <template
          v-if="
            $slots['sidebar-secondary'] && (!activityBar || drawer || sidebarSecondaryRenders())
          "
          #secondary="{ rail }"
        >
          <slot
            name="sidebar-secondary"
            :rail="rail"
            :compact="drawer"
          />
        </template>

        <template
          v-if="account && !activityBar"
          #footer="{ rail }"
        >
          <ConsoleLayoutAccountRow
            :name="account.name"
            :src="account.src"
            :rail="rail"
            :menu="Boolean($slots['account-menu'])"
            :menu-label="t('consoleLayout.accountMenu')"
            :rail-menu-label="t('consoleLayout.accountMenu')"
            :data-testid="`${testId}__account`"
            @select="(event, value) => emit('account-select', event, value)"
          >
            <slot name="account-menu" />
          </ConsoleLayoutAccountRow>
        </template>
      </Sidebar>
    </DefineSidebar>
    <AppLayout
      v-model:tools-open="toolsOpen"
      :compact-below="1024"
      :navigation-aria-label="ariaLabel || t('consoleLayout.navigation')"
      :tools-label="toolsLabel"
    >
      <template #navigation="{ drawer, closeNavigation }">
        <div
          v-if="activityBar"
          class="flex h-full min-h-0 w-full"
        >
          <ConsoleLayoutActivityBar
            :activities="activities"
            :selected-key="selectedActivity?.id ?? ''"
            :open="drawer || navigationOpen"
            :collapsible="!drawer"
            :panel-id="activityPanelId"
            :aria-label="t('consoleLayout.activityBar')"
            :data-testid="`${testId}__activity`"
            @select="(_event, id) => onActivitySelect(id, drawer)"
            @toggle="navigationOpen = !navigationOpen"
          >
            <template
              v-if="!drawer || pageTrail?.hasControl()"
              #brand
            >
              <AppHeaderBrand
                :href="home"
                :aria-label="t('consoleLayout.home')"
              >
                <span
                  :data-testid="`${testId}__brand-tile`"
                  class="flex size-8 items-center justify-center rounded-(--shape-button) bg-(--bg-contrast)"
                >
                  <Brand
                    variant="reduced"
                    size="small"
                    decorative
                  />
                </span>
              </AppHeaderBrand>
            </template>
            <template
              v-if="$slots['sidebar-secondary'] && !drawer"
              #secondary
            >
              <slot
                name="sidebar-secondary"
                :rail="true"
                :compact="false"
              />
            </template>
            <template
              v-if="account"
              #account
            >
              <ConsoleLayoutAccountRow
                :name="account.name"
                :src="account.src"
                rail
                :menu="Boolean($slots['account-menu'])"
                :menu-label="t('consoleLayout.accountMenu')"
                :rail-menu-label="t('consoleLayout.accountMenu')"
                :data-testid="`${testId}__account`"
                @select="(event, value) => emit('account-select', event, value)"
              >
                <slot name="account-menu" />
              </ConsoleLayoutAccountRow>
            </template>
          </ConsoleLayoutActivityBar>
          <div
            :data-drawer="drawer || null"
            class="relative flex h-full min-h-0 min-w-0 data-drawer:flex-1"
          >
            <ReuseSidebar
              :drawer="drawer"
              :close-navigation="closeNavigation"
            />
          </div>
        </div>
        <ReuseSidebar
          v-else
          :drawer="drawer"
          :close-navigation="closeNavigation"
        />
      </template>

      <template #header="{ compact, openNavigation, toggleTools }">
        <div class="@container">
          <AppHeader :data-testid="`${testId}__header`">
            <AppHeaderStart class="grow">
              <ConsoleLayoutHeaderStart
                :compact="compact"
                :home="home"
                :home-label="t('consoleLayout.home')"
                :open-navigation-label="t('consoleLayout.openNavigation')"
                :trail="pageTrail"
                :breadcrumbs="breadcrumbs"
                :href-of="hrefOf"
                :follow="follow"
                :layout-test-id="testId"
                @open-navigation="openNavigation"
              >
                <template #header-leading>
                  <slot
                    name="header-leading"
                    :compact="compact"
                  />
                </template>
                <template
                  v-if="$slots['breadcrumbs']"
                  #breadcrumbs
                >
                  <slot name="breadcrumbs" />
                </template>
              </ConsoleLayoutHeaderStart>
            </AppHeaderStart>
            <AppHeaderCenter />
            <AppHeaderEnd>
              <SearchTrigger
                collapsible
                :data-testid="`${testId}__search`"
                @open="appMenu.openSearch"
              />
              <slot
                name="actions"
                :compact="compact"
                :toggle-tools="toggleTools"
              />
            </AppHeaderEnd>
          </AppHeader>
        </div>
      </template>

      <template
        v-if="$slots['notifications']"
        #notifications
      >
        <slot name="notifications" />
      </template>

      <template
        v-if="$slots['tools']"
        #tools
      >
        <div
          :id="toolsId"
          :data-testid="`${testId}__tools`"
        >
          <slot name="tools" />
        </div>
      </template>

      <main
        ref="mainEl"
        :key="pageKey"
        :data-testid="`${testId}__main`"
        :class="MAIN_CLASS"
      >
        <slot />
      </main>
    </AppLayout>

    <ConsoleLayoutPalette
      v-model:open="searchOpen"
      :placeholder="searchPlaceholder || t('consoleLayout.searchPlaceholder')"
      :pages-label="t('consoleLayout.pages')"
      :no-match-label="t('consoleLayout.noMatch')"
      :groups="appMenu.paletteGroups"
      :value-prefix="NAV_VALUE"
      @select="appMenu.onPaletteSelect"
      @query="appMenu.onQuery"
    >
      <template #search>
        <slot
          name="search"
          :query="appMenu.query"
        />
      </template>
    </ConsoleLayoutPalette>
    <ShortcutsDialog :data-testid="`${testId}__shortcuts`" />
  </div>
</template>
