import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type { UsersRole, UsersStatus, UsersTeam, UsersUser } from './account-users.vue'
import type { UsersCopy } from './users-copy'

export const USERS_ROLES: { value: Exclude<UsersRole, 'Owner'> }[] = [
  { value: 'Admin' },
  { value: 'Developer' },
  { value: 'Viewer' }
]

export const roleHintOf = (copy: UsersCopy, value: UsersRole): string =>
  value === 'Owner'
    ? ''
    : { Admin: copy.roleHintAdmin, Developer: copy.roleHintDeveloper, Viewer: copy.roleHintViewer }[
        value
      ]

export const roleSeverity = (value: UsersRole): TagSeverity | undefined =>
  value === 'Owner'
    ? undefined
    : (({ Admin: 'info', Developer: 'neutral', Viewer: 'neutral' } as const)[value] ?? 'neutral')

export const roleVariant = (value: UsersRole): TagVariant | undefined =>
  value === 'Owner' ? 'primary' : undefined

export const displayName = (user: UsersUser): string => user.name || user.email

export const statusSeverity = (value: UsersStatus): TagSeverity =>
  (({ Active: 'success', Invited: 'warning', Inactive: 'neutral' }) as const)[value] ?? 'neutral'

export const teamsLabelOf = (copy: UsersCopy, teams: UsersTeam[], values: string[]): string =>
  values.length
    ? values.map((value) => teams.find((team) => team.value === value)?.label ?? value).join(', ')
    : copy.noTeamAccess
