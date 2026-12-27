<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onScopeDispose, ref } from 'vue'

  import { PAGE_COPY } from '../lib/page-copy'
  import CreateServiceForm, {
    type CreateServiceProps,
    type CreateServiceValues
  } from '../parts/create-service-form.vue'
  import { sampleAccount } from '../sample'

  withDefaults(defineProps<Pick<CreateServiceProps, 'validated'>>(), { validated: false })

  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = (_event: Event, values: CreateServiceValues) => {
    loading.value = true
    timer = setTimeout(() => {
      loading.value = false
      toast.success(PAGE_COPY.created(values.name))
    }, 900)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <CreateServiceForm
    :account="sampleAccount"
    data-block="create/create-page"
    :validated="validated"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
