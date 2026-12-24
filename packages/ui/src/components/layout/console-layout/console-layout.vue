<script setup lang="ts">
  import { computed, provide, proxyRefs, ref, shallowRef, useAttrs, useId, watch } from 'vue'

  import {
    type AppNavGroup,
    type AppNavItem,
    navSections,
    useAppNavigation
  } from '../../../composables/use-app-navigation'
  import { useAppNavigationMenu } from '../../../composables/use-app-navigation-menu'
  import { useRouteFocus } from '../../../composables/use-route-focus'
  import { useRouterLinks } from '../../../composables/use-router-links'
  import { useShortcuts } from '../../../composables/use-shortcuts'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import { hasRenderedContent } from '../../../utils/rendered-content'
  import SearchTrigger from '../../action/search-trigger/search-trigger.vue'
  import type { BreadcrumbItemData } from '../../navigation/breadcrumb/breadcrumb.vue'
  import type { DropdownMenuItemValue } from '../../navigation/dropdown-menu/injection-key'
  import type { SidebarMenuNode } from '../../navigation/sidebar-menu/injection-key'
  import ShortcutsDialog from '../../overlay/shortcuts-dialog/shortcuts-dialog.vue'
  import AppHeader from '../app-header/app-header.vue'
  import AppHeaderCenter from '../app-header/app-header-center.vue'
  import AppHeaderEnd from '../app-header/app-header-end.vue'
  import AppHeaderStart from '../app-header/app-header-start.vue'
  import AppLayout from '../app-layout/app-layout.vue'
  import type { SidebarCollapsible } from '../sidebar/sidebar.vue'
  import { useConsoleLayoutActivity } from './composables/use-console-layout-activity'
  import { useConsoleLayoutNavAudit } from './composables/use-console-layout-nav-audit'
  import { useConsoleLayoutSections } from './composables/use-console-layout-sections'
  import {
    ConsoleLayoutInjectionKey,
    type ConsoleLayoutTrail,
    ConsoleLayoutTrailsInjectionKey
  } from './injection-key'
  import { dev } from './lib/dev'
  import { createLayoutContext } from './lib/layout-context'
  import ConsoleLayoutActivityNavigation from './parts/console-layout-activity-navigation.vue'
  import ConsoleLayoutHeaderStart from './parts/console-layout-header-start.vue'
  import ConsoleLayoutPalette from './parts/console-layout-palette.vue'
  import ConsoleLayoutSidebar from './parts/console-layout-sidebar.vue'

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
    /**
     * Shows the navigation as two bars, both at the layout's full height beside the content: an
     * icon bar that never collapses, with the symbol, one button per group (its `id`, `label` and
     * `icon`) and the account, and the sidebar with the open group's labelled groups (its own rows,
     * then its `groups`), which collapses.
     */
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
    'activity-panel'(props: { id: string; compact: boolean; closeNavigation: () => void }): unknown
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

  const sidebarSecondaryRenders = () => {
    const nodes = slots['sidebar-secondary']?.({ rail: false, compact: false })
    return hasRenderedContent(Array.isArray(nodes) ? nodes : [])
  }

  const { activities, currentActivityId, selectedActivity, onActivitySelect } =
    useConsoleLayoutActivity({
      navigation: () => props.navigation,
      menuGroups: () => appMenu.menuGroups,
      currentId: () => appMenu.currentId,
      activityBar: () => props.activityBar,
      activityKey,
      navigationOpen
    })

  const sections = proxyRefs(useConsoleLayoutSections(activities, currentActivityId))

  const levelPath = (drawer: boolean) =>
    drawer && props.activityBar ? sections.path : menuPath.value

  const onLevelPath = (drawer: boolean, path: string[]) => {
    if (drawer && props.activityBar) sections.path = path
    else menuPath.value = path
  }

  const pageTrail = computed(() => trails.value[trails.value.length - 1] ?? null)

  const pageKey = ref(0)

  const navDrawer: { close: () => void } = { close: () => {} }

  watch(currentPage, (_next, previous) => {
    if (!previous) return
    pageKey.value += 1
  })

  watch(currentPath, (_next, previous) => {
    if (previous) navDrawer.close()
  })

  useRouteFocus(mainEl, pageKey)

  if (dev)
    useConsoleLayoutNavAudit(
      mainEl,
      currentPath,
      () => navSections(props.navigation),
      menuPath,
      hrefOf
    )

  const onOpenNavigation = (open: () => void) => {
    sections.openAtCurrent(menuPath.value)
    open()
  }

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
    <AppLayout
      v-model:tools-open="toolsOpen"
      :compact-below="1024"
      :navigation-aria-label="ariaLabel || t('consoleLayout.navigation')"
      :tools-label="toolsLabel"
    >
      <template #navigation="{ drawer, closeNavigation }">
        <ConsoleLayoutActivityNavigation
          :bar="activityBar && !drawer"
          :drawer="drawer"
          :activities="activities"
          :selected-key="selectedActivity?.id ?? ''"
          :open="drawer || navigationOpen"
          :panel-id="activityPanelId"
          :show-brand="!drawer || Boolean(pageTrail?.hasControl())"
          :home="home"
          :layout-test-id="testId"
          :account="account ?? null"
          @select="(_event, id) => onActivitySelect(id, drawer)"
          @toggle="navigationOpen = !navigationOpen"
          @account-select="(event, value) => emit('account-select', event, value)"
        >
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
            v-if="$slots['account-menu']"
            #account-menu
          >
            <slot name="account-menu" />
          </template>
          <ConsoleLayoutSidebar
            :ref="() => (navDrawer.close = closeNavigation)"
            v-model:width="railWidth"
            v-model:open="navigationOpen"
            :path="levelPath(drawer)"
            @update:path="(path: string[]) => onLevelPath(drawer, path)"
            v-model:open-keys="menuExpanded"
            :drawer="drawer"
            :activity-bar="activityBar && !drawer"
            :collapsible="activityBar ? 'column' : navigationCollapsible"
            :show-brand="(!activityBar || drawer) && (!drawer || Boolean(pageTrail?.hasControl()))"
            :home="home"
            :navigation-label="ariaLabel || t('consoleLayout.navigation')"
            :layout-test-id="testId"
            :groups="
              !activityBar
                ? appMenu.menuGroups
                : drawer
                  ? sections.groups
                  : (selectedActivity?.groups ?? [])
            "
            :panel-key="activityBar && drawer ? sections.panelId : ''"
            :activity-key="activityBar ? (selectedActivity?.id ?? '') : ''"
            :activity-panel-id="activityPanelId"
            :active-key="appMenu.currentId"
            :show-secondary="
              Boolean($slots['sidebar-secondary']) &&
              (!activityBar || drawer || sidebarSecondaryRenders())
            "
            :account="account ?? null"
            :account-menu="Boolean($slots['account-menu'])"
            @navigate="(event, node) => onMenuNavigate(event, node, closeNavigation)"
            @account-select="(event, value) => emit('account-select', event, value)"
          >
            <template
              v-if="$slots['sidebar-header']"
              #sidebar-header="{ compact }"
            >
              <slot
                name="sidebar-header"
                :compact="compact"
              />
            </template>
            <template #activity-panel="{ id, compact }">
              <slot
                name="activity-panel"
                :id="id"
                :compact="compact"
                :close-navigation="closeNavigation"
              />
            </template>
            <template #sidebar-secondary="{ rail, compact }">
              <slot
                name="sidebar-secondary"
                :rail="rail"
                :compact="compact"
              />
            </template>
            <template #account-menu>
              <slot name="account-menu" />
            </template>
          </ConsoleLayoutSidebar>
        </ConsoleLayoutActivityNavigation>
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
                @open-navigation="onOpenNavigation(openNavigation)"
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
