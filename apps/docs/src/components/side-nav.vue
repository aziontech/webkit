<script setup lang="ts">
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
  import {
    type ComponentPublicInstance,
    computed,
    defineAsyncComponent,
    hydrateOnIdle,
    nextTick,
    onMounted,
    ref,
    watch
  } from 'vue'
  import { useRoute } from 'vue-router'

  import { activeArea } from '../lib/active-area'
  import { messages } from '../lib/i18n'
  import {
    blockGroups,
    brandGroups,
    componentGroups,
    contentGroups,
    foundationGroups,
    patternGroups,
    productUiGroup,
    startGroups,
    templatesGroups,
    websiteGroups
  } from '../lib/nav'

  const SideNavGroup = defineAsyncComponent({
    loader: () => import('./side-nav-group.vue'),
    hydrate: hydrateOnIdle()
  })

  const route = useRoute()

  const groups = computed(() => {
    const t = messages.value
    const path = route.path
    const area = activeArea(path)
    if (area === 'product-ui') {
      const lead = productUiGroup(t)
      if (path.startsWith('/components')) return [lead, ...componentGroups('product-ui')]
      if (path.startsWith('/blocks')) return [lead, ...blockGroups()]
      if (path.startsWith('/patterns')) return [lead, ...patternGroups(t.patternGroups)]
      return [lead]
    }
    if (area === 'website') return websiteGroups(t)
    if (area === 'brand') return brandGroups(t)
    if (area === 'content') return contentGroups(t)
    if (area === 'templates') return templatesGroups(t)
    if (area === 'foundations') return foundationGroups(t)
    return startGroups(t)
  })

  const rootEl = ref<ComponentPublicInstance | null>(null)

  async function revealActive() {
    await nextTick()
    const root = rootEl.value?.$el as HTMLElement | undefined
    const item = root?.querySelector<HTMLElement>('[aria-current="page"]')
    let box = item?.parentElement ?? null
    while (box && box.scrollHeight <= box.clientHeight) box = box.parentElement
    if (!item || !box) return
    const top = item.getBoundingClientRect().top - box.getBoundingClientRect().top
    if (top < 0 || top + item.offsetHeight > box.clientHeight)
      box.scrollTop += top - box.clientHeight / 2
  }

  onMounted(() => {
    requestAnimationFrame(revealActive)
  })

  const current = computed(() => route.path.replace(/\/$/, '') || '/')

  watch(current, revealActive)
</script>

<template>
  <SidebarMenuRoot
    ref="rootEl"
    role="presentation"
  >
    <SideNavGroup
      v-for="group in groups"
      :key="group.label"
      :label="group.label"
      :items="group.items"
      :current="current"
    />
  </SidebarMenuRoot>
</template>
