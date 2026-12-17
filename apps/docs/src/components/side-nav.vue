<script setup lang="ts">
  import type { SidebarMenuNode } from '@aziontech/ui/sidebar-menu'
  import SidebarMenuBack from '@aziontech/ui/sidebar-menu-back'
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
  import { type ComponentPublicInstance, computed, nextTick, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { activeArea } from '../lib/active-area'
  import { format, messages } from '../lib/i18n'
  import { nav } from '../lib/nav'
  import { fullSidebarTree, sidebarTree } from '../lib/sidebar-tree'

  const props = withDefaults(defineProps<{ levels?: 'area' | 'all' }>(), { levels: 'area' })

  const route = useRoute()
  const router = useRouter()

  const current = computed(() => route.path.replace(/\/$/, '') || '/')

  const area = computed(() => activeArea(current.value))

  const tree = computed(() =>
    (props.levels === 'all' ? fullSidebarTree : sidebarTree)(
      nav,
      messages,
      area.value,
      current.value
    )
  )

  const backTarget = computed(() =>
    props.levels === 'all' && path.value.length > 1 ? '' : tree.value.label
  )

  const backLabel = computed(() =>
    backTarget.value ? format(messages.backTo, { label: backTarget.value }) : undefined
  )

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
    ref="rootEl"
    v-model:path="path"
    v-model:open-keys="openKeys"
    :groups="tree.groups"
    :active-key="tree.activeKey"
    role="presentation"
    @navigate="onNavigate"
  >
    <SidebarMenuBack
      v-if="backLabel"
      key="named"
      :label="backTarget"
    >
      {{ backLabel }}
    </SidebarMenuBack>
    <SidebarMenuBack
      v-else
      key="level"
    />
  </SidebarMenuRoot>
</template>
