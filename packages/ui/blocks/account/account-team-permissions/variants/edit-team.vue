<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import EditTeamPage, { type EditTeamRecord } from '../parts/edit-team-page.vue'
  import { sampleEditedTeam } from '../sample'

  const team = ref<EditTeamRecord>(sampleEditedTeam)
  const saving = ref(false)
  const deleting = ref(false)

  const onSubmit = (values: EditTeamRecord) => {
    saving.value = true
    setTimeout(() => {
      team.value = values
      saving.value = false
      toast.success(`Team "${values.name}" updated.`)
    }, 700)
  }

  const onDelete = () => {
    deleting.value = true
    setTimeout(() => {
      deleting.value = false
      toast.success(
        `Team "${team.value.name}" deleted. Its members lost the permissions it granted.`
      )
    }, 700)
  }
</script>

<template>
  <EditTeamPage
    :team="team"
    :saving="saving"
    :deleting="deleting"
    @submit="onSubmit"
    @delete="onDelete"
  />
</template>
