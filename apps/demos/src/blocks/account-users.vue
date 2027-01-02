<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CollectionControls from '@aziontech/ui/collection-controls'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { type PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import { type TableColumn } from '@aziontech/ui/table'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, watch } from 'vue'

  import {
    displayName,
    fromRowControl,
    invitedUserOf,
    usersColumnsOf,
    usersPropertiesOf,
    usersRowsOf
  } from './account-users.account-users-format'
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
    /** The people of the account. The block only emits, and the page toasts once each request resolves. Left out, the table shows its empty state. */
    users?: UsersUser[]
    /** Every team of the account. Left out, there is no team to choose. */
    teams?: UsersTeam[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the users could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Try again. */
    error?: ResourceErrorInput
    /** The team values an invitation starts with; left out, none. */
    inviteTeams?: string[]
    /** Opens the invite drawer on mount. */
    defaultInviteOpen?: boolean
    /** Opens the Edit role dialog for the user with this id on mount. */
    defaultEditRoleId?: string
    /** Filter tokens applied on mount, for a link that opens the list already filtered. */
    defaultQuery?: PropertyFilterQuery
    /** The delete request is in flight: the dialog stays open and the confirm button spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog, which stays open for another try. */
    deleteError?: string
    /** The deactivate request is in flight: the dialog stays open and Deactivate user spins; when it ends with no `deactivateError`, the dialog closes. */
    deactivating?: boolean
    /** Why the deactivation was refused, shown in the dialog, which stays open for another try. */
    deactivateError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: UsersLabels
  }

  const props = withDefaults(defineProps<UsersProps>(), {
    users: () => [],
    teams: () => [],
    loading: false,
    error: '',
    deleting: false,
    deleteError: '',
    deactivating: false,
    deactivateError: '',
    inviteTeams: () => [],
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

  const items = ref<UsersUser[]>([])
  watch(
    () => props.users,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )
  const refreshing = computed(() => props.loading && items.value.length > 0)

  const columns = computed<TableColumn[]>(() => usersColumnsOf(copy.value))

  const properties = computed<FilteringProperty[]>(() => usersPropertiesOf(copy.value, props.users))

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

  const replaceUser = (id: string, patch: Partial<UsersUser>): UsersUser | undefined => {
    let updated: UsersUser | undefined
    items.value = items.value.map((user) => {
      if (user.id !== id) return user
      updated = { ...user, ...patch }
      return updated
    })
    return updated
  }

  const setTeams = (row: UsersUser, selected: unknown[]) => {
    const teams = selected.map(String)
    const user = replaceUser(row.id, { teams })
    if (user) emit('teams-change', { user, teams })
  }

  const pending = ref<UsersUser | null>(null)
  const removeOpen = ref(false)
  const deactivateOpen = ref(false)
  const removed = computed(
    () => pending.value !== null && !props.users.some((item) => item.id === pending.value?.id)
  )
  const deactivated = computed(
    () =>
      pending.value !== null &&
      !items.value.some((item) => item.id === pending.value?.id && item.status !== 'Inactive')
  )
  watch([removed, deactivated], ([isRemoved, isDeactivated]) => {
    if (isRemoved) removeOpen.value = false
    if (isDeactivated) deactivateOpen.value = false
  })
  const profileOpen = ref(false)
  const roleOpen = ref(false)
  const nextRole = ref<UsersRole>('Developer')
  const openRole = (user: UsersUser) => {
    pending.value = user
    nextRole.value = user.role
    profileOpen.value = false
    roleOpen.value = true
  }
  const saveRole = (event: Event) => {
    const before = pending.value
    const role = nextRole.value
    roleOpen.value = false
    if (!before || before.role === role) return
    const user = replaceUser(before.id, { role })
    if (user) emit('role-change', event, { user, role })
  }

  const reactivate = (event: Event, user: UsersUser) => {
    const updated = replaceUser(user.id, { status: 'Active' })
    if (updated) emit('reactivate', event, updated)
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
      return
    }
    if (value === 'remove') {
      pending.value = user
      removeOpen.value = true
    }
    if (value === 'deactivate') {
      pending.value = user
      deactivateOpen.value = true
    }
    if (value === 'reactivate') reactivate(event, user)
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
    if (pending.value) emit('remove', event, pending.value)
  }
  const deactivate = (event: Event) => {
    if (pending.value) emit('deactivate', event, pending.value)
  }

  const inviteOpen = ref(props.defaultInviteOpen)
  const openInvite = () => {
    inviteOpen.value = true
  }
  const sendInvite = (event: Event, { email, role, teams }: UsersInvitation) => {
    items.value = [...items.value, invitedUserOf(items.value.length, { email, role, teams })]
    inviteOpen.value = false
    emit('invite', event, { email, role, teams })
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
          :filtered="status === 'no-match'"
          :team-options="teams"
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
      :team-options="teams"
      :default-teams="inviteTeams"
      :emails="items.map((user) => user.email)"
      :labels="labels"
      @send="sendInvite"
    />

    <UserProfileDialog
      v-model:open="profileOpen"
      :pending="pending"
      :team-options="teams"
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
      :loading="deleting"
      :error="deleteError"
      @confirm="remove"
    />

    <ConfirmDialog
      v-model:open="deactivateOpen"
      :title="copy.deactivateUser"
      :description="copy.deactivateUserDescription(pending ? displayName(pending) : '')"
      :confirm-label="copy.deactivateUser"
      :loading="deactivating"
      :error="deactivateError"
      @confirm="deactivate"
    />
  </div>
</template>
