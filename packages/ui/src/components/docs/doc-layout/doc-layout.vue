<script setup lang="ts">
  import { computed, proxyRefs, ref, useAttrs, useId, watch } from 'vue'

  import {
    type AppNavGroup,
    type AppNavItem,
    useAppNavigation
  } from '../../../composables/use-app-navigation'
  import { useAppNavigationMenu } from '../../../composables/use-app-navigation-menu'
  import { useScrollClearance } from '../../../composables/use-scroll-clearance'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import SearchTrigger from '../../action/search-trigger/search-trigger.vue'
  import Brand from '../../content/brand/brand.vue'
  import AppHeader from '../../layout/app-header/app-header.vue'
  import AppHeaderBrand from '../../layout/app-header/app-header-brand.vue'
  import AppHeaderCenter from '../../layout/app-header/app-header-center.vue'
  import AppHeaderEnd from '../../layout/app-header/app-header-end.vue'
  import AppHeaderStart from '../../layout/app-header/app-header-start.vue'
  import ConsoleLayoutPalette from '../../layout/console-layout/parts/console-layout-palette.vue'
  import ScrollArea from '../../layout/scroll-area/scroll-area.vue'
  import Sidebar from '../../layout/sidebar/sidebar.vue'
  import NavigationMenu from '../../navigation/navigation-menu/navigation-menu.vue'
  import NavigationMenuItem from '../../navigation/navigation-menu/navigation-menu-item.vue'
  import NavigationMenuLink from '../../navigation/navigation-menu/navigation-menu-link.vue'
  import NavigationMenuList from '../../navigation/navigation-menu/navigation-menu-list.vue'
  import type { SidebarMenuNode } from '../../navigation/sidebar-menu/injection-key'
  import SidebarMenu from '../../navigation/sidebar-menu/sidebar-menu.vue'
  import SidebarMenuBack from '../../navigation/sidebar-menu/sidebar-menu-back/sidebar-menu-back.vue'
  import SkipLink from '../../navigation/skip-link/skip-link.vue'
  import Drawer from '../../overlay/drawer/drawer.vue'
  import DrawerContent from '../../overlay/drawer/drawer-content.vue'
  import DrawerTitle from '../../overlay/drawer/drawer-title.vue'
  import PanelFooter from '../../overlay/panel/panel-footer.vue'
  import PanelHeader from '../../overlay/panel/panel-header.vue'
  import DocTableOfContents, {
    type DocTableOfContentsGroup
  } from '../doc-table-of-contents/doc-table-of-contents.vue'
  import { useDocLayoutOutline } from './composables/use-doc-layout-outline'
  import DocLayoutOutlineDisclosure from './parts/doc-layout-outline-disclosure.vue'

  defineOptions({
    name: 'DocLayout',
    inheritAttrs: false
  })

  /** One row of the docs tree; an in-app `href` is followed with the app's router. */
  export type DocLayoutNavItem = AppNavItem

  /** A titled section of the docs tree. */
  export type DocLayoutNavGroup = AppNavGroup

  /** One link of the header's section bar. */
  export type DocLayoutSection = {
    /** Visible text. */
    label: string
    /** Where the segment leads; an in-app path is followed with the app's router. */
    href?: string
  }

  export interface DocLayoutProps {
    /** The docs tree: groups of rows, each with an id, a label and an `href`. */
    navigation?: DocLayoutNavGroup[]
    /** Id of the current row. Empty matches the current route against each row's `href`. */
    activeKey?: string
    /** The header's section links, shown from `lg`. */
    sections?: DocLayoutSection[]
    /** Where the Azion Docs mark links. */
    home?: string
    /** Complementary link groups under the outline. */
    outlineGroups?: DocTableOfContentsGroup[]
    /** Accessible name of the navigation landmark. Empty uses the locale catalog (`Documentation`). */
    ariaLabel?: string
    /** Names the top of the docs tree in the rail's Back button when a drill level is open. Empty uses the locale catalog (Docs). */
    rootLabel?: string
  }

  const props = withDefaults(defineProps<DocLayoutProps>(), {
    navigation: () => [],
    activeKey: '',
    sections: () => [],
    home: '/',
    outlineGroups: () => [],
    ariaLabel: '',
    rootLabel: ''
  })

  const emit = defineEmits<{
    /** A navigation row or a palette page was chosen; the layout then follows its `href`. */
    navigate: [event: globalThis.MouseEvent | globalThis.KeyboardEvent, item: DocLayoutNavItem]
    /** A palette item from the `search` slot was chosen. */
    'search-select': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: string | number
    ]
  }>()

  /** Whether the search palette is open. Use with `v-model:search-open`. */
  const searchOpen = defineModel<boolean>('searchOpen', { default: false })

  /** Whether the navigation rail is open from lg; false collapses it. Use with `v-model:navigation-open`. */
  const navigationOpen = defineModel<boolean>('navigationOpen', { default: true })

  /** The rail width in px after a drag; null uses the natural width. Use with `v-model:navigation-width`. */
  const navigationWidth = defineModel<number | null>('navigationWidth', { default: null })

  defineSlots<{
    /** The article, rendered inside the layout's main landmark. */
    default(): unknown
    /** The header's end actions after the search. */
    actions(): unknown
    /** The foot of the navigation rail and of the drawer. */
    'navigation-footer'(): unknown
    /** Content under the outline in the end rail; shown only on pages with an outline. */
    aside(): unknown
    /** The footer under the article. */
    footer(): unknown
    /** Extra palette groups listed before the navigation pages. */
    search(props: { query: string }): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ docLayout: en.docLayout })

  const drawerOpen = ref(false)
  const menuExpanded = ref<string[]>([])
  const menuPath = ref<string[]>([])
  const headerEl = ref<globalThis.HTMLElement | null>(null)
  useScrollClearance(headerEl)

  const NAV_VALUE = 'doc-layout:nav:'

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'doc-layout')
  const mainId = `${useId()}-main`

  const appNavigation = useAppNavigation()
  const { currentPage, hrefOf, follow } = appNavigation

  const pageKey = ref(0)

  watch(currentPage, (_next, previous) => {
    if (previous) pageKey.value += 1
  })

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

  const sectionLinks = computed(() =>
    props.sections.map((section) => ({ ...section, url: hrefOf(section) ?? '#' }))
  )

  const backLabel = computed(() => props.rootLabel || t('docLayout.root'))

  const { outline, activeHeading, jumpTo } = useDocLayoutOutline(headerEl)

  const onMenuNavigate = (event: globalThis.MouseEvent, node: SidebarMenuNode) => {
    const item = appMenu.leaves.get(node.id)
    if (!item || node.groups || node.children) return
    appMenu.activate(event, item)
    drawerOpen.value = false
  }

  const onSection = (event: globalThis.MouseEvent, section: DocLayoutSection) => {
    follow(event, section)
    drawerOpen.value = false
  }

  const OUTLINE_CLASS =
    'sticky top-(--layout-header-height) flex max-h-[calc(100dvh-var(--layout-header-height))] flex-col gap-(--spacing-lg) overflow-y-auto p-(--spacing-md) pb-(--spacing-lg)'
</script>

<template>
  <div
    data-slot="doc-layout"
    v-bind="$attrs"
    :data-testid="testId"
    class="flex min-h-dvh w-full min-w-0 flex-col bg-(--bg-canvas) text-(--text-default)"
  >
    <SkipLink
      :href="`#${mainId}`"
      :data-testid="`${testId}__skip-link`"
    />
    <div
      ref="headerEl"
      class="@container sticky top-0 z-30 w-full"
    >
      <AppHeader :data-testid="`${testId}__header`">
        <AppHeaderStart class="shrink-0!">
          <div class="flex min-w-0 items-center justify-start gap-(--spacing-xs)">
            <IconButton
              v-if="navigation.length || sectionLinks.length || $slots['navigation-footer']"
              icon="az az-menu"
              variant="outline"
              size="medium"
              :aria-label="t('docLayout.openNavigation')"
              class="shrink-0 lg:hidden"
              @click="drawerOpen = true"
            />
            <AppHeaderBrand
              :href="home"
              :aria-label="t('docLayout.home')"
              :label="t('docLayout.badge')"
              class="@max-sm:[&>[data-testid$=__label]]:hidden"
            >
              <Brand
                variant="default"
                size="small"
              />
            </AppHeaderBrand>
            <NavigationMenu
              v-if="sectionLinks.length"
              :aria-label="t('docLayout.sections')"
              class="ms-(--spacing-xs) hidden shrink-0 lg:flex"
            >
              <NavigationMenuList>
                <NavigationMenuItem
                  v-for="section in sectionLinks"
                  :key="section.label"
                >
                  <NavigationMenuLink
                    :href="section.url"
                    @click="(event: globalThis.MouseEvent) => onSection(event, section)"
                    >{{ section.label }}</NavigationMenuLink
                  >
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        </AppHeaderStart>
        <AppHeaderCenter />
        <AppHeaderEnd class="min-w-0 shrink!">
          <SearchTrigger
            collapsible
            :label="t('docLayout.search')"
            :data-testid="`${testId}__search`"
            @open="appMenu.openSearch"
          />
          <slot name="actions" />
        </AppHeaderEnd>
      </AppHeader>
    </div>

    <div class="flex min-w-0 flex-1">
      <div
        v-if="navigation.length || $slots['navigation-footer']"
        class="hidden shrink-0 lg:block"
      >
        <div
          class="sticky top-(--layout-header-height) flex h-[calc(100dvh-var(--layout-header-height))]"
        >
          <Sidebar
            v-model:open="navigationOpen"
            v-model:width="navigationWidth"
            resizable
            collapsible
            :aria-label="ariaLabel || t('docLayout.navigation')"
            :collapse-aria-label="t('docLayout.collapseNavigation')"
            :expand-aria-label="t('docLayout.expandNavigation')"
            :resize-aria-label="t('docLayout.resizeNavigation')"
            :data-testid="`${testId}__navigation`"
            class="[--sidebar-width:var(--container-2xs)]"
          >
            <SidebarMenu
              v-if="navigation.length"
              v-model:path="menuPath"
              v-model:open-keys="menuExpanded"
              :groups="appMenu.menuGroups"
              :active-key="appMenu.currentId"
              role="presentation"
              @navigate="onMenuNavigate"
            >
              <SidebarMenuBack :label="backLabel" />
            </SidebarMenu>
            <template
              v-if="$slots['navigation-footer']"
              #footer
            >
              <slot name="navigation-footer" />
            </template>
          </Sidebar>
        </div>
      </div>

      <div class="flex min-w-0 flex-1 flex-col">
        <DocLayoutOutlineDisclosure
          v-if="outline.length"
          :items="outline"
          :groups="outlineGroups"
          :active-key="activeHeading"
          :data-testid="`${testId}__outline-disclosure`"
          class="xl:hidden"
          @select="jumpTo"
        />
        <main
          :id="mainId"
          :key="pageKey"
          :data-testid="`${testId}__main`"
          :data-navigated="pageKey > 0 || null"
          class="data-[navigated]:animate-page-enter motion-reduce:animate-none flex min-w-0 flex-1 flex-col"
        >
          <slot />
        </main>
        <div
          v-if="outline.length && $slots['aside']"
          :data-testid="`${testId}__aside-inline`"
          class="px-(--layout-boundary-inline) pb-(--spacing-xl) xl:hidden"
        >
          <slot name="aside" />
        </div>
        <slot name="footer" />
      </div>

      <aside
        v-if="outline.length"
        :data-testid="`${testId}__aside`"
        class="hidden w-(--container-3xs) shrink-0 border-s border-(--border-default) xl:block"
      >
        <div :class="OUTLINE_CLASS">
          <DocTableOfContents
            :items="outline"
            :groups="outlineGroups"
            :active-key="activeHeading"
            @select="jumpTo"
          />
          <slot name="aside" />
        </div>
      </aside>
    </div>

    <Drawer
      v-if="navigation.length || sectionLinks.length || $slots['navigation-footer']"
      v-model:open="drawerOpen"
      side="start"
      size="small"
    >
      <DrawerContent>
        <PanelHeader class="w-full">
          <DrawerTitle>{{ ariaLabel || t('docLayout.navigation') }}</DrawerTitle>
        </PanelHeader>
        <ScrollArea class="min-h-0 w-full min-w-0 flex-1">
          <NavigationMenu
            v-if="sectionLinks.length"
            orientation="vertical"
            :aria-label="t('docLayout.sections')"
            :data-testid="`${testId}__drawer-sections`"
            :data-divided="navigation.length ? '' : null"
            class="w-full border-(--border-muted) p-(--spacing-md) data-[divided]:border-b lg:hidden"
          >
            <NavigationMenuList>
              <NavigationMenuItem
                v-for="section in sectionLinks"
                :key="section.label"
              >
                <NavigationMenuLink
                  :href="section.url"
                  @click="(event: globalThis.MouseEvent) => onSection(event, section)"
                  >{{ section.label }}</NavigationMenuLink
                >
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
          <SidebarMenu
            v-if="navigation.length"
            v-model:path="menuPath"
            v-model:open-keys="menuExpanded"
            :groups="appMenu.menuGroups"
            :active-key="appMenu.currentId"
            :aria-label="ariaLabel || t('docLayout.navigation')"
            class="w-full p-(--spacing-md)"
            @navigate="onMenuNavigate"
          >
            <SidebarMenuBack :label="backLabel" />
          </SidebarMenu>
        </ScrollArea>
        <PanelFooter
          v-if="$slots['navigation-footer']"
          class="w-full justify-start px-(--spacing-md) max-sm:*:flex-none"
        >
          <slot name="navigation-footer" />
        </PanelFooter>
      </DrawerContent>
    </Drawer>

    <ConsoleLayoutPalette
      v-model:open="searchOpen"
      :placeholder="t('docLayout.search')"
      :pages-label="t('docLayout.pages')"
      :no-match-label="t('docLayout.noMatch')"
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
  </div>
</template>
