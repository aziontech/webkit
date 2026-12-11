<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { sampleTeams } from '../blocks/account-team-permissions.sample'
  import AccountTeamPermissions, {
    type TeamPermissionsTeam
  } from '../blocks/account-team-permissions.vue'

  const teams = ref<TeamPermissionsTeam[]>([...sampleTeams])
  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onRowAction = (
    _event: Event,
    { value, team }: { value: DropdownMenuItemValue; team: TeamPermissionsTeam }
  ) => {
    if (value === 'duplicate') {
      teams.value = [
        ...teams.value,
        {
          ...team,
          id: `${team.id}-copy-${teams.value.length}`,
          name: `${team.name} copy`,
          members: 0
        }
      ]
      toast.success(`${team.name} duplicated.`, { closable: true })
      return
    }
    if (value === 'edit') toast.info(`Editing ${team.name} is not part of this mock.`)
  }

  const onDelete = (_event: MouseEvent, team: TeamPermissionsTeam) => {
    teams.value = teams.value.filter((item) => item.id !== team.id)
    toast.success(`${team.name} deleted.`, { closable: true })
  }
</script>

<template>
  <AccountTeamPermissions
    :teams="teams"
    :loading="loading"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
