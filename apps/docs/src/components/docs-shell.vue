<script setup lang="ts">
  import '../styles/docs-utilities.css'

  import AppHeader from '@aziontech/ui/app-header'
  import Brand from '@aziontech/ui/brand'
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import IconButton from '@aziontech/ui/icon-button'
  import LanguageSelect from '@aziontech/ui/language-select'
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
    type HydrationStrategy,
    nextTick,
    onMounted,
    ref,
    watch
  } from 'vue'
  import { useRoute } from 'vue-router'

  import { useRouteFocus } from '../composables/use-route-focus'
  import { activeArea } from '../lib/active-area'
  import { afterIdle } from '../lib/after-idle'
  import { AREA_LABEL, AREAS, englishOnlyLang } from '../lib/areas'
  import { LOCALES, messages } from '../lib/i18n'
  import { searchOpen } from '../lib/search-open'
  import { settings } from '../lib/settings'
  import DirectionToggle from './direction-toggle.vue'
  import SearchCommand from './search-command.vue'
  import SideNav from './side-nav.vue'

  const emit = defineEmits<{ hydrated: [] }>()

  const loadSidebar = afterIdle(() => import('./docs-sidebar.vue'))
  const loadHeaderNav = afterIdle(() => import('./header-nav.vue'))
  const loadHeaderSettings = afterIdle(() => import('./header-settings.vue'))
  const loadSiteFooter = afterIdle(() => import('./site-footer.vue'))

  const WIDE = '(min-width: 64rem)'

  const hydrateWhenShown: HydrationStrategy = (hydrate, forEach) => {
    const query = globalThis.matchMedia?.(WIDE)
    if (!query || query.matches) return hydrateOnIdle()(hydrate, forEach)
    const onChange = (event: MediaQueryListEvent) => {
      if (!event.matches) return
      query.removeEventListener('change', onChange)
      hydrate()
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }

  const DocsSidebar = defineAsyncComponent({
    loader: loadSidebar,
    hydrate: hydrateWhenShown
  })
  const HeaderNav = defineAsyncComponent({
    loader: loadHeaderNav,
    hydrate: hydrateWhenShown
  })

  const HeaderSettings = defineAsyncComponent({
    loader: loadHeaderSettings,
    hydrate: hydrateOnIdle()
  })
  const SiteFooter = defineAsyncComponent({
    loader: loadSiteFooter,
    hydrate: hydrateOnIdle()
  })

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
      label: t.value[AREA_LABEL[area.id]],
      lang: englishOnlyLang(area.id, settings.locale),
      ...(area.locked ? { locked: t.value.areaTeamOnly } : {})
    }))
  )

  const COPY_ROUTES = new Set(['foundation', 'pattern', 'brand-logo', 'brand-illustration'])

  const hasCopyToasts = computed(
    () => COPY_ROUTES.has(String(route.name)) || typeof route.meta.areaPage === 'string'
  )

  const activeSection = computed(
    () => AREAS.find((area) => area.id === activeArea(route.path))?.to ?? ''
  )

  const sidebarLabel = computed(
    () =>
      sections.value.find((section) => section.to === activeSection.value)?.label ??
      t.value.foundations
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
        <AppHeader.Start>
          <div class="flex min-w-0 items-center gap-(--spacing-xs)">
            <div class="shrink-0 xl:hidden">
              <IconButton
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
        <AppHeader.End>
          <div
            class="flex min-w-0 xl:max-[90rem]:@container xl:max-[90rem]:w-8 xl:max-[90rem]:shrink-0"
          >
            <SearchTrigger
              collapsible
              :label="t.search"
              @open="searchOpen = true"
            />
          </div>
          <HeaderSettings />
        </AppHeader.End>
      </AppHeader>
    </div>

    <div class="relative flex min-h-0 flex-1">
      <div class="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-(--container-2xs) shrink-0 lg:flex">
        <DocsSidebar
          :label="sidebarLabel"
          :lang="englishOnlyLang(activeArea(route.path), settings.locale)"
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
                :lang="section.lang"
                :label="section.label"
                :aria-label="section.locked ? `${section.label}, ${section.locked}` : undefined"
                :aria-current="activeSection === section.to ? 'page' : undefined"
                :variant="activeSection === section.to ? 'secondary' : 'outline'"
                :icon="section.locked ? 'az az-lock' : undefined"
                icon-position="trailing"
                size="medium"
              />
            </div>
            <div
              class="flex flex-wrap items-center gap-(--spacing-xs)"
              data-docs-drawer-settings
            >
              <LanguageSelect
                v-model="settings.locale"
                variant="outline"
                :options="LOCALES"
                :aria-label="t.language"
              />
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

    <SearchCommand v-model:open="searchOpen" />
    <Toaster v-if="hasCopyToasts" />
  </div>
</template>
