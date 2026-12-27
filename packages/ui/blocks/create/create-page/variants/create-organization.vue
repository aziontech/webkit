<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onScopeDispose, ref } from 'vue'

  import { PAGE_COPY } from '../lib/page-copy'
  import CreateOrganizationForm, {
    type CreateOrganizationValues
  } from '../parts/create-organization-form.vue'
  import { sampleOrganizations, sampleOwner } from '../sample'

  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = (_event: Event, values: CreateOrganizationValues) => {
    loading.value = true
    timer = setTimeout(() => {
      loading.value = false
      toast.success(PAGE_COPY.created(values.name), {
        description: PAGE_COPY.organizationCreated(values.workspace)
      })
    }, 900)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <CreateOrganizationForm
    :owner="sampleOwner"
    :taken-names="sampleOrganizations"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
