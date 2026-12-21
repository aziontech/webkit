<script setup lang="ts">
  import { computed, ref, watch } from 'vue'

  import { sampleTeams, sampleUsers } from '../blocks/account-users.sample'
  import AccountUsers, {
    type UsersInvitation,
    type UsersRole,
    type UsersUser
  } from '../blocks/account-users.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: requesting, run } = useMockRequest(600)
  const loading = computed(() => state.value === 'loading' || requesting.value)
  const error = computed(() =>
    state.value === 'error' && !requesting.value ? 'The server did not answer.' : ''
  )
  const pending = computed(() => ['loading', 'error'].includes(state.value))

  const recordsOf = (name: string): UsersUser[] =>
    sampleUsers
      .filter((user) => name !== 'empty' || user.owner)
      .map((user) => ({ ...user, teams: [...user.teams] }))

  const users = ref<UsersUser[]>(recordsOf(state.value))
  const rows = computed(() => (pending.value ? [] : users.value))

  watch(state, (name) => {
    users.value = recordsOf(name)
  })

  const onRefresh = () => run(state.value === 'error' ? clear : undefined)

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
    :users="rows"
    :teams="sampleTeams"
    :loading="loading"
    :error="error"
    @refresh="onRefresh"
    @retry="onRefresh"
    @invite="onInvite"
    @role-change="onRoleChange"
    @teams-change="onTeamsChange"
    @remove="onRemove"
  />
</template>
