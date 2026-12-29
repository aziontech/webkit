<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import EmptyState from '@aziontech/ui/empty-state'
  import FieldError from '@aziontech/ui/field-error'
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

  import { validateTeam } from './account-team-permissions.team-form'
  import { TEAM_PERMISSIONS_COPY, type TeamPermissionsCopy } from './account-team-permissions.team-permissions-copy'
  import TeamLeaveDialog from './account-team-permissions-team-leave-dialog.vue'
  import TeamMembersGroup from './account-team-permissions-team-members-group.vue'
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

  export interface EditTeamPageProps {
    /** The saved team; the form opens on it, and a new one after a save resets what Discard returns to. Left out, the page says the team was not found. */
    team?: EditTeamRecord
    /** The users of the account the Add member picker lists. Left out, the picker has nobody to add. */
    users?: EditTeamUser[]
    /** The save is in flight: the form locks and Save spins. */
    saving?: boolean
    /** The delete is in flight: Delete team spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog, which stays open for another try. */
    deleteError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TeamPermissionsCopy>
  }

  const props = withDefaults(defineProps<EditTeamPageProps>(), {
    team: undefined,
    users: () => [],
    saving: false,
    deleting: false,
    deleteError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A valid Save: run the request, then pass the saved team back as `team`. */
    submit: [values: EditTeamRecord]
    /** Delete team was confirmed: run the request, then go back to the teams list. */
    delete: []
  }>()

  const copy = computed<TeamPermissionsCopy>(() => ({ ...TEAM_PERMISSIONS_COPY, ...props.labels }))
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const BLANK_TEAM: EditTeamRecord = {
    name: '',
    description: '',
    active: true,
    permissions: [],
    members: []
  }
  const saved = computed(() => props.team ?? BLANK_TEAM)

  const form = reactive({
    name: saved.value.name,
    description: saved.value.description,
    active: saved.value.active
  })
  const selected = ref([...saved.value.permissions])
  const members = ref([...saved.value.members])
  const errors = reactive({ name: '', permissions: '', member: '' })
  const submitting = computed(() => props.saving)
  const valuesOf = (team: EditTeamRecord): EditTeamRecord => ({
    name: team.name,
    description: team.description,
    active: team.active,
    permissions: [...team.permissions],
    members: [...team.members]
  })
  const comparable = (team: EditTeamRecord) =>
    JSON.stringify([
      team.name,
      team.description,
      team.active,
      [...team.permissions].sort(),
      [...team.members].sort()
    ])
  const baseline = ref(valuesOf(saved.value))
  const snapshot = () => valuesOf({ ...form, permissions: selected.value, members: members.value })
  const dirty = computed(() => comparable(snapshot()) !== comparable(baseline.value))
  const guard = useLeaveGuard(() => dirty.value, { enabled: () => !submitting.value })

  const deleteOpen = ref(false)
  const deleteFailure = ref('')
  const deleting = computed(() => props.deleting)
  const deleteTeam = () => {
    if (!deleting.value) emit('delete')
  }
  watch(deleteOpen, (isOpen) => {
    if (isOpen) deleteFailure.value = ''
  })
  watch([deleting, () => props.deleteError], ([busy, message], [wasBusy]) => {
    deleteFailure.value = busy || !deleteOpen.value ? '' : message
    if (wasBusy && !busy && !message) deleteOpen.value = false
  })

  const submit = () => {
    if (submitting.value) return
    if (!validateTeam(form.name, selected.value, errors, copy.value)) return
    emit('submit', { ...snapshot(), name: form.name.trim() })
  }
  watch(saved, (next) => {
    baseline.value = valuesOf(next)
    discard()
  })
  const onSaveShortcut = () => {
    if (!dirty.value || submitting.value) return
    submit()
  }

  const discard = () => {
    const last = baseline.value
    Object.assign(form, { name: last.name, description: last.description, active: last.active })
    selected.value = [...last.permissions]
    members.value = [...last.members]
    Object.assign(errors, { name: '', permissions: '', member: '' })
  }
</script>

<template>
  <div
    data-block="account/account-team-permissions"
    class="flex min-h-full flex-col"
  >
    <ConsoleLayout.Breadcrumb
      :items="[
        { label: copy.title, href: '/settings/teams' },
        { label: team?.name ?? copy.editTitle }
      ]"
    />
    <div
      v-if="!team"
      class="layout-column-form layout-boundary flex flex-1 flex-col"
    >
      <PageHeader
        :title="copy.editTitle"
        size="small"
      />
      <div class="layout-section-start flex flex-1 flex-col">
        <Card
          :padded="false"
          class="flex-1"
          data-testid="account-team-permissions__not-found"
        >
          <EmptyState
            size="medium"
            class="flex-1"
            icon="az az-search"
            :title="copy.teamNotFoundTitle"
            :description="copy.teamNotFoundDescription"
          >
            <template #actions>
              <Button
                :label="copy.backToTeams"
                variant="secondary"
                size="small"
                href="/settings/teams"
              />
            </template>
          </EmptyState>
        </Card>
      </div>
    </div>
    <div
      v-else
      class="flex min-h-0 flex-1 flex-col"
    >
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
              :title="copy.editTitle"
              :description="copy.formDescription"
              size="small"
              title-id="edit-team-title"
            />

            <fieldset
              class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
              :disabled="submitting"
            >
              <legend class="sr-only">{{ copy.editTitle }}</legend>

              <SettingsGroup
                :label="copy.general"
                :hint="copy.generalHint"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        :title="copy.name"
                        required
                        :description="copy.nameHint"
                      >
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <Input
                            id="team-name"
                            v-model="form.name"
                            class="w-full"
                            :aria-label="copy.name"
                            :placeholder="copy.namePlaceholder"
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
                        :title="copy.teamDescription"
                        :description="copy.descriptionHint"
                        variant="stacked"
                      >
                        <Textarea
                          id="team-description"
                          v-model="form.description"
                          :aria-label="copy.teamDescription"
                          :rows="3"
                        />
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>

              <TeamMembersGroup
                v-model="members"
                v-model:error="errors.member"
                :users="users"
                :labels="labels"
              />

              <TeamPermissionsField
                v-model="selected"
                v-model:error="errors.permissions"
                :labels="labels"
              />

              <TeamStatusGroup
                v-model="form.active"
                :labels="labels"
              />

              <SettingsGroup
                :label="copy.deleteTitle"
                :hint="copy.deleteHint"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        :title="copy.deleteRowTitle"
                        :description="copy.deleteWarning"
                        variant="compact"
                      >
                        <Button
                          type="button"
                          :label="copy.deleteConfirm"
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
          enter-active-class="transition duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
          enter-from-class="translate-y-2 opacity-0"
          leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
          leave-to-class="translate-y-2 opacity-0"
        >
          <SaveBar
            v-if="dirty || submitting"
            shortcut="meta+s"
            @save="onSaveShortcut"
          >
            {{ copy.unsavedChanges }}
            <template #actions>
              <Button
                type="button"
                :label="copy.discard"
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
                {{ copy.save }}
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
      :title="copy.deleteTitle"
      :description="copy.deleteEditDescription(saved.name, saved.members.length)"
      :confirm-label="copy.deleteConfirm"
      :loading="deleting"
      size="small"
      @confirm="deleteTeam"
    >
      <template
        v-if="deleteFailure"
        #default
      >
        <Alert
          severity="danger"
          :label="deleteFailure"
        />
      </template>
    </ConfirmDialog>
    <TeamLeaveDialog :guard="guard" />
  </div>
</template>
