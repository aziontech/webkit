<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import EditTeamPage, {
    type EditTeamRecord
  } from '../blocks/account-team-permissions-edit-team-page.vue'
  import { findTeam, removeTeam, saveTeam, teamRecord, teamUsers } from '../lib/account'

  const route = useRoute()
  const router = useRouter()
  const id = computed(() => String(route.params.id ?? ''))
  const team = computed(() => {
    const found = findTeam(id.value)
    return found ? teamRecord(found) : undefined
  })
  const saving = ref(false)
  const deleting = ref(false)

  const onSubmit = (values: EditTeamRecord) => {
    saving.value = true
    setTimeout(() => {
      saveTeam(id.value, values)
      saving.value = false
      toast.success(`Team "${values.name}" updated.`, { closable: true })
    }, 700)
  }

  const onDelete = () => {
    const name = team.value?.name ?? ''
    deleting.value = true
    setTimeout(() => {
      removeTeam(id.value)
      deleting.value = false
      toast.success(`Team "${name}" deleted.`, { closable: true })
      router.push('/app/settings/teams')
    }, 700)
  }
</script>

<template>
  <EditTeamPage
    v-if="team"
    :key="id"
    :team="team"
    :users="teamUsers"
    :saving="saving"
    :deleting="deleting"
    @submit="onSubmit"
    @delete="onDelete"
  />
</template>
