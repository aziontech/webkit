<script setup lang="ts">
  import index from '@aziontech/ui/catalog/demos.json'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import LanguageSelect from '@aziontech/ui/language-select'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref, useId } from 'vue'
  import { useRouter } from 'vue-router'

  import { LOCALES, resolvedTheme, settings } from '../lib/settings'

  type DemoRoute = (typeof index.routes)[number]
  type Area = 'app' | 'site' | 'docs'

  const AREAS: Area[] = ['app', 'site', 'docs']

  const router = useRouter()
  const expanded = ref(false)
  const panelId = useId()

  const COPY = {
    en: {
      bar: 'Demo controls',
      show: 'Show demo controls',
      hide: 'Hide demo controls',
      flows: 'Flows',
      index: 'All demos',
      areas: { app: 'App', site: 'Site', docs: 'Docs' },
      light: 'Switch to light theme',
      dark: 'Switch to dark theme',
      rtl: 'Switch to right-to-left',
      ltr: 'Switch to left-to-right',
      language: 'Language'
    },
    'pt-BR': {
      bar: 'Controles da demo',
      show: 'Mostrar controles da demo',
      hide: 'Ocultar controles da demo',
      flows: 'Fluxos',
      index: 'Todas as demos',
      areas: { app: 'App', site: 'Site', docs: 'Documentação' },
      light: 'Mudar para o tema claro',
      dark: 'Mudar para o tema escuro',
      rtl: 'Mudar para direita para a esquerda',
      ltr: 'Mudar para esquerda para a direita',
      language: 'Idioma'
    }
  }

  const t = computed(() => (settings.locale === 'pt-BR' ? COPY['pt-BR'] : COPY.en))

  const titled = (route: DemoRoute) =>
    route.title !== route.path && route.title !== ('name' in route ? route.name : '')

  const humanize = (text: string) => {
    const words = text.replace(/^\//, '').replaceAll('-', ' ')
    return words.charAt(0).toUpperCase() + words.slice(1)
  }

  const labelOf = (route: DemoRoute) => (titled(route) ? route.title : humanize(route.title))

  const flowsOf = (area: Area) => {
    const byUrl = new Map<string, DemoRoute>()
    for (const route of index.routes as DemoRoute[]) {
      if (route.area !== area || route.url === '/') continue
      const seen = byUrl.get(route.url)
      if (!seen || (!titled(seen) && titled(route))) byUrl.set(route.url, route)
    }
    const flows = [...byUrl.values()].map((route) => ({ value: route.url, label: labelOf(route) }))
    return flows.map((flow, position) =>
      flows.findIndex((other) => other.label === flow.label) === position
        ? flow
        : { ...flow, label: `${flow.label}: ${humanize(flow.value.split('/').pop() ?? '')}` }
    )
  }

  const groups = AREAS.map((area) => ({ area, flows: flowsOf(area) })).filter(
    (group) => group.flows.length > 0
  )

  const onFlow = (_event: unknown, value: unknown) => router.push(String(value))
  const toggleTheme = () => (settings.theme = resolvedTheme.value === 'dark' ? 'light' : 'dark')
  const toggleBar = () => (expanded.value = !expanded.value)
  const toggleDir = () => (settings.dir = settings.dir === 'rtl' ? 'ltr' : 'rtl')
</script>

<template>
  <nav
    :aria-label="t.bar"
    data-demo-bar
    class="fixed inset-x-0 bottom-0 z-40 flex min-h-(--demo-bar-height) items-center gap-(--spacing-xs) border-t border-(--border-default) bg-(--bg-surface-raised) px-(--spacing-md) py-(--spacing-xs)"
  >
    <Tooltip :content="expanded ? t.hide : t.show">
      <IconButton
        :icon="expanded ? 'az az-x' : 'az az-sliders-horizontal'"
        variant="ghost"
        size="medium"
        :aria-label="expanded ? t.hide : t.show"
        :aria-expanded="expanded"
        :aria-controls="panelId"
        @click="toggleBar"
      />
    </Tooltip>
    <div
      v-show="expanded"
      :id="panelId"
      class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)"
    >
      <DropdownMenu
        side="top"
        align="start"
        @select="onFlow"
      >
        <DropdownMenu.Trigger>
          <Tooltip :content="t.flows">
            <IconButton
              icon="az az-compass"
              variant="outline"
              size="medium"
              :aria-label="t.flows"
            />
          </Tooltip>
        </DropdownMenu.Trigger>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            value="/"
            :label="t.index"
          >
            <template #leading>
              <i
                class="az az-layout-grid"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
        <DropdownMenu.Group
          v-for="group in groups"
          :key="group.area"
          :label="t.areas[group.area]"
        >
          <DropdownMenu.Item
            v-for="flow in group.flows"
            :key="flow.value"
            :value="flow.value"
            :label="flow.label"
          />
        </DropdownMenu.Group>
      </DropdownMenu>
      <Tooltip :content="resolvedTheme === 'dark' ? t.light : t.dark">
        <IconButton
          :icon="resolvedTheme === 'dark' ? 'az az-sun' : 'az az-moon'"
          variant="outline"
          size="medium"
          :aria-label="resolvedTheme === 'dark' ? t.light : t.dark"
          @click="toggleTheme"
        />
      </Tooltip>
      <Tooltip :content="settings.dir === 'rtl' ? t.ltr : t.rtl">
        <IconButton
          icon="az az-arrow-right-left"
          variant="outline"
          size="medium"
          :aria-label="settings.dir === 'rtl' ? t.ltr : t.rtl"
          :aria-pressed="settings.dir === 'rtl'"
          @click="toggleDir"
        />
      </Tooltip>
      <LanguageSelect
        v-model="settings.locale"
        variant="ghost"
        :options="LOCALES"
        :aria-label="t.language"
      />
    </div>
  </nav>
</template>
