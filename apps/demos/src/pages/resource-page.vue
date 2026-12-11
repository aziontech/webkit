<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { computed, provide, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { resourceTabs } from '../blocks/resource-detail.sample'
  import { type ResourceDetailTab } from '../blocks/resource-detail.vue'
  import ResourceTabBar from '../blocks/resource-detail-resource-tab-bar.vue'
  import ResourceNotFound from '../components/resource-not-found.vue'
  import { ResourcePageInjectionKey } from '../lib/resource-page'
  import { findResource } from '../lib/store'

  const route = useRoute()
  const router = useRouter()
  const record = computed(() => findResource(route.params.id))
  const base = computed(() => `/app/resources/${String(route.params.id)}`)
  const onSettings = computed(() => route.name === 'resource-edit')

  const TABS: { value: ResourceDetailTab; label: string }[] = [
    ...resourceTabs,
    { value: 'settings', label: 'Settings' }
  ]
  const requested = String(globalThis.history?.state?.tab ?? '') as ResourceDetailTab
  const selected = ref<ResourceDetailTab>(
    resourceTabs.some((tab) => tab.value === requested) ? requested : 'overview'
  )
  const dirty = ref(false)

  const tab = computed<ResourceDetailTab>({
    get: () => (onSettings.value ? 'settings' : selected.value),
    set: (value) => {
      if (value === 'settings') {
        router.push(`${base.value}/edit`)
        return
      }
      selected.value = value
      if (onSettings.value) router.push(base.value)
    }
  })

  const { enterFrom } = useEnterFrom(
    TABS.map((item) => item.value),
    tab
  )

  const onTab = (value: string) => {
    tab.value = value as ResourceDetailTab
  }

  provide(ResourcePageInjectionKey, { tab, dirty })

  const breadcrumb = computed(() => [
    { label: 'Resources', href: '/app/resources' },
    { label: record.value?.name ?? 'Not found' }
  ])
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <div
    v-if="record"
    class="flex min-h-0 flex-1 flex-col"
  >
    <h1 class="sr-only">{{ record.name }}</h1>
    <ResourceTabBar
      :model-value="tab"
      :tabs="TABS"
      :dirty-tab="dirty ? 'settings' : ''"
      @update:model-value="onTab"
    />
    <RouterView v-slot="{ Component }">
      <Transition
        mode="out-in"
        enter-active-class="
          data-[enter-from=end]:animate-content-enter-from-end
          data-[enter-from=start]:animate-content-enter-from-start
          not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
        "
      >
        <div
          :key="route.path"
          :data-enter-from="enterFrom ?? undefined"
          class="flex min-h-0 flex-1 flex-col"
        >
          <component :is="Component" />
        </div>
      </Transition>
    </RouterView>
  </div>
  <ResourceNotFound
    v-else
    :id="String(route.params.id)"
  />
</template>
