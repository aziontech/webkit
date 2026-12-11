<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { installLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { computed, onBeforeUnmount, provide, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import type { FunctionEditorValues } from '../blocks/edit-function.vue'
  import ResourceTabBar from '../blocks/resource-detail-resource-tab-bar.vue'
  import FunctionNotFound from '../components/function-not-found.vue'
  import { FunctionPageInjectionKey } from '../lib/function-page'
  import {
    findFunction,
    functionPath,
    type FunctionRecord,
    functions,
    saveFunction
  } from '../lib/functions'

  type FunctionTab = 'overview' | 'code' | 'settings'

  const TABS: { value: FunctionTab; label: string; route: string }[] = [
    { value: 'overview', label: 'Overview', route: 'function' },
    { value: 'code', label: 'Code', route: 'function-code' },
    { value: 'settings', label: 'Settings', route: 'function-settings' }
  ]

  const route = useRoute()
  const router = useRouter()

  const name = computed(() => String(route.params.name ?? ''))
  const renamedId = ref('')
  const record = computed(
    () =>
      findFunction(name.value) ??
      functions.value.find((item) => renamedId.value !== '' && item.id === renamedId.value)
  )
  watch(name, () => {
    renamedId.value = ''
  })
  const base = computed(() => functionPath(record.value?.name ?? name.value))

  const tab = computed<FunctionTab>({
    get: () => TABS.find((item) => item.route === route.name)?.value ?? 'overview',
    set: (value) => {
      void router.push(value === 'overview' ? base.value : `${base.value}/${value}`)
    }
  })

  const { enterFrom } = useEnterFrom(
    TABS.map((item) => item.value),
    tab
  )

  const onTab = (value: string) => {
    tab.value = value as FunctionTab
  }

  const removeLeaveGuard = installLeaveGuard(router)
  onBeforeUnmount(removeLeaveGuard)

  const saving = ref(false)
  const dirtyTab = ref('')

  const save = (values: FunctionEditorValues) => {
    if (saving.value || !record.value) return
    const from = record.value.name
    saving.value = true
    setTimeout(() => {
      if (values.name !== from) renamedId.value = record.value?.id ?? ''
      saveFunction(from, values)
      saving.value = false
      if (values.name !== from)
        void router.replace(route.path.replace(functionPath(from), functionPath(values.name)))
    }, 900)
  }

  provide(FunctionPageInjectionKey, {
    record: computed(() => record.value as FunctionRecord),
    saving,
    dirtyTab,
    save
  })

  const breadcrumb = computed(() => [
    { label: 'Functions', href: '/app/functions' },
    { label: record.value?.name ?? 'Not found' }
  ])
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <div
    v-if="record"
    data-layout-fill
    class="relative flex min-h-0 flex-1 flex-col"
  >
    <h1 class="sr-only">{{ record.name }}</h1>
    <ResourceTabBar
      :model-value="tab"
      :tabs="TABS"
      :dirty-tab="dirtyTab"
      @update:model-value="onTab"
    />

    <section class="relative flex min-h-0 flex-1 flex-col">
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
            class="flex min-h-0 flex-1 flex-col overflow-y-auto"
          >
            <component :is="Component" />
          </div>
        </Transition>
      </RouterView>
    </section>
  </div>
  <FunctionNotFound
    v-else
    :name="name"
  />
</template>
