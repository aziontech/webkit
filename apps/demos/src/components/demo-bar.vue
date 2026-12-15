<script setup lang="ts">
  import index from '@aziontech/ui/catalog/demos.json'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import LanguageSelect from '@aziontech/ui/language-select'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref, useId } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { docsDemosHref, flowOf, servedByDocs } from '../lib/docs-demos'
  import { LOCALES, resolvedTheme, settings } from '../lib/settings'
  import { liveResourcePath } from '../lib/store'

  const router = useRouter()
  const route = useRoute()
  const expanded = ref(false)
  const panelId = useId()

  const COPY = {
    en: {
      bar: 'Demo controls',
      show: 'Show demo controls',
      hide: 'Hide demo controls',
      flows: 'Flows',
      index: 'All demos',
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
      light: 'Mudar para o tema claro',
      dark: 'Mudar para o tema escuro',
      rtl: 'Mudar para direita para a esquerda',
      ltr: 'Mudar para esquerda para a direita',
      language: 'Idioma'
    }
  }

  const t = computed(() => (settings.locale === 'pt-BR' ? COPY['pt-BR'] : COPY.en))

  const groups = index.flows.map((flow) => ({
    name: flow.name,
    label: flow.title,
    items: flow.items
  }))

  const onFlow = (_event: unknown, value: unknown) => {
    const target = String(value)
    if (target === '/' && servedByDocs) window.location.assign(docsDemosHref(flowOf(route)))
    else router.push(liveResourcePath(target))
  }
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
          :key="group.name"
          :label="group.label"
        >
          <DropdownMenu.Item
            v-for="item in group.items"
            :key="item.url"
            :value="item.url"
            :label="item.label"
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
