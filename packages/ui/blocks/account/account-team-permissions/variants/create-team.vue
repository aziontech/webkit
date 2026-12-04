<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import CreateTeamPage, { type CreateTeamValues } from '../parts/create-team-page.vue'

  const saving = ref(false)

  const onSubmit = (values: CreateTeamValues) => {
    saving.value = true
    setTimeout(() => {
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
