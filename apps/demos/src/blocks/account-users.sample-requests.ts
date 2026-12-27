import { toast } from '@aziontech/ui/toast'
import { reactive } from 'vue'

import { displayName, invitedUserOf, roleLabel, teamsLabelOf } from './account-users.account-users-format'
import { sampleInviteTeams, sampleTeams, sampleUsers } from './account-users.sample'
import { USERS_COPY as copy } from './account-users.users-copy'
import type { UsersInvitation, UsersRole, UsersUser } from './account-users.vue'

export function useSampleUsers() {
  const page = reactive({
    users: sampleUsers,
    teams: sampleTeams,
    inviteTeams: sampleInviteTeams
  })

  const patch = (id: string, change: Partial<UsersUser>) => {
    page.users = page.users.map((user) => (user.id === id ? { ...user, ...change } : user))
  }
  const change = (user: UsersUser, next: Partial<UsersUser>) => {
    const before = page.users.find((item) => item.id === user.id)
    patch(user.id, next)
    return [{ label: copy.undo, onClick: () => patch(user.id, before ?? {}) }]
  }

  const invite = (_event: Event, values: UsersInvitation) => {
    page.users = [...page.users, invitedUserOf(page.users.length, values)]
    toast.success(copy.invitationSent(values.email), {
      description: copy.invitationSentDescription(
        roleLabel(copy, values.role),
        teamsLabelOf(copy, page.teams, values.teams)
      )
    })
  }

  const changeRole = (_event: Event, { user, role }: { user: UsersUser; role: UsersRole }) => {
    const actions = change(user, { role })
    toast.success(copy.roleChanged(displayName(user), roleLabel(copy, role)), {
      description: copy.roleChangedDescription,
      actions
    })
  }

  const changeTeams = ({ user, teams }: { user: UsersUser; teams: string[] }) => {
    const actions = change(user, { teams })
    toast.success(copy.teamsUpdated(displayName(user)), {
      description: teams.length
        ? copy.teamsUpdatedDescription(teamsLabelOf(copy, page.teams, teams))
        : copy.teamsRemovedDescription,
      id: `teams-${user.id}`,
      actions
    })
  }

  const resend = (_event: Event, user: UsersUser) =>
    toast.success(copy.invitationResent(user.email), {
      description: copy.invitationResentDescription
    })

  const deactivate = (_event: Event, user: UsersUser) => {
    patch(user.id, { status: 'Inactive' })
    toast.success(copy.deactivated(displayName(user)), {
      description: copy.deactivatedDescription
    })
  }

  const reactivate = (_event: Event, user: UsersUser) => {
    patch(user.id, { status: 'Active' })
    toast.success(copy.reactivated(displayName(user)), {
      description: copy.reactivatedDescription
    })
  }

  const remove = (_event: Event, user: UsersUser) => {
    page.users = page.users.filter((item) => item.id !== user.id)
    toast.success(
      user.status === 'Invited'
        ? copy.invitationCancelled(user.email)
        : copy.userRemoved(displayName(user))
    )
  }

  return {
    page,
    on: {
      invite,
      'role-change': changeRole,
      'teams-change': changeTeams,
      'resend-invitation': resend,
      deactivate,
      reactivate,
      remove
    }
  }
}
