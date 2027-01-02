<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleDomainOptions } from '../blocks/create-drawer.sample'
  import CreateDrawer, { type CreateDrawerSubmission } from '../blocks/create-drawer.vue'
  import { domainDetails } from '../lib/domains'
  import { addDomain } from '../lib/products'

  const route = useRoute()
  const router = useRouter()
  const open = ref(false)
  const environmentOpen = ref(false)
  const saving = ref(false)
  let leaveTo = '/console/workloads'

  watch(open, (isOpen) => {
    if (!isOpen && route.name === 'workload-add-domain') router.push(leaveTo)
  })

  watch(environmentOpen, (asked) => {
    if (!asked) return
    environmentOpen.value = false
    router.push('/console/settings/environments')
  })

  onMounted(() => {
    open.value = true
  })

  const onSubmit = (_event: Event, values: CreateDrawerSubmission) => {
    saving.value = true
    setTimeout(() => {
      const { domain, ...details } = domainDetails(values)
      addDomain(domain, details)
      saving.value = false
      leaveTo = '/console/domains'
      toast.success(`${values.host} added.`, { closable: true })
      open.value = false
    }, 700)
  }
</script>

<template>
  <div hidden>
    <CreateDrawer
      v-model:open="open"
      v-model:environment-open="environmentOpen"
      v-bind="sampleDomainOptions"
      :loading="saving"
      @submit="onSubmit"
    >
      <template #trigger />
    </CreateDrawer>
  </div>
</template>
