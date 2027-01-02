<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import type { CreateDrawerEnvironment, CreateDrawerSubmission } from '../create-drawer.vue'
  import CreateEnvironmentDrawer, {
    type CreateEnvironmentValues
  } from '../parts/create-environment-drawer.vue'
  import { sampleCertificates, sampleConnectedEnvironments, sampleEnvironments } from '../sample'

  const open = ref(false)
  const loading = ref(false)
  const environmentOpen = ref(false)
  const environmentLoading = ref(false)
  const environments = ref<CreateDrawerEnvironment[]>([...sampleEnvironments])

  const onSubmit = (_event: Event, values: CreateDrawerSubmission) => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      open.value = false
      toast.success(`${values.host} added.`)
    }, 600)
  }

  const onCreateEnvironment = (_event: Event, values: CreateEnvironmentValues) => {
    environmentLoading.value = true
    setTimeout(() => {
      environments.value = [
        ...environments.value,
        { value: values.name, label: values.name, deploymentPolicy: values.deploymentPolicy }
      ]
      environmentLoading.value = false
      environmentOpen.value = false
    }, 500)
  }
</script>

<template>
  <CreateEnvironmentDrawer
    v-model:open="open"
    v-model:environment-open="environmentOpen"
    :environments="environments"
    :connected-environments="sampleConnectedEnvironments"
    :certificates="sampleCertificates"
    :loading="loading"
    :environment-loading="environmentLoading"
    @submit="onSubmit"
    @create-environment="onCreateEnvironment"
  />
</template>
