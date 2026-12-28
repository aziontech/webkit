<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import AccountTeamPermissions, { type TeamPermissionsTeam } from '../account-team-permissions.vue'
  import { sampleTeams } from '../sample'

  const teams = ref<TeamPermissionsTeam[]>(sampleTeams)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: Event, removed: TeamPermissionsTeam) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      teams.value = teams.value.filter((team) => team.id !== removed.id)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <AccountTeamPermissions
    :teams="teams"
    :deleting="deleting"
    @delete="onDelete"
  />
</template>
