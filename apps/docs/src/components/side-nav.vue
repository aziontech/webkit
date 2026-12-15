<script setup lang="ts">
  import type { SidebarMenuNode } from '@aziontech/ui/sidebar-menu'
  import SidebarMenuBack from '@aziontech/ui/sidebar-menu-back'
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
  import { type ComponentPublicInstance, computed, nextTick, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { activeArea } from '../lib/active-area'
  import { englishOnlyLang, isEnglishOnly } from '../lib/areas'
  import { format, pageMessages } from '../lib/i18n'
  import { nav } from '../lib/nav'
  import { settings } from '../lib/settings'
  import { openLevel, sidebarTree } from '../lib/sidebar-tree'

  const props = defineProps<{ prerendered?: boolean }>()

  const route = useRoute()
  const router = useRouter()

  const current = computed(() => route.path.replace(/\/$/, '') || '/')

  const area = computed(() => activeArea(current.value))
  const words = pageMessages(() => isEnglishOnly(area.value))
  const lang = computed(() => englishOnlyLang(area.value, settings.locale))

  const tree = computed(() =>
    sidebarTree(nav, words.value, area.value, current.value, settings.locale)
  )

  const live = ref(!props.prerendered || import.meta.env.DEV)

  const still = computed(() => openLevel(tree.value))
  const backLabel = computed(() => format(words.value.backTo, { label: tree.value.label }))

  const path = ref<string[]>([...tree.value.path])
  const openKeys = ref<string[]>([])

  const rootEl = ref<ComponentPublicInstance | null>(null)

  const shownCurrent = (root: HTMLElement) =>
    [...root.querySelectorAll<HTMLElement>('[aria-current="page"]')].find(
      (item) => !item.closest('[aria-hidden="true"],[inert]')
    )

  async function revealActive(attempt = 0) {
    await nextTick()
    const root = rootEl.value?.$el as HTMLElement | undefined
    const item = root ? shownCurrent(root) : undefined
    if (!item) {
      if (attempt < 3) requestAnimationFrame(() => void revealActive(attempt + 1))
      return
    }
    let box = item.parentElement
    while (box && box.scrollHeight <= box.clientHeight) box = box.parentElement
    if (!box || box === document.scrollingElement || box === document.body) return
    const top = item.getBoundingClientRect().top - box.getBoundingClientRect().top
    if (top < 0 || top + item.offsetHeight > box.clientHeight)
      box.scrollTop += top - box.clientHeight / 2
  }

  watch(current, () => {
    path.value = [...tree.value.path]
    void revealActive()
  })

  onMounted(() => {
    live.value = true
    requestAnimationFrame(() => void revealActive())
  })

  function onNavigate(event: MouseEvent, node: SidebarMenuNode) {
    if (!node.href || event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    void router.push(node.href)
  }
</script>

<template>
  <SidebarMenuRoot
    v-if="live"
    key="live"
    ref="rootEl"
    v-model:path="path"
    v-model:open-keys="openKeys"
    :groups="tree.groups"
    :active-key="tree.activeKey"
    :lang="lang"
    role="presentation"
    @navigate="onNavigate"
  >
    <SidebarMenuBack :label="tree.label">{{ backLabel }}</SidebarMenuBack>
  </SidebarMenuRoot>
  <SidebarMenuRoot
    v-else
    key="still"
    :groups="still.groups"
    :active-key="tree.activeKey"
    :lang="lang"
    role="presentation"
  >
    <SidebarMenuBack
      v-if="still.home"
      :href="still.home"
      :label="tree.label"
      data-docs-sidebar-back
    >
      {{ backLabel }}
    </SidebarMenuBack>
  </SidebarMenuRoot>
</template>
