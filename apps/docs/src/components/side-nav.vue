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

  const BACK_CLASS =
    'group relative flex h-8 w-fit max-w-full shrink-0 items-center gap-(--spacing-2xs) ' +
    'mb-(--spacing-sm) ' +
    'rounded-(--shape-control) px-(--spacing-sm) ' +
    'text-(--text-default) ' +
    "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-(--bg-hover) before:opacity-0 before:content-[''] before:transition-opacity " +
    'before:duration-fast-02 before:ease-productive-entrance ' +
    "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-(--bg-active) after:opacity-0 after:content-[''] after:transition-opacity " +
    'after:duration-fast-02 after:ease-productive-entrance ' +
    'hover:before:opacity-100 active:after:opacity-100 ' +
    'motion-reduce:before:transition-none motion-reduce:after:transition-none ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--sidebar-menu-ring-offset,var(--bg-canvas))]'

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
    if (!box) return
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
    :active-id="tree.activeId"
    :lang="lang"
    role="presentation"
    @navigate="onNavigate"
  >
    <SidebarMenuBack :label="tree.label" />
  </SidebarMenuRoot>
  <SidebarMenuRoot
    v-else
    key="still"
    :groups="still.groups"
    :active-id="tree.activeId"
    :lang="lang"
    role="presentation"
  >
    <a
      v-if="still.home"
      :href="still.home"
      :class="BACK_CLASS"
      data-docs-sidebar-back
    >
      <i
        class="az az-chevron-left size-4 shrink-0 leading-none text-[length:inherit] text-(--text-muted) rtl:-scale-x-100"
        aria-hidden="true"
      />
      <span class="min-w-0 truncate text-label-md">{{ backLabel }}</span>
    </a>
  </SidebarMenuRoot>
</template>
