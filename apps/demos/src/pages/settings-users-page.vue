<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleTeams, sampleUsers } from '../blocks/account-users.sample'
  import AccountUsers, {
    type UsersInvitation,
    type UsersRole,
    type UsersUser
  } from '../blocks/account-users.vue'

  const users = ref<UsersUser[]>(sampleUsers.map((user) => ({ ...user, teams: [...user.teams] })))

  const update = (id: string, change: Partial<UsersUser>) => {
    users.value = users.value.map((user) => (user.id === id ? { ...user, ...change } : user))
  }

  const onInvite = (_event: Event, values: UsersInvitation) => {
    users.value = [
      ...users.value,
      {
        id: `user-${Date.now().toString(36)}`,
        name: '',
        email: values.email,
        owner: false,
        role: values.role,
        teams: [...values.teams],
        status: 'Invited',
        lastActive: null
      }
    ]
  }

  const onRoleChange = (_event: Event, { user, role }: { user: UsersUser; role: UsersRole }) => {
    update(user.id, { role })
  }

  const onTeamsChange = ({ user, teams }: { user: UsersUser; teams: string[] }) => {
    update(user.id, { teams: [...teams] })
  }

  const onRemove = (_event: Event, user: UsersUser) => {
    users.value = users.value.filter((item) => item.id !== user.id)
  }
</script>

<template>
  <AccountUsers
    :users="users"
    :teams="sampleTeams"
    @invite="onInvite"
    @role-change="onRoleChange"
    @teams-change="onTeamsChange"
    @remove="onRemove"
  />
</template>
