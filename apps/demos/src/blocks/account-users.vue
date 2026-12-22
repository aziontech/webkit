<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CollectionControls from '@aziontech/ui/collection-controls'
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

  import {
    displayName,
    fromRowControl,
    invitedUserOf,
    roleLabel,
    teamsLabelOf,
    usersColumnsOf,
    usersPropertiesOf,
    usersRowsOf
  } from './account-users.account-users-format'
  import { sampleInviteTeams, sampleTeams, sampleUsers } from './account-users.sample'
  import { USERS_COPY, type UsersCopy } from './account-users.users-copy'
  import InviteUserDrawer from './account-users-invite-user-drawer.vue'
  import UserProfileDialog from './account-users-user-profile-dialog.vue'
  import UserRoleDrawer from './account-users-user-role-drawer.vue'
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

  /** The page's own copy; any key replaces the English default. */
  export type UsersLabels = Partial<UsersCopy>

  export interface UsersProps {
    /** The people of the account. Left out, the sample renders and the block raises its own success toasts; with your users it only emits, and the page toasts once each request resolves. */
    users?: UsersUser[]
    /** Every team of the account. Left out, the sample renders. */
    teams?: UsersTeam[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the users could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Try again. */
    error?: ResourceErrorInput
    /** The team values an invitation starts with; left out, the sample's Developers team, or none when `teams` is set. */
    inviteTeams?: string[]
    /** Opens the invite drawer on mount. */
    defaultInviteOpen?: boolean
    /** Opens the Edit role dialog for the user with this id on mount. */
    defaultEditRoleId?: string
    /** Filter tokens applied on mount, for a link that opens the list already filtered. */
    defaultQuery?: PropertyFilterQuery
    /** Copy that replaces the English defaults, key by key. */
    labels?: UsersLabels
  }

  const props = withDefaults(defineProps<UsersProps>(), {
    users: undefined,
    teams: undefined,
    loading: false,
    error: '',
    inviteTeams: undefined,
    defaultInviteOpen: false,
    defaultEditRoleId: '',
    defaultQuery: undefined,
    labels: () => ({})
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

  const copy = computed<UsersCopy>(() => ({ ...USERS_COPY, ...props.labels }))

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
  const refreshing = computed(() => props.loading && items.value.length > 0)
  const teamOptions = computed<UsersTeam[]>(() => props.teams ?? sampleTeams)
  const inviteTeams = computed(
    () => props.inviteTeams ?? (props.teams === undefined ? sampleInviteTeams : [])
  )

  const teamsLabel = (values: string[]): string =>
    teamsLabelOf(copy.value, teamOptions.value, values)

  const columns = computed<TableColumn[]>(() => usersColumnsOf(copy.value))

  const properties = computed<FilteringProperty[]>(() =>
    usersPropertiesOf(copy.value, source.value)
  )

  const rows = computed(() => usersRowsOf(copy.value, items.value))

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    clearFilters
  } = useCollection({
    items: rows,
    columns,
    filtering: { fields: ['name', 'email', 'roleName', 'statusName'] },
    propertyFiltering: { properties, defaultQuery: props.defaultQuery },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'account-users' }
  })

  const usersTableEl = ref<InstanceType<typeof UsersTable> | null>(null)
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )
  const exportCsv = () => usersTableEl.value?.exportCsv()

  const alone = computed(() => !props.loading && items.value.length === 1 && items.value[0]?.owner)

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
    notify(copy.value.teamsUpdated(displayName(user)), {
      description: next.length
        ? copy.value.teamsUpdatedDescription(teamsLabel(next))
        : copy.value.teamsRemovedDescription,
      id: `teams-${user.id}`,
      actions: [{ label: copy.value.undo, onClick: () => changeTeams(user.id, before) }]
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
    notify(copy.value.roleChanged(displayName(user), roleLabel(copy.value, after)), {
      description: copy.value.roleChangedDescription,
      actions: [
        { label: copy.value.undo, onClick: (undo: MouseEvent) => setRole(undo, user.id, before) }
      ]
    })
  }

  const setAccess = (event: Event, user: UsersUser, action: 'deactivate' | 'reactivate') => {
    const updated = replaceUser(user.id, {
      status: action === 'deactivate' ? 'Inactive' : 'Active'
    })
    if (!updated) return
    if (action === 'deactivate') emit('deactivate', event, updated)
    else emit('reactivate', event, updated)
    if (action === 'deactivate') {
      notify(copy.value.deactivated(displayName(user)), {
        description: copy.value.deactivatedDescription
      })
    } else {
      notify(copy.value.reactivated(displayName(user)), {
        description: copy.value.reactivatedDescription
      })
    }
  }

  const editOnStart = props.defaultEditRoleId
    ? items.value.find((user) => user.id === props.defaultEditRoleId)
    : undefined
  if (editOnStart) openRole(editOnStart)

  const onAction = (event: Event, value: DropdownMenuItemValue, row: UsersUser) => {
    const user = items.value.find((item) => item.id === row.id)
    if (!user) return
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
      notify(copy.value.invitationResent(user.email), {
        description: copy.value.invitationResentDescription
      })
      return
    }
    if (value === 'remove') {
      pending.value = user
      removeOpen.value = true
    }
    if (value === 'deactivate' || value === 'reactivate') setAccess(event, user, value)
  }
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
        ? copy.value.invitationCancelled(user.email)
        : copy.value.userRemoved(displayName(user))
    )
  }

  const inviteOpen = ref(props.defaultInviteOpen)
  const openInvite = () => {
    inviteOpen.value = true
  }
  const sendInvite = (event: Event, { email, role, teams }: UsersInvitation) => {
    items.value = [...items.value, invitedUserOf(items.value.length, { email, role, teams })]
    inviteOpen.value = false
    emit('invite', event, { email, role, teams })
    notify(copy.value.invitationSent(email), {
      description: copy.value.invitationSentDescription(
        roleLabel(copy.value, role),
        teamsLabel(teams)
      )
    })
  }
</script>

<template>
  <div
    data-block="account/account-users"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex flex-1 flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/users"
            target="_blank"
          />
          <Button
            :label="copy.inviteUser"
            icon="az az-user-plus"
            variant="primary"
            size="medium"
            @click="openInvite"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
        <CollectionControls
          v-if="!error"
          :property-filter-props="propertyFilterProps"
          :preferences-props="preferencesProps"
          :label="copy.filterAriaLabel"
          :loading="refreshing"
          :show-clear="false"
          @refresh="(event: MouseEvent) => emit('refresh', event)"
          @download="exportCsv"
        />

        <UsersLoadError
          v-if="error"
          key="blocked"
          :error="error"
          :labels="labels"
          @retry="(event: MouseEvent) => emit('retry', event)"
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
          :labels="labels"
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
          :title="copy.aloneTitle"
          :description="copy.aloneDescription"
        >
          <template #actions>
            <Button
              :label="copy.inviteUser"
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
      :labels="labels"
      @send="sendInvite"
    />

    <UserProfileDialog
      v-model:open="profileOpen"
      :pending="pending"
      :team-options="teamOptions"
      :labels="labels"
      @edit-role="openRole"
    />

    <UserRoleDrawer
      v-model:open="roleOpen"
      v-model:role="nextRole"
      :pending="pending"
      :labels="labels"
      @save="saveRole"
    />

    <ConfirmDialog
      v-model:open="removeOpen"
      :title="pending?.status === 'Invited' ? copy.cancelInvitation : copy.removeUser"
      :description="
        pending?.status === 'Invited'
          ? copy.cancelInvitationDescription(pending?.email ?? '')
          : copy.removeUserDescription(pending ? displayName(pending) : '')
      "
      :confirm-label="pending?.status === 'Invited' ? copy.cancelInvitation : copy.removeUser"
      size="small"
      @confirm="remove"
    />
  </div>
</template>
