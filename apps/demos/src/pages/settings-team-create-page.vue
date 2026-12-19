<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import CreateTeamPage, {
    type CreateTeamValues
  } from '../blocks/account-team-permissions-create-team-page.vue'
  import { addTeam } from '../lib/account'

  const router = useRouter()
  const saving = ref(false)

  const onSubmit = (values: CreateTeamValues) => {
    saving.value = true
    setTimeout(() => {
      const team = addTeam(values)
      saving.value = false
      toast.success(`Team "${team.name}" created.`, { closable: true })
      router.push(`/console/settings/teams/${team.id}`)
    }, 700)
  }
</script>

<template>
  <CreateTeamPage
    class="max-h-(--demo-viewport-height)"
    :saving="saving"
    @submit="onSubmit"
  />
</template>
