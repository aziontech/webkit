<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Tag from '@aziontech/ui/tag'
  import { useAsyncRun } from '@aziontech/ui/use-async-run'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import DeployDrawer from '../blocks/resource-detail-deploy-drawer.vue'
  import ProjectDropTarget from '../blocks/resource-detail-project-drop-target.vue'
  import ResourceTabBar from '../blocks/resource-detail-resource-tab-bar.vue'
  import ApplicationNotFound from '../components/application-not-found.vue'
  import { ApplicationPageInjectionKey } from '../lib/application-page'
  import {
    addVersion,
    type Application,
    applicationOrigin,
    applicationPath,
    deployVersion,
    findApplication,
    setVersionComment,
    workingVersion
  } from '../lib/applications'

  type ApplicationTab = 'overview' | 'versions' | 'build' | 'deployments'

  const TABS: { value: ApplicationTab; label: string; route: string }[] = [
    { value: 'overview', label: 'Overview', route: 'application' },
    { value: 'versions', label: 'Versions', route: 'application-versions' },
    { value: 'build', label: 'Build', route: 'application-build' },
    { value: 'deployments', label: 'Deployments', route: 'application-deployments' }
  ]

  const route = useRoute()
  const router = useRouter()

  const name = computed(() => String(route.params.name ?? ''))
  const record = computed(() => findApplication(name.value))
  const base = computed(() => applicationPath(name.value))

  const tab = computed<ApplicationTab>({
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
    tab.value = value as ApplicationTab
  }

  const buildDirty = ref(false)
  const deployOpen = ref(false)
  const deploying = ref(false)
  const dropped = ref('')

  const openDeploy = () => {
    dropped.value = ''
    deployOpen.value = true
  }

  watch(
    () => route.query.deploy,
    (requested) => {
      if (requested !== '1') return
      openDeploy()
      const { deploy: _deploy, ...query } = route.query
      void router.replace({ query })
    },
    { immediate: true }
  )

  const SOURCE_LABEL = {
    cli: 'the linked project',
    drop: 'the last upload',
    platform: 'the working version'
  } as const

  const deploySource = computed(() => {
    if (dropped.value) return dropped.value
    const origin = applicationOrigin(name.value)
    return origin.source === 'git' ? `the ${origin.branch} branch` : SOURCE_LABEL[origin.source]
  })

  const { startRun } = useAsyncRun()

  const runDeploy = () => {
    const application = name.value
    const source = deploySource.value
    const from = workingVersion(application)
    deployOpen.value = false
    startRun(
      {
        id: `application-deploy-${application}`,
        kind: 'deploy',
        label: application,
        success: {
          title: `${application} is live.`,
          description: `A new version built from ${source} serves Production.`
        },
        onEdit: () => void router.push(`${applicationPath(application)}/build`)
      },
      () =>
        new Promise<void>((resolve) => {
          deploying.value = true
          setTimeout(() => {
            const version = addVersion(application, from?.id ?? '')
            setVersionComment(application, version.id, `Deploy from ${source}`)
            deployVersion(application, version.id)
            deploying.value = false
            resolve()
          }, 1500)
        })
    )
  }

  const dragDepth = ref(0)
  const dragging = computed(() => dragDepth.value > 0)

  const hasFiles = (event: DragEvent) =>
    Array.from(event.dataTransfer?.types ?? []).includes('Files')

  const onDragenter = (event: DragEvent) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    dragDepth.value += 1
  }

  const onDragover = (event: DragEvent) => {
    if (hasFiles(event)) event.preventDefault()
  }

  const onDragleave = (event: DragEvent) => {
    if (!hasFiles(event)) return
    dragDepth.value = Math.max(0, dragDepth.value - 1)
  }

  const onDrop = (event: DragEvent) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    dragDepth.value = 0
    const [first] = Array.from(event.dataTransfer?.files ?? [])
    const path = (first as (File & { webkitRelativePath?: string }) | undefined)?.webkitRelativePath
    dropped.value = path?.split('/')[0] || first?.name || 'dropped files'
    deployOpen.value = true
  }

  const dropZoneEl = ref<HTMLElement | null>(null)
  onMounted(() => {
    dropZoneEl.value?.addEventListener('dragenter', onDragenter)
    dropZoneEl.value?.addEventListener('dragover', onDragover)
    dropZoneEl.value?.addEventListener('dragleave', onDragleave)
    dropZoneEl.value?.addEventListener('drop', onDrop)
  })
  onBeforeUnmount(() => {
    dropZoneEl.value?.removeEventListener('dragenter', onDragenter)
    dropZoneEl.value?.removeEventListener('dragover', onDragover)
    dropZoneEl.value?.removeEventListener('dragleave', onDragleave)
    dropZoneEl.value?.removeEventListener('drop', onDrop)
  })

  provide(ApplicationPageInjectionKey, {
    application: computed(() => record.value as Application),
    deploying,
    buildDirty,
    openDeploy
  })

  const breadcrumb = computed(() => [
    { label: 'Applications', href: '/app/applications' },
    { label: record.value?.name ?? 'Not found' }
  ])
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <div
    v-if="record"
    ref="dropZoneEl"
    class="relative flex min-h-0 flex-1 flex-col"
  >
    <h1 class="sr-only">{{ record.name }}</h1>
    <ResourceTabBar
      :model-value="tab"
      :tabs="TABS"
      :dirty-tab="buildDirty ? 'build' : ''"
      @update:model-value="onTab"
    >
      <template #actions>
        <Button
          label="Deploy"
          variant="outline"
          size="medium"
          icon="az az-cloud-upload"
          :loading="deploying"
          @click="openDeploy"
        />
      </template>
    </ResourceTabBar>

    <section class="relative flex min-h-0 flex-1 flex-col">
      <ProjectDropTarget
        :name="record.name"
        :dragging="dragging"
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
    </section>

    <DeployDrawer
      v-model:open="deployOpen"
      :title="`Deploy ${record.name}`"
      @deploy="runDeploy"
    >
      <template #description>
        We build a new version of {{ record.name }} from {{ deploySource }}, then it goes live in
        Production. The deployment that is live keeps serving until the new one is ready.
      </template>
      <dl class="m-0 grid grid-cols-[auto_1fr] gap-x-(--spacing-md) gap-y-(--spacing-xs)">
        <dt class="text-label-sm text-(--text-muted)">Source</dt>
        <dd class="m-0 truncate text-body-sm text-(--text-default)">{{ deploySource }}</dd>
        <dt class="text-label-sm text-(--text-muted)">Environment</dt>
        <dd class="m-0">
          <Tag
            label="Production"
            severity="neutral"
            size="small"
          />
        </dd>
      </dl>
    </DeployDrawer>
  </div>
  <ApplicationNotFound
    v-else
    :name="name"
  />
</template>
