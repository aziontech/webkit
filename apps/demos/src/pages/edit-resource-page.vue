<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'

  import ResourceNotFound from '../blocks/detail-resource-resource-not-found.vue'
  import { sampleProject } from '../blocks/edit-resource.sample'
  import EditResource, {
    type EditResourceProject,
    type EditResourceTab
  } from '../blocks/edit-resource.vue'
  import { findResource, updateResource } from '../lib/store'

  const route = useRoute()
  const router = useRouter()
  const record = findResource(route.params.id)
  const saving = ref(false)
  const saved = ref(false)
  const pageEl = ref<InstanceType<typeof EditResource> | null>(null)

  onBeforeRouteLeave(() => saved.value || (pageEl.value?.confirmLeave() ?? true))

  const project = ref<EditResourceProject>({
    ...sampleProject,
    name: record?.name ?? '',
    active: record?.status === 'Live'
  })

  const tab = computed<EditResourceTab>({
    get: (): EditResourceTab => 'settings',
    set: (value: EditResourceTab) => {
      if (value === 'settings' || !record) return
      router.push(`/console/resources/${record.id}${value === 'overview' ? '' : `/${value}`}`)
    }
  })

  const breadcrumb = computed(() => [
    { label: 'Resources', href: '/console/resources' },
    record
      ? { label: record.name, href: `/console/resources/${record.id}` }
      : { label: 'Not found' }
  ])

  const onSubmit = (_event: Event, values: EditResourceProject) => {
    if (!record) return
    saving.value = true
    setTimeout(() => {
      project.value = values
      saving.value = false
      saved.value = true
      updateResource(record.id, {
        name: values.name.trim(),
        status: values.active ? 'Live' : 'Inactive'
      })
      toast.success(`${values.name.trim()} saved.`, { closable: true })
      router.push(`/console/resources/${record.id}`)
    }, 900)
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <EditResource
    v-if="record"
    ref="pageEl"
    v-model:tab="tab"
    :resource="project"
    :loading="saving"
    @submit="onSubmit"
  />
  <ResourceNotFound
    v-else
    :name="String(route.params.id)"
    resources-href="/console/resources"
    :show-breadcrumb="false"
  />
</template>
