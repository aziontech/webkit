<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import CreateDrawer, { type CreateDrawerSubmission } from '../blocks/create-drawer.vue'

  const route = useRoute()
  const router = useRouter()
  const open = ref(false)
  const saving = ref(false)

  watch(open, (isOpen) => {
    if (!isOpen && route.name === 'workload-add-domain') router.push('/console/workloads')
  })

  onMounted(() => {
    open.value = true
  })

  const onSubmit = (_event: Event, values: CreateDrawerSubmission) => {
    saving.value = true
    setTimeout(() => {
      saving.value = false
      toast.success(`${values.host} added.`, { closable: true })
      open.value = false
    }, 700)
  }
</script>

<template>
  <div hidden>
    <CreateDrawer
      v-model:open="open"
      :loading="saving"
      @submit="onSubmit"
    >
      <template #trigger />
    </CreateDrawer>
  </div>
</template>
