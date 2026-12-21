<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { toast } from '@aziontech/ui/toast'
  import { useRouter } from 'vue-router'

  import AccountTeamPermissions, {
    type TeamPermissionsTeam
  } from '../blocks/account-team-permissions.vue'
  import { addTeam, findTeam, removeTeam, teamRecord, teams } from '../lib/account'
  import { useMockRequest } from '../lib/mock-request'

  const router = useRouter()
  const { loading, run } = useMockRequest(600)

  const onRowAction = (
    _event: Event,
    { value, team }: { value: DropdownMenuItemValue; team: TeamPermissionsTeam }
  ) => {
    if (value === 'edit') {
      router.push(`/console/settings/teams/${team.id}`)
      return
    }
    if (value === 'duplicate') {
      const source = findTeam(team.id)
      if (!source) return
      const { members: _members, ...values } = teamRecord(source)
      const copy = addTeam({ ...values, name: `${source.name} copy` })
      toast.success(`Team "${copy.name}" created.`, { closable: true })
    }
  }

  const onDelete = (_event: MouseEvent, team: TeamPermissionsTeam) => {
    removeTeam(team.id)
    toast.success(`Team "${team.name}" deleted.`, { closable: true })
  }
</script>

<template>
  <AccountTeamPermissions
    :teams="teams"
    :loading="loading"
    @refresh="run()"
    @retry="run()"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
