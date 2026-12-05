<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onBeforeUnmount, ref } from 'vue'

  import EditTeamPage, { type EditTeamRecord } from '../parts/edit-team-page.vue'
  import { sampleEditedTeam } from '../sample'

  const team = ref<EditTeamRecord>(sampleEditedTeam)
  const saving = ref(false)
  const deleting = ref(false)
  // The sample request answers after a delay; leaving the page drops it, so no toast is raised for
  // a page that is gone.
  const pending = new Set<ReturnType<typeof setTimeout>>()
  const later = (run: () => void) => {
    const id = setTimeout(() => {
      pending.delete(id)
      run()
    }, 700)
    pending.add(id)
  }
  onBeforeUnmount(() => pending.forEach(clearTimeout))

  const onSubmit = (values: EditTeamRecord) => {
    saving.value = true
    later(() => {
      team.value = values
      saving.value = false
      toast.success(`Team "${values.name}" updated.`)
    })
  }

  const onDelete = () => {
    deleting.value = true
    later(() => {
      deleting.value = false
      toast.success(
        `Team "${team.value.name}" deleted. Its members lost the permissions it granted.`
      )
    })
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
