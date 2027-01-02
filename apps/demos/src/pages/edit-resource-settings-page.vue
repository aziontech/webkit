<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import ResourceNotFound from '../blocks/detail-resource-resource-not-found.vue'
  import { sampleProject } from '../blocks/edit-resource.sample'
  import EditResource, {
    type EditResourceProject,
    type EditResourceTab
  } from '../blocks/edit-resource.vue'
  import { useSettledLeave } from '../lib/leave'
  import { resourceEvents, resourceMetrics } from '../lib/observe'
  import { copyResourceUrl } from '../lib/resource-actions'
  import { findProjectRecord } from '../lib/resource-tabs'
  import { ensureResource, findResource, updateResource } from '../lib/store'

  const route = useRoute()
  const router = useRouter()
  const { leaveLater } = useSettledLeave()
  const isProject = route.name === 'project-settings'
  const found = isProject ? findProjectRecord(route.params.id) : findResource(route.params.id)
  const record = found && ensureResource(found)
  const path = `/console/${isProject ? 'projects' : 'resources'}/${record?.id ?? ''}`
  const saving = ref(false)

  const project = ref<EditResourceProject>({
    ...sampleProject,
    name: record?.name ?? '',
    active: record?.status === 'Live'
  })

  const tab = computed<EditResourceTab>({
    get: (): EditResourceTab => 'settings',
    set: (value: EditResourceTab) => {
      if (value === 'settings' || !record) return
      router.push(value === 'overview' ? path : `${path}/${value}`)
    }
  })

  const breadcrumb = computed(() => [
    isProject
      ? { label: 'Home', href: '/console' }
      : { label: 'Resources', href: '/console/resources' },
    record ? { label: record.name, href: path } : { label: 'Not found' }
  ])

  const onResourceAction = (_event: Event, value: unknown) => {
    if (value === 'copy-url' && record)
      void copyResourceUrl(record.domain).then(({ kind, text }) =>
        toast[kind](text, { closable: true })
      )
  }

  const onSubmit = (_event: Event, values: EditResourceProject) => {
    if (!record) return
    const leaveSettings = leaveLater()
    saving.value = true
    setTimeout(() => {
      project.value = values
      saving.value = false
      updateResource(record.id, {
        name: values.name.trim(),
        status: values.active ? 'Live' : 'Inactive'
      })
      toast.success(`${values.name.trim()} saved.`, { closable: true })
      leaveSettings(path)
    }, 900)
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <EditResource
    v-if="record"
    v-model:tab="tab"
    :resource="project"
    :loading="saving"
    :domain="record.deployed ? record.domain : ''"
    :logs-href="resourceEvents(path, record.name)"
    :metrics-href="resourceMetrics(path, record.name)"
    @resource-action="onResourceAction"
    @submit="onSubmit"
  />
  <ResourceNotFound
    v-else
    :name="String(route.params.id)"
    resources-href="/console/resources"
    :show-breadcrumb="false"
  />
</template>
