<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Combobox from '@aziontech/ui/combobox'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, ref, watch } from 'vue'

  import { sampleAccountUsers, sampleEditedTeam } from './account-team-permissions.sample'
  import { focusById, validateTeam } from './account-team-permissions.team-form'
  import { TEAM_PERMISSIONS_COPY, type TeamPermissionsCopy } from './account-team-permissions.team-permissions-copy'
  import { useTeamLeaveGuard } from './account-team-permissions.use-team-leave-guard'
  import TeamFormHeader from './account-team-permissions-team-form-header.vue'
  import TeamLeaveDialog from './account-team-permissions-team-leave-dialog.vue'
  import TeamPermissionsField from './account-team-permissions-team-permissions-field.vue'
  import TeamStatusGroup from './account-team-permissions-team-status-group.vue'

  /** A user of the account that can join the team. */
  export interface EditTeamUser {
    email: string
    name: string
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
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<TeamPermissionsCopy>
    }>(),
    { team: undefined, users: undefined, saving: false, deleting: false, labels: () => ({}) }
  )

  const emit = defineEmits<{
    /** A valid Save: run the request, then pass the saved team back as `team`. */
    submit: [values: EditTeamRecord]
    /** Delete team was confirmed: run the request, then go back to the teams list. */
    delete: []
  }>()

  const copy = computed<TeamPermissionsCopy>(() => ({ ...TEAM_PERMISSIONS_COPY, ...props.labels }))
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
  const pageEl = ref<HTMLElement | null>(null)
  const guard = useTeamLeaveGuard(
    pageEl,
    () => dirty.value,
    () => !submitting.value
  )

  const candidate = ref('')
  const candidateOptions = computed(() =>
    accountUsers.value
      .filter((user) => !members.value.includes(user.email))
      .map((user) => ({ value: user.email, label: user.name, description: user.email }))
  )
  const addMember = () => {
    const user = userByEmail(candidate.value)
    if (!user) {
      errors.member = candidate.value.trim() ? copy.value.memberNotFound : copy.value.memberRequired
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
    if (!validateTeam(form.name, selected.value, errors, copy.value)) return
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
  <div
    data-block="account/account-team-permissions"
    ref="pageEl"
    class="flex h-dvh flex-col bg-(--bg-canvas)"
  >
    <TeamFormHeader
      :page="copy.editTitle"
      :labels="labels"
    />

    <main
      class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col overflow-auto"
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
                <Card>
                  <template #default>
                    <div class="flex flex-col gap-(--spacing-lg)">
                      <Field
                        required
                        :invalid="!!errors.name"
                      >
                        <Field.Label for="team-name">{{ copy.name }}</Field.Label>
                        <Input
                          id="team-name"
                          v-model="form.name"
                          :placeholder="copy.namePlaceholder"
                          autocomplete="off"
                          @update:model-value="errors.name = ''"
                        />
                        <Field.Description>{{ copy.nameHint }}</Field.Description>
                        <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
                      </Field>
                      <Field>
                        <Field.Label for="team-description">{{ copy.teamDescription }}</Field.Label>
                        <Textarea
                          id="team-description"
                          v-model="form.description"
                          :rows="3"
                        />
                      </Field>
                    </div>
                  </template>
                </Card>
              </SettingsGroup>

              <SettingsGroup
                :label="copy.members"
                :hint="copy.membersHint(members.length)"
              >
                <Card>
                  <template #default>
                    <div class="flex flex-col gap-(--spacing-md)">
                      <Field :invalid="!!errors.member">
                        <Field.Label for="team-add-member">{{ copy.addMember }}</Field.Label>
                        <div class="flex flex-wrap items-start gap-(--spacing-xs)">
                          <div class="min-w-0 grow basis-(--container-3xs)">
                            <Combobox
                              id="team-add-member"
                              v-model="candidate"
                              :options="candidateOptions"
                              :allow-custom="false"
                              :invalid="!!errors.member"
                              :placeholder="copy.memberPlaceholder"
                              :empty-title="copy.memberEmpty"
                              @update:model-value="errors.member = ''"
                            />
                          </div>
                          <Button
                            type="button"
                            :label="copy.add"
                            variant="outline"
                            size="medium"
                            icon="az az-plus"
                            @click="addMember"
                          />
                        </div>
                        <Field.Description>{{ copy.memberHint }}</Field.Description>
                        <Field.Error v-if="errors.member">{{ errors.member }}</Field.Error>
                      </Field>

                      <ul
                        v-if="members.length"
                        :aria-label="copy.members"
                        class="m-0 flex list-none flex-col overflow-hidden rounded-(--shape-control) border border-(--border-muted) p-0"
                      >
                        <li
                          v-for="email in members"
                          :key="email"
                          class="flex items-center gap-(--spacing-sm) border-t border-(--border-muted) px-(--spacing-md) py-(--spacing-xs) first:border-t-0"
                        >
                          <Avatar
                            :label="initials(userByEmail(email)?.name ?? email)"
                            size="small"
                            variant="square"
                          />
                          <span class="flex min-w-0 flex-1 flex-col">
                            <span
                              data-member-name
                              class="truncate text-label-sm text-(--text-default)"
                              >{{ userByEmail(email)?.name ?? email }}</span
                            >
                            <span class="truncate text-body-xs text-(--text-muted)">{{
                              email
                            }}</span>
                          </span>
                          <IconButton
                            :id="`team-member-remove-${email}`"
                            icon="az az-x"
                            variant="ghost"
                            size="small"
                            :aria-label="copy.removeMember(userByEmail(email)?.name ?? email)"
                            @click="removeMember(email)"
                          />
                        </li>
                      </ul>
                      <p
                        v-else
                        class="m-0 rounded-(--shape-control) border border-dashed border-(--border-muted) px-(--spacing-md) py-(--spacing-lg) text-center text-body-sm text-(--text-muted)"
                      >
                        {{ copy.noMembers }}
                      </p>
                    </div>
                  </template>
                </Card>
              </SettingsGroup>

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
                <Card>
                  <template #default>
                    <div class="flex flex-wrap items-center justify-between gap-(--spacing-md)">
                      <p class="m-0 text-body-sm text-(--text-default)">
                        {{ copy.deleteWarning }}
                      </p>
                      <Button
                        type="button"
                        :label="copy.deleteConfirm"
                        variant="danger"
                        size="medium"
                        icon="az az-trash"
                        @click="deleteOpen = true"
                      />
                    </div>
                  </template>
                </Card>
              </SettingsGroup>
            </fieldset>
          </div>
        </div>

        <SaveBar
          variant="centered"
          shortcut="meta+s"
          @save="onSaveShortcut"
        >
          <template v-if="dirty">{{ copy.unsavedChanges }}</template>
          <template #actions>
            <Button
              key="discard"
              v-if="dirty"
              type="button"
              :label="copy.discard"
              variant="outline"
              size="medium"
              :disabled="submitting"
              @click="discard"
            />
            <Button
              key="back"
              v-else
              type="button"
              :label="copy.backToList"
              variant="outline"
              size="medium"
              href="/settings/teams"
            />
            <Button
              variant="primary"
              size="medium"
              type="submit"
              :disabled="!dirty"
              :loading="submitting"
              :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
            >
              {{ copy.saveChanges }}
              <Kbd
                meta
                size="small"
                aria-hidden="true"
                >S</Kbd
              >
            </Button>
          </template>
        </SaveBar>
      </form>
    </main>

    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="copy.deleteTitle"
      :description="copy.deleteEditDescription(saved.name, saved.members.length)"
      :confirm-label="copy.deleteConfirm"
      :loading="deleting"
      size="small"
      @confirm="deleteTeam"
    />
    <TeamLeaveDialog :guard="guard" />
  </div>
</template>
