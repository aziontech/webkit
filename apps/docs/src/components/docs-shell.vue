<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import Brand from '@aziontech/ui/brand'
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import IconButton from '@aziontech/ui/icon-button'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import SkipLink from '@aziontech/ui/skip-link'
  import ThemeSwitcher from '@aziontech/ui/theme-switcher'
  import { Toaster } from '@aziontech/ui/toast'
  import {
    computed,
    defineAsyncComponent,
    hydrateOnIdle,
    nextTick,
    onMounted,
    ref,
    watch
  } from 'vue'
  import { useRoute } from 'vue-router'

  import { useInteractive } from '../composables/use-interactive'
  import { useMediaQuery } from '../composables/use-media-query'
  import { useRouteFocus } from '../composables/use-route-focus'
  import { activeArea } from '../lib/active-area'
  import { afterIdle } from '../lib/after-idle'
  import { AREA_LABEL, AREAS } from '../lib/areas'
  import { messages } from '../lib/i18n'
  import { searchOpen } from '../lib/search-open'
  import { settings } from '../lib/settings'
  import DirectionToggle from './direction-toggle.vue'
  import SearchCommand from './search-command.vue'
  import SideNav from './side-nav.vue'

  const emit = defineEmits<{ hydrated: [] }>()

  defineSlots<{ default(): unknown }>()

  const loadSidebar = afterIdle(() => import('./docs-sidebar.vue'))
  const loadHeaderNav = afterIdle(() => import('./header-nav.vue'))
  const loadHeaderSettings = afterIdle(() => import('./header-settings.vue'))
  const loadSiteFooter = afterIdle(() => import('./site-footer.vue'))

  const WIDE = '(min-width: 64rem)'

  const DocsSidebar = defineAsyncComponent(loadSidebar)
  const HeaderSettings = defineAsyncComponent(loadHeaderSettings)
  const HeaderNav = defineAsyncComponent({ loader: loadHeaderNav, hydrate: hydrateOnIdle() })
  const SiteFooter = defineAsyncComponent({ loader: loadSiteFooter, hydrate: hydrateOnIdle() })

  const interactive = useInteractive()
  const wide = useMediaQuery(WIDE)

  const route = useRoute()
  const navigated = ref(false)
  watch(
    () => route.path,
    () => {
      navigated.value = true
    }
  )
  const t = messages
  const navOpen = ref(false)

  const sections = computed(() =>
    AREAS.map((area) => ({
      to: area.to,
      label: t[AREA_LABEL[area.id]]
    }))
  )

  const COPY_ROUTES = new Set(['foundation', 'pattern', 'brand-logo'])

  const hasCopyToasts = computed(
    () => COPY_ROUTES.has(String(route.name)) || typeof route.meta.areaPage === 'string'
  )

  const activeSection = computed(
    () => AREAS.find((area) => area.id === activeArea(route.path))?.to ?? ''
  )

  const sidebarLabel = computed(
    () =>
      sections.value.find((section) => section.to === activeSection.value)?.label ?? t.foundations
  )

  const announcement = useRouteFocus()

  const whenIdle = (callback: () => void) => {
    if (typeof globalThis.requestIdleCallback === 'function')
      globalThis.requestIdleCallback(callback, { timeout: 2000 })
    else globalThis.setTimeout(callback, 0)
  }

  onMounted(async () => {
    await Promise.all([
      loadSidebar(),
      loadHeaderNav(),
      loadHeaderSettings(),
      loadSiteFooter()
    ]).catch(() => undefined)
    whenIdle(() => {
      void nextTick(() => emit('hydrated'))
    })
  })

  watch(
    () => route.fullPath,
    () => {
      navOpen.value = false
    }
  )
</script>

<template>
  <div class="flex min-h-screen w-full flex-col">
    <SkipLink />
    <p
      class="sr-only"
      aria-live="polite"
      aria-atomic="true"
      data-docs-announcer
    >
      {{ announcement }}
    </p>
    <div class="@container sticky top-0 z-40 w-full">
      <AppHeader :aria-label="t.siteHeader">
        <AppHeader.Start class="shrink-0!">
          <div class="flex min-w-0 items-center gap-(--spacing-xs)">
            <div class="size-8 shrink-0 xl:hidden">
              <IconButton
                v-if="interactive"
                icon="az az-menu"
                variant="outline"
                size="medium"
                :aria-label="t.openNavigation"
                @click="navOpen = true"
              />
            </div>
            <AppHeader.Brand
              href="/"
              :aria-label="t.home"
              :label="t.siteName"
            >
              <Brand
                variant="default"
                size="small"
              />
            </AppHeader.Brand>
            <HeaderNav
              :label="t.sections"
              :sections="sections"
              :active="activeSection"
            />
          </div>
        </AppHeader.Start>
        <AppHeader.Center />
        <AppHeader.End class="min-w-0 shrink!">
          <div
            class="flex min-w-0 xl:max-[90rem]:@container xl:max-[90rem]:w-8 xl:max-[90rem]:shrink-0"
          >
            <SearchTrigger
              v-if="interactive"
              collapsible
              :label="t.search"
              @open="searchOpen = true"
            />
          </div>
          <HeaderSettings v-if="interactive" />
        </AppHeader.End>
      </AppHeader>
    </div>

    <div class="relative flex min-h-0 flex-1">
      <div
        class="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-80 shrink-0 bg-(--bg-surface) lg:flex"
      >
        <DocsSidebar
          v-if="interactive && wide"
          :label="sidebarLabel"
        />
      </div>

      <div class="flex min-w-0 flex-1 flex-col">
        <main
          id="main"
          :key="route.path"
          :data-navigated="navigated || null"
          class="@container/main data-[navigated]:animate-page-enter motion-reduce:animate-none min-w-0 flex-1"
        >
          <slot />
        </main>
        <SiteFooter />
      </div>
    </div>

    <Drawer
      v-if="interactive"
      v-model:open="navOpen"
      dismissible
      side="start"
      size="small"
    >
      <DrawerContent>
        <PanelHeader class="w-full">
          <DrawerTitle>{{ t.navigation }}</DrawerTitle>
        </PanelHeader>
        <PanelBody>
          <div class="flex flex-col gap-(--spacing-md)">
            <div class="flex flex-wrap gap-(--spacing-xs)">
              <Button
                v-for="section in sections"
                :key="section.to"
                :href="section.to"
                :label="section.label"
                :aria-current="activeSection === section.to ? 'page' : undefined"
                :variant="activeSection === section.to ? 'secondary' : 'outline'"
                size="medium"
              />
            </div>
            <div
              class="flex flex-wrap items-center gap-(--spacing-xs)"
              data-docs-drawer-settings
            >
              <DirectionToggle />
              <ThemeSwitcher
                v-model="settings.theme"
                :aria-label="t.theme"
              />
            </div>
            <SideNav />
          </div>
        </PanelBody>
      </DrawerContent>
    </Drawer>

    <SearchCommand
      v-if="interactive"
      v-model:open="searchOpen"
    />
    <Toaster v-if="hasCopyToasts" />
  </div>
</template>
