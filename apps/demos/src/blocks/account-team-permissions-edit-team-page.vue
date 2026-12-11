<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Combobox from '@aziontech/ui/combobox'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, ref, watch } from 'vue'

  import { sampleAccountUsers, sampleEditedTeam } from './account-team-permissions.sample'
  import { focusById, validateTeam } from './account-team-permissions.team-form'
  import TeamLeaveDialog from './account-team-permissions-team-leave-dialog.vue'
  import TeamPermissionsField from './account-team-permissions-team-permissions-field.vue'
  import TeamStatusGroup from './account-team-permissions-team-status-group.vue'

  /** A user of the account that can join the team. */
  export interface EditTeamUser {
    email: string
    name: string
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
  }

  /** The saved team the form edits, and the values Save sends. */
  export interface EditTeamRecord {
    name: string
    description: string
    active: boolean
    permissions: string[]
    /** Member emails, users of the account. */
    members: string[]
  }

  const props = withDefaults(
    defineProps<{
      /** The saved team; the form opens on it, and a new one after a save resets what Discard returns to. Left out, the sample renders. */
      team?: EditTeamRecord
      /** The users of the account the Add member picker lists. Left out, the sample renders. */
      users?: EditTeamUser[]
      /** The save is in flight: the form locks and Save spins. */
      saving?: boolean
      /** The delete is in flight: Delete team spins; the dialog closes when it ends. */
      deleting?: boolean
    }>(),
    { team: undefined, users: undefined, saving: false, deleting: false }
  )

  const emit = defineEmits<{
    /** A valid Save: run the request, then pass the saved team back as `team`. */
    submit: [values: EditTeamRecord]
    /** Delete team was confirmed: run the request, then go back to the teams list. */
    delete: []
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const accountUsers = computed(() => props.users ?? sampleAccountUsers)
  const userByEmail = (email: string) => accountUsers.value.find((user) => user.email === email)
  const initials = (name: string): string =>
    name
      .split(' ')
      .map((part) => part[0])
      .join('')

  const saved = computed(() => props.team ?? sampleEditedTeam)

  const form = reactive({
    name: saved.value.name,
    description: saved.value.description,
    active: saved.value.active
  })
  const selected = ref([...saved.value.permissions])
  const members = ref([...saved.value.members])
  const errors = reactive({ name: '', permissions: '', member: '' })
  const submitting = computed(() => props.saving)
  const baseline = ref(JSON.stringify(saved.value))
  const snapshot = () =>
    JSON.stringify({
      name: form.name,
      description: form.description,
      active: form.active,
      permissions: selected.value,
      members: members.value
    })
  const dirty = computed(() => snapshot() !== baseline.value)
  const guard = useLeaveGuard(() => dirty.value, { enabled: () => !submitting.value })

  const candidate = ref('')
  const candidateOptions = computed(() =>
    accountUsers.value
      .filter((user) => !members.value.includes(user.email))
      .map((user) => ({ value: user.email, label: user.name, description: user.email }))
  )
  const addMember = () => {
    const user = userByEmail(candidate.value)
    if (!user) {
      errors.member = candidate.value.trim()
        ? 'Choose a user of this account from the list.'
        : 'Choose a user to add.'
      focusById('team-add-member')
      return
    }
    members.value = [...members.value, user.email]
    candidate.value = ''
    errors.member = ''
  }
  const removeMember = (email: string) => {
    const index = members.value.indexOf(email)
    members.value = members.value.filter((item) => item !== email)
    const next = members.value[Math.min(index, members.value.length - 1)]
    focusById(next ? `team-member-remove-${next}` : 'team-add-member')
  }

  const deleteOpen = ref(false)
  const deleting = computed(() => props.deleting)
  const deleteTeam = () => {
    if (!deleting.value) emit('delete')
  }
  watch(deleting, (now, before) => {
    if (before && !now) deleteOpen.value = false
  })

  const submit = () => {
    if (submitting.value) return
    if (!validateTeam(form.name, selected.value, errors)) return
    emit('submit', { ...JSON.parse(snapshot()), name: form.name.trim() })
  }
  watch(saved, (next) => {
    baseline.value = JSON.stringify(next)
    discard()
  })
  const onSaveShortcut = () => {
    if (!dirty.value || submitting.value) return
    submit()
  }

  const discard = () => {
    const last = JSON.parse(baseline.value)
    Object.assign(form, { name: last.name, description: last.description, active: last.active })
    selected.value = [...last.permissions]
    members.value = [...last.members]
    Object.assign(errors, { name: '', permissions: '', member: '' })
  }
</script>

<template>
  <div class="flex min-h-full flex-col">
    <ConsoleLayout.Breadcrumb
      :items="[{ label: 'Teams and permissions', href: '/account/teams' }, { label: saved.name }]"
    />
    <div class="flex min-h-0 flex-1 flex-col">
      <form
        class="flex min-h-0 flex-1 flex-col"
        aria-labelledby="edit-team-title"
        novalidate
        @submit.prevent="submit"
      >
        <div class="flex-1">
          <div
            class="layout-column-form layout-boundary-inline flex flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              title="Edit team"
              description="A team is a named set of permissions. People added to it get exactly what it grants."
              size="small"
              title-id="edit-team-title"
            />

            <fieldset
              class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
              :disabled="submitting"
            >
              <legend class="sr-only">Edit team</legend>

              <SettingsGroup
                label="General"
                hint="The name is the only required field."
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        title="Name"
                        required
                        description="Usually the role or the area the team is responsible for."
                      >
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <Input
                            id="team-name"
                            v-model="form.name"
                            class="w-full"
                            aria-label="Name"
                            placeholder="Developers"
                            autocomplete="off"
                            required
                            :invalid="!!errors.name"
                            :aria-describedby="errors.name ? 'team-name-error' : undefined"
                            @update:model-value="errors.name = ''"
                          />
                          <FieldError
                            v-if="errors.name"
                            id="team-name-error"
                            >{{ errors.name }}</FieldError
                          >
                        </div>
                      </SettingsRow>
                      <SettingsRow
                        title="Description"
                        description="What the team is for, shown in the teams list."
                        variant="stacked"
                      >
                        <Textarea
                          id="team-description"
                          v-model="form.description"
                          aria-label="Description"
                          :rows="3"
                        />
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>

              <SettingsGroup
                label="Members"
                :hint="`People in this team get its permissions. ${members.length} ${members.length === 1 ? 'member' : 'members'}.`"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List aria-label="Members">
                      <SettingsRow
                        title="Add member"
                        description="Only users of this account can join. Invite new people from Users."
                        variant="stacked"
                      >
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <div class="flex flex-wrap items-start gap-(--spacing-xs)">
                            <div class="min-w-0 grow basis-(--container-3xs)">
                              <Combobox
                                id="team-add-member"
                                v-model="candidate"
                                aria-label="Add member"
                                :options="candidateOptions"
                                :allow-custom="false"
                                :invalid="!!errors.member"
                                :aria-describedby="
                                  errors.member ? 'team-add-member-error' : undefined
                                "
                                placeholder="Search users of this account"
                                empty-title="Everyone in this account is already a member."
                                @update:model-value="errors.member = ''"
                              />
                            </div>
                            <Button
                              type="button"
                              label="Add"
                              variant="outline"
                              size="medium"
                              icon="az az-plus"
                              @click="addMember"
                            />
                          </div>
                          <FieldError
                            v-if="errors.member"
                            id="team-add-member-error"
                            >{{ errors.member }}</FieldError
                          >
                        </div>
                      </SettingsRow>
                      <template v-if="members.length">
                        <Item
                          v-for="email in members"
                          :key="email"
                          size="small"
                        >
                          <Item.Media>
                            <Avatar
                              :src="userByEmail(email)?.avatar"
                              :alt="userByEmail(email)?.name ?? email"
                              :label="initials(userByEmail(email)?.name ?? email)"
                              size="small"
                              variant="square"
                            />
                          </Item.Media>
                          <Item.Content>
                            <Item.Title>
                              <span data-member-name>{{ userByEmail(email)?.name ?? email }}</span>
                            </Item.Title>
                            <Item.Description>{{ email }}</Item.Description>
                          </Item.Content>
                          <Item.Actions>
                            <IconButton
                              :id="`team-member-remove-${email}`"
                              icon="az az-x"
                              variant="ghost"
                              size="small"
                              :aria-label="`Remove ${userByEmail(email)?.name ?? email}`"
                              @click="removeMember(email)"
                            />
                          </Item.Actions>
                        </Item>
                      </template>
                      <Item
                        v-else
                        size="small"
                      >
                        <Item.Content>
                          <Item.Description
                            >No members. The team grants nothing until someone joins
                            it.</Item.Description
                          >
                        </Item.Content>
                      </Item>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>

              <TeamPermissionsField
                v-model="selected"
                v-model:error="errors.permissions"
              />

              <TeamStatusGroup v-model="form.active" />

              <SettingsGroup
                label="Delete team"
                hint="Members lose the permissions this team grants. Their user accounts stay."
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        title="Delete this team"
                        description="Deleting cannot be undone."
                        variant="compact"
                      >
                        <Button
                          type="button"
                          label="Delete team"
                          variant="danger"
                          size="medium"
                          icon="az az-trash"
                          @click="deleteOpen = true"
                        />
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>
            </fieldset>
          </div>
        </div>

        <Transition
          enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
          enter-from-class="translate-y-2 opacity-0"
          leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
          leave-to-class="translate-y-2 opacity-0"
        >
          <SaveBar
            v-if="dirty || submitting"
            shortcut="meta+s"
            @save="onSaveShortcut"
          >
            You have unsaved changes.
            <template #actions>
              <Button
                type="button"
                label="Discard"
                variant="outline"
                size="medium"
                :disabled="submitting"
                @click="discard"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                :loading="submitting"
                :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
              >
                Save
                <Kbd
                  meta
                  size="small"
                  aria-hidden="true"
                  >S</Kbd
                >
              </Button>
            </template>
          </SaveBar>
        </Transition>
      </form>
    </div>

    <ConfirmDialog
      v-model:open="deleteOpen"
      title="Delete team"
      :description="`Delete ${saved.name}? Its ${saved.members.length} members lose the permissions it grants. Their user accounts stay.`"
      confirm-label="Delete team"
      :loading="deleting"
      size="small"
      @confirm="deleteTeam"
    />
    <TeamLeaveDialog :guard="guard" />
  </div>
</template>
