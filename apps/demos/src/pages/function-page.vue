<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed, provide, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { RESOURCE_COPY, resourceMenu } from '../blocks/detail-resource.resource-copy'
  import ResourceTabBar from '../blocks/detail-resource-resource-tab-bar.vue'
  import type { FunctionEditorValues } from '../blocks/edit-function.vue'
  import FunctionNotFound from '../components/function-not-found.vue'
  import { FunctionPageInjectionKey } from '../lib/function-page'
  import {
    findFunction,
    functionPath,
    type FunctionRecord,
    functions,
    saveFunction
  } from '../lib/functions'
  import { eventsOf, metricsOf } from '../lib/observe'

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

  const menu = resourceMenu(RESOURCE_COPY, {
    items: [
      { value: 'copy-id', label: 'Copy function ID', icon: 'az az-copy' },
      { value: 'invocations', label: 'Invocations', icon: 'az az-wave-pulse' },
      { value: 'source', label: 'Source files', icon: 'az az-folder' },
      { value: 'get-started', label: 'Deploy from the CLI', icon: 'az az-terminal' }
    ]
  })

  const onFunctionAction = async (_event: Event, value: unknown) => {
    if (value === 'invocations') void router.push(`${base.value}/invocations`)
    if (value === 'source') void router.push(`${base.value}/source`)
    if (value === 'get-started') void router.push(`${base.value}/get-started`)
    if (value !== 'copy-id' || !record.value) return
    if (await copyText(record.value.id)) toast.success('Function ID copied.', { closable: true })
    else toast.error('The function ID could not be copied.', { closable: true })
  }

  const { enterFrom } = useEnterFrom(
    TABS.map((item) => item.value),
    tab
  )

  const onTab = (value: string) => {
    tab.value = value as FunctionTab
  }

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
    { label: 'Functions', href: '/console/functions' },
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
    <ResourceTabBar
      :heading="record.name"
      :model-value="tab"
      :tabs="TABS"
      :dirty-tab="dirtyTab"
      :menu="menu"
      :logs-href="eventsOf('function', record.name)"
      :metrics-href="metricsOf('function', record.name)"
      menu-label="Function actions"
      @menu-select="onFunctionAction"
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
