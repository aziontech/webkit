import { ref } from 'vue'

import { sampleAccountUsers, sampleTeams } from '../blocks/account-team-permissions.sample'
import type { TeamPermissionsTeam } from '../blocks/account-team-permissions.vue'
import type { EditTeamRecord } from '../blocks/account-team-permissions-edit-team-page.vue'

export const teams = ref<TeamPermissionsTeam[]>(
  sampleTeams.map((team) => ({ ...team, permissions: [...team.permissions] }))
)

export const teamUsers = sampleAccountUsers

export function findTeam(id: string): TeamPermissionsTeam | undefined {
  return teams.value.find((team) => team.id === id)
}

export function teamRecord(team: TeamPermissionsTeam): EditTeamRecord {
  return {
    name: team.name,
    description: team.description,
    active: team.status === 'Active',
    permissions: [...team.permissions],
    members: teamUsers.slice(0, team.members).map((user) => user.email)
  }
}

export function saveTeam(id: string, values: EditTeamRecord): void {
  teams.value = teams.value.map((team) =>
    team.id === id
      ? {
          ...team,
          name: values.name,
          description: values.description,
          permissions: [...values.permissions],
          members: values.members.length,
          status: values.active ? 'Active' : 'Inactive'
        }
      : team
  )
}

export function addTeam(values: Omit<EditTeamRecord, 'members'>): TeamPermissionsTeam {
  const team: TeamPermissionsTeam = {
    id: `team-${Date.now().toString(36)}`,
    name: values.name,
    description: values.description,
    permissions: [...values.permissions],
    members: 0,
    status: values.active ? 'Active' : 'Inactive'
  }
  teams.value = [team, ...teams.value]
  return team
}

export function removeTeam(id: string): void {
  teams.value = teams.value.filter((team) => team.id !== id)
}
