<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import CreateDrawer, { type CreateDrawerSubmission } from '../blocks/create-drawer.vue'
  import { addDomain } from '../lib/domains'

  const route = useRoute()
  const router = useRouter()
  const open = ref(false)
  const saving = ref(false)

  watch(open, (isOpen) => {
    if (!isOpen && route.name === 'domain-create') router.push('/app/domains')
  })

  onMounted(() => {
    open.value = true
  })

  const onSubmit = (_event: Event, values: CreateDrawerSubmission) => {
    saving.value = true
    setTimeout(() => {
      addDomain(values)
      saving.value = false
      toast.success(`${values.host} created.`, { closable: true })
      open.value = false
    }, 700)
  }
</script>

<template>
  <div hidden>
    <CreateDrawer
      v-model:open="open"
      title="Create domain"
      description="Name the address and choose its certificate. Attach it to a workload from the workload's settings."
      submit-label="Create"
      :show-environment="false"
      :loading="saving"
      @submit="onSubmit"
    >
      <template #trigger />
    </CreateDrawer>
  </div>
</template>
