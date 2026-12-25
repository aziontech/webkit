<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, ref, watch } from 'vue'

  import { validateTeam } from './account-team-permissions.team-form'
  import { TEAM_PERMISSIONS_COPY, type TeamPermissionsCopy } from './account-team-permissions.team-permissions-copy'
  import TeamFormHeader from './account-team-permissions-team-form-header.vue'
  import TeamLeaveDialog from './account-team-permissions-team-leave-dialog.vue'
  import TeamPermissionsField from './account-team-permissions-team-permissions-field.vue'
  import TeamStatusGroup from './account-team-permissions-team-status-group.vue'

  /** The values Create team sends. */
  export interface CreateTeamValues {
    name: string
    description: string
    active: boolean
    permissions: string[]
  }

  const props = withDefaults(
    defineProps<{
      /** The create request is in flight: the form locks and Create team spins. */
      saving?: boolean
      /** Why the create failed; set when the request ends, it keeps the form and its unsaved-changes guard. */
      error?: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<TeamPermissionsCopy>
      /** Where the product mark in the header leads. */
      homeHref?: string
    }>(),
    { saving: false, error: '', labels: () => ({}), homeHref: '/home' }
  )

  const emit = defineEmits<{
    /** A valid Create team: run the request, then open the new team. */
    submit: [values: CreateTeamValues]
  }>()

  const copy = computed<TeamPermissionsCopy>(() => ({ ...TEAM_PERMISSIONS_COPY, ...props.labels }))
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const form = reactive({ name: '', description: '', active: true })
  const selected = ref<string[]>(['applications.view', 'domains.view', 'metrics.view'])
  const errors = reactive({ name: '', permissions: '' })
  const submitting = computed(() => props.saving)
  const guard = useLeaveGuard(() => ({ form, selected: selected.value }), {
    enabled: () => !submitting.value
  })

  const submit = () => {
    if (submitting.value) return
    if (!validateTeam(form.name, selected.value, errors, copy.value)) return
    emit('submit', { ...form, name: form.name.trim(), permissions: [...selected.value] })
  }
  watch(submitting, (now, before) => {
    if (before && !now && !props.error) guard.commit()
  })

  const formEl = ref<HTMLFormElement | null>(null)
  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  useEntryFocus(() => nameEl.value?.focus())

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.createTitle,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => !submitting.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <div
    data-block="account/account-team-permissions"
    class="flex h-dvh flex-col bg-(--bg-canvas)"
  >
    <TeamFormHeader
      :page="copy.createTitle"
      :labels="labels"
      :home-href="homeHref"
    />

    <main
      class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col overflow-auto"
    >
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-labelledby="create-team-title"
        novalidate
        @submit.prevent="submit"
      >
        <div class="flex-1">
          <div
            class="layout-column-form-single layout-boundary-inline flex flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              :title="copy.createTitle"
              :description="copy.formDescription"
              size="small"
              title-id="create-team-title"
            />

            <fieldset
              class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
              :disabled="submitting"
            >
              <legend class="sr-only">{{ copy.createTitle }}</legend>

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
                          ref="nameEl"
                          id="team-name"
                          v-model="form.name"
                          :placeholder="copy.namePlaceholder"
                          autocomplete="off"
                          @update:model-value="errors.name = ''"
                        />
                        <Field.Description>{{ errors.name || copy.nameHint }}</Field.Description>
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

              <TeamPermissionsField
                v-model="selected"
                v-model:error="errors.permissions"
                :labels="labels"
              />

              <TeamStatusGroup
                v-model="form.active"
                :labels="labels"
              />
            </fieldset>
          </div>

          <SaveBar variant="centered">
            <template #actions>
              <Button
                type="button"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                href="/settings/teams"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                :loading="submitting"
                :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
              >
                {{ copy.create }}
                <Kbd
                  meta
                  key-name="enter"
                  size="small"
                  aria-hidden="true"
                />
              </Button>
            </template>
          </SaveBar>
        </div>
      </form>
    </main>
    <TeamLeaveDialog :guard="guard" />
  </div>
</template>
