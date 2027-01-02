<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'

  import { displayName, teamsLabelOf } from '../blocks/account-users.account-users-format'
  import { sampleTeams, sampleUsers } from '../blocks/account-users.sample'
  import { USERS_COPY } from '../blocks/account-users.users-copy'
  import AccountUsers, {
    type UsersInvitation,
    type UsersRole,
    type UsersUser
  } from '../blocks/account-users.vue'
  import { users as accountUsers } from '../lib/account'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest, useMockSave } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: requesting, run } = useMockRequest(600)
  const { loading: deactivating, run: runDeactivate } = useMockSave()
  const { loading: deleting, run: runRemove } = useMockSave()
  const loading = computed(() => state.value === 'loading' || requesting.value)
  const error = computed(() =>
    state.value === 'error' && !requesting.value ? 'The server did not answer.' : ''
  )
  const pending = computed(() => ['loading', 'error'].includes(state.value))

  const soloUsers = ref<UsersUser[]>(sampleUsers.filter((user) => user.owner))
  const users = computed<UsersUser[]>({
    get: () => (state.value === 'empty' ? soloUsers.value : accountUsers.value),
    set: (next) => {
      if (state.value === 'empty') soloUsers.value = next
      else accountUsers.value = next
    }
  })
  const rows = computed(() => (pending.value ? [] : users.value))

  const onRefresh = () => run(state.value === 'error' ? clear : undefined)

  const update = (id: string, change: Partial<UsersUser>) => {
    users.value = users.value.map((user) => (user.id === id ? { ...user, ...change } : user))
  }

  const savedUser = (id: string) => users.value.find((user) => user.id === id)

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
    toast.success(USERS_COPY.invitationSent(values.email), {
      description: USERS_COPY.invitationSentDescription(
        values.role,
        teamsLabelOf(USERS_COPY, sampleTeams, values.teams)
      ),
      closable: true
    })
  }

  const onResend = (_event: Event, user: UsersUser) => {
    toast.success(USERS_COPY.invitationResent(user.email), {
      description: USERS_COPY.invitationResentDescription,
      closable: true
    })
  }

  const onRoleChange = (_event: Event, { user, role }: { user: UsersUser; role: UsersRole }) => {
    const before = savedUser(user.id)?.role
    update(user.id, { role })
    toast.success(USERS_COPY.roleChanged(displayName(user), role), {
      description: USERS_COPY.roleChangedDescription,
      actions: before
        ? [{ label: USERS_COPY.undo, onClick: () => update(user.id, { role: before }) }]
        : [],
      closable: true
    })
  }

  const onTeamsChange = ({ user, teams }: { user: UsersUser; teams: string[] }) => {
    const before = [...(savedUser(user.id)?.teams ?? [])]
    update(user.id, { teams: [...teams] })
    toast.success(USERS_COPY.teamsUpdated(displayName(user)), {
      description: teams.length
        ? USERS_COPY.teamsUpdatedDescription(teamsLabelOf(USERS_COPY, sampleTeams, teams))
        : USERS_COPY.teamsRemovedDescription,
      id: `teams-${user.id}`,
      actions: [{ label: USERS_COPY.undo, onClick: () => update(user.id, { teams: before }) }],
      closable: true
    })
  }

  const onDeactivate = (_event: Event, user: UsersUser) =>
    runDeactivate(() => {
      update(user.id, { status: 'Inactive' })
      toast.success(USERS_COPY.deactivated(displayName(user)), {
        description: USERS_COPY.deactivatedDescription,
        closable: true
      })
    })

  const onReactivate = (_event: Event, user: UsersUser) => {
    update(user.id, { status: 'Active' })
    toast.success(USERS_COPY.reactivated(displayName(user)), {
      description: USERS_COPY.reactivatedDescription,
      closable: true
    })
  }

  const onRemove = (_event: Event, user: UsersUser) =>
    runRemove(() => {
      users.value = users.value.filter((item) => item.id !== user.id)
      toast.success(
        user.status === 'Invited'
          ? USERS_COPY.invitationCancelled(user.email)
          : USERS_COPY.userRemoved(displayName(user)),
        { closable: true }
      )
    })
</script>

<template>
  <AccountUsers
    :users="rows"
    :teams="sampleTeams"
    :loading="loading"
    :error="error"
    :deactivating="deactivating"
    :deleting="deleting"
    @refresh="onRefresh"
    @retry="onRefresh"
    @invite="onInvite"
    @role-change="onRoleChange"
    @teams-change="onTeamsChange"
    @resend-invitation="onResend"
    @deactivate="onDeactivate"
    @reactivate="onReactivate"
    @remove="onRemove"
  />
</template>
