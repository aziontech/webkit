<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { type PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import { type TableColumn } from '@aziontech/ui/table'
  import { toast } from '@aziontech/ui/toast'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, watch } from 'vue'

  import { tablePreferences } from '../lib/table-preferences'
  import { displayName, teamsLabelOf } from './account-users.account-users-format'
  import { sampleInviteTeams, sampleTeams, sampleUsers } from './account-users.sample'
  import InviteUserDrawer from './account-users-invite-user-drawer.vue'
  import UserProfileDialog from './account-users-user-profile-dialog.vue'
  import UserRoleDialog from './account-users-user-role-dialog.vue'
  import UsersControls from './account-users-users-controls.vue'
  import UsersLoadError from './account-users-users-load-error.vue'
  import UsersTable from './account-users-users-table.vue'

  /** Whether a person can sign in yet. */
  export type UsersStatus = 'Active' | 'Invited' | 'Inactive'
  /** What a person can do on the account. */
  export type UsersRole = 'Owner' | 'Admin' | 'Developer' | 'Viewer'

  /** One person of the account. */
  export interface UsersUser {
    /** Stable key. */
    id: string
    /** Display name; empty until an invited person accepts. */
    name: string
    /** Sign-in email. */
    email: string
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
    /** The account owner, who cannot be edited or removed. */
    owner: boolean
    /** What they can do on the account. */
    role: UsersRole
    /** Values of the teams they belong to. */
    teams: string[]
    /** Whether they can sign in yet. */
    status: UsersStatus
    /** When they were last active; null when never signed in. */
    lastActive: Date | null
  }

  /** A team people can join. */
  export interface UsersTeam {
    /** Stable key stored in a user's teams. */
    value: string
    /** Display name. */
    label: string
  }

  /** What the invite form sends. */
  export interface UsersInvitation {
    /** The address to invite, trimmed and lowercased. */
    email: string
    /** What they can do on the account, chosen in the form. */
    role: Exclude<UsersRole, 'Owner'>
    /** Values of the teams they join. */
    teams: string[]
  }

  export interface UsersProps {
    /** The people of the account. Left out, the sample renders and the block raises its own success toasts; with your users it only emits, and the page toasts once each request resolves. */
    users?: UsersUser[]
    /** Every team of the account. Left out, the sample renders. */
    teams?: UsersTeam[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the users could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
    /** The team values an invitation starts with; left out, the sample's Developers team, or none when `teams` is set. */
    inviteTeams?: string[]
    /** Opens the invite drawer on mount. */
    defaultInviteOpen?: boolean
    /** Opens the Edit role dialog for the user with this id on mount. */
    defaultEditRoleId?: string
    /** Filter tokens applied on mount, for a link that opens the list already filtered. */
    defaultQuery?: PropertyFilterQuery
  }

  const props = withDefaults(defineProps<UsersProps>(), {
    users: undefined,
    teams: undefined,
    loading: false,
    error: '',
    inviteTeams: undefined,
    defaultInviteOpen: false,
    defaultEditRoleId: '',
    defaultQuery: undefined
  })

  const emit = defineEmits<{
    invite: [event: Event, values: UsersInvitation]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'role-change': [event: Event, payload: { user: UsersUser; role: UsersRole }]
    'teams-change': [payload: { user: UsersUser; teams: string[] }]
    'resend-invitation': [event: Event, user: UsersUser]
    remove: [event: Event, user: UsersUser]
    deactivate: [event: Event, user: UsersUser]
    reactivate: [event: Event, user: UsersUser]
  }>()

  const source = computed<UsersUser[]>(
    () => props.users ?? (props.loading || props.error ? [] : sampleUsers)
  )
  const items = ref<UsersUser[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )
  const teamOptions = computed<UsersTeam[]>(() => props.teams ?? sampleTeams)
  const inviteTeams = computed(
    () => props.inviteTeams ?? (props.teams === undefined ? sampleInviteTeams : [])
  )

  const teamsLabel = (values: string[]): string => teamsLabelOf(teamOptions.value, values)

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'email', header: 'Email', grow: 2, minWidth: 220 },
    { accessorKey: 'role', header: 'Role', sortable: true, minWidth: 120, narrow: false },
    { accessorKey: 'teams', header: 'Teams', grow: 2, minWidth: 220 },
    { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 110, narrow: false },
    { accessorKey: 'lastActive', header: 'Last active', minWidth: 160 },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const optionsOf = (key: 'role' | 'status') =>
    [...new Set(source.value.map((user) => user[key]))].sort().map((value) => ({ value }))

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', options: optionsOf('role') },
    { key: 'status', label: 'Status', options: optionsOf('status') }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    matchingItems,
    status,
    clearFilters
  } = useCollection({
    items,
    columns,
    filtering: { fields: ['name', 'email', 'role', 'status'] },
    propertyFiltering: { properties, defaultQuery: props.defaultQuery },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: tablePreferences('account-users')
  })

  const usersTableEl = ref<InstanceType<typeof UsersTable> | null>(null)
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )
  const exportCsv = () => usersTableEl.value?.exportCsv()

  const alone = computed(() => !props.loading && items.value.length === 1 && items.value[0].owner)

  const notify = (...args: Parameters<typeof toast.success>) => {
    if (!props.users) toast.success(...args)
  }

  const replaceUser = (id: string, patch: Partial<UsersUser>): UsersUser | undefined => {
    let updated: UsersUser | undefined
    items.value = items.value.map((user) => {
      if (user.id !== id) return user
      updated = { ...user, ...patch }
      return updated
    })
    return updated
  }

  const changeTeams = (id: string, teams: string[]) => {
    const user = replaceUser(id, { teams })
    if (user) emit('teams-change', { user, teams })
  }

  const setTeams = (user: UsersUser, selected: unknown[]) => {
    const next = selected.map(String)
    const before = [...user.teams]
    changeTeams(user.id, next)
    notify(`Teams updated for ${displayName(user)}.`, {
      description: next.length
        ? `${teamsLabel(next)}. Access changes on their next request.`
        : 'They keep their seat but lose every permission until a team is added.',
      id: `teams-${user.id}`,
      actions: [
        {
          label: 'Undo',
          onClick: () => changeTeams(user.id, before)
        }
      ]
    })
  }

  const pending = ref<UsersUser | null>(null)
  const removeOpen = ref(false)
  const profileOpen = ref(false)
  const roleOpen = ref(false)
  const nextRole = ref<UsersRole>('Developer')
  const openRole = (user: UsersUser) => {
    pending.value = user
    nextRole.value = user.role
    profileOpen.value = false
    roleOpen.value = true
  }
  const setRole = (event: Event, id: string, role: UsersRole) => {
    const user = replaceUser(id, { role })
    if (user) emit('role-change', event, { user, role })
  }
  const saveRole = (event: Event) => {
    const user = pending.value
    if (!user) return
    const before = user.role
    const after = nextRole.value
    roleOpen.value = false
    if (before === after) return
    setRole(event, user.id, after)
    notify(`${displayName(user)} is now ${after}.`, {
      description: 'The new role applies on their next request.',
      actions: [{ label: 'Undo', onClick: (undo: MouseEvent) => setRole(undo, user.id, before) }]
    })
  }

  const setAccess = (event: Event, user: UsersUser, action: 'deactivate' | 'reactivate') => {
    const updated = replaceUser(user.id, {
      status: action === 'deactivate' ? 'Inactive' : 'Active'
    })
    if (!updated) return
    if (action === 'deactivate') emit('deactivate', event, updated)
    else emit('reactivate', event, updated)
    notify(
      action === 'deactivate'
        ? `${displayName(user)} is deactivated.`
        : `${displayName(user)} is active again.`,
      {
        description:
          action === 'deactivate'
            ? "They can't sign in, and keep their role and teams until you reactivate them."
            : 'They can sign in again with the same role and teams.'
      }
    )
  }

  const editOnStart = props.defaultEditRoleId
    ? items.value.find((user) => user.id === props.defaultEditRoleId)
    : undefined
  if (editOnStart) openRole(editOnStart)

  const onAction = (event: Event, value: DropdownMenuItemValue, user: UsersUser) => {
    if (value === 'view') {
      pending.value = user
      profileOpen.value = true
      return
    }
    if (value === 'role') {
      openRole(user)
      return
    }
    if (value === 'resend') {
      emit('resend-invitation', event, user)
      notify(`Invitation sent again to ${user.email}.`, {
        description: 'The earlier link stops working.'
      })
      return
    }
    if (value === 'remove') {
      pending.value = user
      removeOpen.value = true
    }
    if (value === 'deactivate' || value === 'reactivate') setAccess(event, user, value)
  }
  const ROW_CONTROLS = 'a, button, input, select, textarea, [role="combobox"], [role="button"]'
  const fromRowControl = (event: MouseEvent | KeyboardEvent): boolean =>
    event instanceof MouseEvent &&
    (event.target instanceof Element ? event.target.closest(ROW_CONTROLS) !== null : true)
  const onRowOpen = (event: MouseEvent | KeyboardEvent, user: UsersUser) => {
    if (fromRowControl(event)) return
    if (event instanceof MouseEvent && window.getSelection()?.toString()) return
    onAction(event, 'view', user)
  }
  const onRowRemove = (event: KeyboardEvent, user: UsersUser) => {
    if (!user.owner) onAction(event, 'remove', user)
  }
  const remove = (event: Event) => {
    const user = pending.value
    if (!user) return
    items.value = items.value.filter((item) => item.id !== user.id)
    removeOpen.value = false
    emit('remove', event, user)
    notify(
      user.status === 'Invited'
        ? `Invitation to ${user.email} cancelled.`
        : `${displayName(user)} removed from the account.`
    )
  }

  const inviteOpen = ref(props.defaultInviteOpen)
  const openInvite = () => {
    inviteOpen.value = true
  }
  const sendInvite = (event: Event, { email, role, teams }: UsersInvitation) => {
    items.value = [
      ...items.value,
      {
        id: `u-${items.value.length + 1}-${email}`,
        name: '',
        email,
        owner: false,
        role,
        teams,
        status: 'Invited',
        lastActive: null
      }
    ]
    inviteOpen.value = false
    emit('invite', event, { email, role, teams })
    notify(`Invitation sent to ${email}.`, {
      description: `They join as ${role} in ${teamsLabel(teams)} when they accept. The link expires in 7 days.`
    })
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex flex-1 flex-col">
      <PageHeader
        title="Users"
        description="The people who can sign in to this account. Their role decides what they can do on the account; their teams decide which resources they reach."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/users"
            target="_blank"
          />
          <Button
            label="Invite user"
            icon="az az-user-plus"
            variant="primary"
            size="medium"
            @click="openInvite"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
        <UsersControls
          v-if="!error"
          :property-filter-props="propertyFilterProps"
          :preferences-props="preferencesProps"
          :loading="loading"
          :export-disabled="!matchingItems.length"
          @refresh="(event) => emit('refresh', event)"
          @export="exportCsv"
        />

        <UsersLoadError
          v-if="error"
          key="blocked"
          :error="error"
          @retry="(event) => emit('retry', event)"
        />

        <UsersTable
          v-else
          ref="usersTableEl"
          :data-empty="empty || undefined"
          class="data-[empty]:flex-1"
          :table-props="tableProps"
          :pagination-props="paginationProps"
          :loading="loading"
          :team-options="teamOptions"
          @row-click="onRowOpen"
          @row-remove="onRowRemove"
          @action="onAction"
          @teams="setTeams"
          @clear="clearFilters"
        />

        <EmptyState
          v-if="alone && !error"
          size="small"
          icon="az az-users"
          title="You are the only user"
          description="Invite the people you work with and choose the teams that give them access."
        >
          <template #actions>
            <Button
              label="Invite user"
              icon="az az-user-plus"
              variant="secondary"
              size="small"
              @click="openInvite"
            />
          </template>
        </EmptyState>
      </section>
    </div>

    <InviteUserDrawer
      v-model:open="inviteOpen"
      :team-options="teamOptions"
      :default-teams="inviteTeams"
      :emails="items.map((user) => user.email)"
      @send="sendInvite"
    />

    <UserProfileDialog
      v-model:open="profileOpen"
      :pending="pending"
      :team-options="teamOptions"
      @edit-role="openRole"
    />

    <UserRoleDialog
      v-model:open="roleOpen"
      v-model:role="nextRole"
      :pending="pending"
      @save="saveRole"
    />

    <ConfirmDialog
      v-model:open="removeOpen"
      :title="pending?.status === 'Invited' ? 'Cancel invitation' : 'Remove user'"
      :description="
        pending?.status === 'Invited'
          ? `The link sent to ${pending?.email ?? ''} stops working. You can invite them again later.`
          : `${pending ? displayName(pending) : ''} can no longer sign in to this account. Their teams and the resources they created stay.`
      "
      :confirm-label="pending?.status === 'Invited' ? 'Cancel invitation' : 'Remove user'"
      size="small"
      @confirm="remove"
    />
  </div>
</template>
