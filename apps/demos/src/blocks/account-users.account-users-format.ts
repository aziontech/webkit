import { type TableColumn } from '@aziontech/ui/table'
import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'
import { type FilteringProperty } from '@aziontech/ui/use-collection'

import type { UsersCopy } from './account-users.users-copy'
import type {
  UsersInvitation,
  UsersRole,
  UsersStatus,
  UsersTeam,
  UsersUser
} from './account-users.vue'

export const USERS_ROLES: { value: Exclude<UsersRole, 'Owner'> }[] = [
  { value: 'Admin' },
  { value: 'Developer' },
  { value: 'Viewer' }
]

export const roleLabel = (copy: UsersCopy, value: UsersRole): string =>
  ({
    Owner: copy.roleOwner,
    Admin: copy.roleAdmin,
    Developer: copy.roleDeveloper,
    Viewer: copy.roleViewer
  })[value] ?? value

export const statusLabel = (copy: UsersCopy, value: UsersStatus): string =>
  ({ Active: copy.statusActive, Invited: copy.statusInvited, Inactive: copy.statusInactive })[
    value
  ] ?? value

/** A user with the role and status as the page names them, for the free-text search. */
export type UsersRow = UsersUser & { roleName: string; statusName: string }

export const usersRowsOf = (copy: UsersCopy, users: UsersUser[]): UsersRow[] =>
  users.map((user) => ({
    ...user,
    roleName: roleLabel(copy, user.role),
    statusName: statusLabel(copy, user.status)
  }))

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
  ({ Active: 'success', Invited: 'warning', Inactive: 'neutral' } as const)[value] ?? 'neutral'

export const teamsLabelOf = (copy: UsersCopy, teams: UsersTeam[], values: string[]): string =>
  values.length
    ? values.map((value) => teams.find((team) => team.value === value)?.label ?? value).join(', ')
    : copy.noTeamAccess

export const usersColumnsOf = (copy: UsersCopy): TableColumn[] => [
  {
    accessorKey: 'name',
    header: copy.name,
    sortable: true,
    principal: true,
    hideable: false
  },
  { accessorKey: 'email', header: copy.email, grow: 2, minWidth: 220 },
  { accessorKey: 'role', header: copy.role, sortable: true, minWidth: 120, narrow: false },
  { accessorKey: 'teams', header: copy.teams, grow: 2, minWidth: 220 },
  {
    accessorKey: 'status',
    header: copy.status,
    sortable: true,
    minWidth: 110,
    narrow: false
  },
  { accessorKey: 'lastActive', header: copy.lastActive, minWidth: 160 },
  { id: 'actions', type: 'action', hideable: false }
]

const optionsOf = <T extends string>(values: T[], labelOf: (value: T) => string) =>
  [...new Set(values)].sort().map((value) => ({ value, label: labelOf(value) }))

export const usersPropertiesOf = (copy: UsersCopy, users: UsersUser[]): FilteringProperty[] => [
  { key: 'name', label: copy.name },
  { key: 'email', label: copy.email },
  {
    key: 'role',
    label: copy.role,
    options: optionsOf(
      users.map((user) => user.role),
      (value) => roleLabel(copy, value)
    )
  },
  {
    key: 'status',
    label: copy.status,
    options: optionsOf(
      users.map((user) => user.status),
      (value) => statusLabel(copy, value)
    )
  }
]

const ROW_CONTROLS = 'a, button, input, select, textarea, [role="combobox"], [role="button"]'

export const fromRowControl = (event: MouseEvent | KeyboardEvent): boolean =>
  event instanceof MouseEvent &&
  (event.target instanceof Element ? event.target.closest(ROW_CONTROLS) !== null : true)

export const invitedUserOf = (
  count: number,
  { email, role, teams }: UsersInvitation
): UsersUser => ({
  id: `u-${count + 1}-${email}`,
  name: '',
  email,
  owner: false,
  role,
  teams,
  status: 'Invited',
  lastActive: null
})
