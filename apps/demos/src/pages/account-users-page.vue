<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { displayName } from '../blocks/account-users.account-users-format'
  import { sampleInviteTeams, sampleTeams, sampleUsers } from '../blocks/account-users.sample'
  import AccountUsers, {
    type UsersInvitation,
    type UsersRole,
    type UsersUser
  } from '../blocks/account-users.vue'

  const users = ref<UsersUser[]>([...sampleUsers])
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

  const onInvite = (_event: Event, { email }: UsersInvitation) => {
    toast.success(`Invitation sent to ${email}.`, {
      description: 'The link expires in 7 days.',
      closable: true
    })
  }

  const onRoleChange = (_event: Event, { user, role }: { user: UsersUser; role: UsersRole }) => {
    toast.success(`${displayName(user)} is now ${role}.`, { closable: true })
  }

  const onTeamsChange = ({ user }: { user: UsersUser; teams: string[] }) => {
    toast.success(`Teams updated for ${displayName(user)}.`, { closable: true })
  }

  const onResendInvitation = (_event: Event, user: UsersUser) => {
    toast.success(`Invitation sent again to ${user.email}.`, { closable: true })
  }

  const onRemove = (_event: Event, user: UsersUser) => {
    toast.success(
      user.status === 'Invited'
        ? `Invitation to ${user.email} canceled.`
        : `${displayName(user)} removed from the account.`,
      { closable: true }
    )
  }

  const onDeactivate = (_event: Event, user: UsersUser) => {
    toast.success(`${displayName(user)} is deactivated.`, { closable: true })
  }

  const onReactivate = (_event: Event, user: UsersUser) => {
    toast.success(`${displayName(user)} is active again.`, { closable: true })
  }
</script>

<template>
  <AccountUsers
    :users="users"
    :teams="sampleTeams"
    :invite-teams="sampleInviteTeams"
    :loading="loading"
    @refresh="refresh"
    @retry="refresh"
    @invite="onInvite"
    @role-change="onRoleChange"
    @teams-change="onTeamsChange"
    @resend-invitation="onResendInvitation"
    @remove="onRemove"
    @deactivate="onDeactivate"
    @reactivate="onReactivate"
  />
</template>
