<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onUnmounted, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleProject } from '../blocks/edit-resource.sample'
  import EditResource, { type EditResourceProject } from '../blocks/edit-resource.vue'
  import { useResourcePage } from '../lib/resource-page'
  import { findResource, updateResource } from '../lib/store'

  const route = useRoute()
  const router = useRouter()
  const { dirty } = useResourcePage()
  const record = findResource(route.params.id)
  const saving = ref(false)

  onUnmounted(() => {
    dirty.value = false
  })

  const project = ref<EditResourceProject>({
    ...sampleProject,
    name: record?.name ?? '',
    active: record?.status === 'Live'
  })

  const onSubmit = (_event: Event, values: EditResourceProject) => {
    if (!record) return
    saving.value = true
    setTimeout(() => {
      project.value = values
      saving.value = false
      updateResource(record.id, {
        name: values.name.trim(),
        status: values.active ? 'Live' : 'Inactive'
      })
      toast.success(`${values.name.trim()} was saved.`, { closable: true })
      router.push(`/app/resources/${record.id}`)
    }, 900)
  }
</script>

<template>
  <EditResource
    v-if="record"
    v-model:dirty="dirty"
    :resource="project"
    :loading="saving"
    @submit="onSubmit"
  />
</template>
