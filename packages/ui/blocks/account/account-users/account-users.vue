<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter, { type PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import { type TableColumn } from '@aziontech/ui/table'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'

  import { displayName, teamsLabelOf } from './account-users-format'
  import InviteUserDrawer from './parts/invite-user-drawer.vue'
  import UserProfileDialog from './parts/user-profile-dialog.vue'
  import UserRoleDialog from './parts/user-role-dialog.vue'
  import UsersTable from './parts/users-table.vue'
  import { sampleTeams, sampleUsers } from './sample'
  import { USERS_COPY, type UsersCopy } from './users-copy'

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
    /** The people of the account. Left out, the sample renders. */
    users?: UsersUser[]
    /** Every team of the account. Left out, the sample renders. */
    teams?: UsersTeam[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the users could not load; a danger alert with Retry replaces the table. */
    error?: string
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
  const teamOptions = computed<UsersTeam[]>(() => props.teams ?? sampleTeams)

  const teamsLabel = (values: string[]): string =>
    teamsLabelOf(copy.value, teamOptions.value, values)

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.name,
      sortable: true,
      principal: true,
      hideable: false
    },
    { accessorKey: 'email', header: copy.value.email, grow: 2, minWidth: 220 },
    { accessorKey: 'role', header: copy.value.role, sortable: true, minWidth: 120, narrow: false },
    { accessorKey: 'teams', header: copy.value.teams, grow: 2, minWidth: 220 },
    {
      accessorKey: 'status',
      header: copy.value.status,
      sortable: true,
      minWidth: 110,
      narrow: false
    },
    { accessorKey: 'lastActive', header: copy.value.lastActive, minWidth: 160 },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const optionsOf = (key: 'role' | 'status') =>
    [...new Set(source.value.map((user) => user[key]))].sort().map((value) => ({ value }))

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.name },
    { key: 'email', label: copy.value.email },
    { key: 'role', label: copy.value.role, options: optionsOf('role') },
    { key: 'status', label: copy.value.status, options: optionsOf('status') }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    matchingItems,
    clearFilters
  } = useCollection({
    items,
    columns,
    filtering: { fields: ['name', 'email', 'role', 'status'] },
    propertyFiltering: { properties, defaultQuery: props.defaultQuery },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'account-users' }
  })

  const usersTableEl = ref<InstanceType<typeof UsersTable> | null>(null)
  const exportCsv = () => usersTableEl.value?.exportCsv()

  const alone = computed(() => !props.loading && items.value.length === 1 && items.value[0].owner)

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
    toast.success(copy.value.teamsUpdated(displayName(user)), {
      description: next.length
        ? copy.value.teamsUpdatedDescription(teamsLabel(next))
        : copy.value.teamsRemovedDescription,
      id: `teams-${user.id}`,
      actions: [
        {
          label: copy.value.undo,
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
    toast.success(copy.value.roleChanged(displayName(user), after), {
      description: copy.value.roleChangedDescription,
      actions: [
        { label: copy.value.undo, onClick: (undo: MouseEvent) => setRole(undo, user.id, before) }
      ]
    })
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
      toast.success(copy.value.invitationResent(user.email), {
        description: copy.value.invitationResentDescription
      })
      return
    }
    if (value === 'remove') {
      pending.value = user
      removeOpen.value = true
    }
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
    toast.success(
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
    toast.success(copy.value.invitationSent(email), {
      description: copy.value.invitationSentDescription(role, teamsLabel(teams))
    })
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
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

      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
        <header
          v-if="!error"
          class="flex flex-wrap items-start gap-(--layout-group-gap)"
        >
          <div class="flex min-w-0 grow basis-(--container-2xs)">
            <PropertyFilter
              v-bind="propertyFilterProps"
              :placeholder="copy.filterPlaceholder"
              :aria-label="copy.filterAriaLabel"
            />
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
            <Tooltip
              :content="copy.refresh"
              class="shrink-0"
            >
              <IconButton
                icon="az az-refresh"
                variant="outline"
                size="medium"
                :loading="loading"
                :aria-label="copy.refresh"
                @click="emit('refresh', $event)"
              />
            </Tooltip>
            <Tooltip
              :content="copy.downloadCsv"
              class="shrink-0"
            >
              <IconButton
                icon="az az-download"
                variant="outline"
                size="medium"
                :disabled="!matchingItems.length"
                :aria-label="copy.downloadCsv"
                @click="exportCsv"
              />
            </Tooltip>
            <CollectionPreferences
              v-bind="preferencesProps"
              :title="copy.tablePreferences"
            />
          </div>
        </header>

        <Alert
          v-if="error"
          severity="danger"
        >
          {{ error }}
          <template #actions>
            <Button
              :label="copy.retry"
              variant="secondary"
              size="small"
              @click="emit('retry', $event)"
            />
          </template>
        </Alert>

        <UsersTable
          v-else
          ref="usersTableEl"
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

    <UserRoleDialog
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
