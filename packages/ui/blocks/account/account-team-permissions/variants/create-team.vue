<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onBeforeUnmount, ref } from 'vue'

  import CreateTeamPage, { type CreateTeamValues } from '../parts/create-team-page.vue'

  const saving = ref(false)
  // The sample request answers after a delay; leaving the page drops it.
  let timer: ReturnType<typeof setTimeout> | undefined
  onBeforeUnmount(() => clearTimeout(timer))

  const onSubmit = (values: CreateTeamValues) => {
    saving.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      saving.value = false
      toast.success(`Team "${values.name}" created with ${values.permissions.length} permissions.`)
    }, 700)
  }
</script>

<template>
  <CreateTeamPage
    :saving="saving"
    @submit="onSubmit"
  />
</template>
