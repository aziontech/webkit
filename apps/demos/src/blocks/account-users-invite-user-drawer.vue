<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import MultiSelect from '@aziontech/ui/multi-select'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { roleHintOf, teamsLabelOf, USERS_ROLES } from './account-users.account-users-format'
  import { USERS_COPY, type UsersCopy } from './account-users.users-copy'
  import type { UsersInvitation, UsersRole, UsersTeam } from './account-users.vue'

  const props = withDefaults(
    defineProps<{
      teamOptions: UsersTeam[]
      defaultTeams: string[]
      emails: string[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<UsersCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ send: [event: Event, invitation: UsersInvitation] }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<UsersCopy>(() => ({ ...USERS_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const invite = reactive<{ email: string; role: Exclude<UsersRole, 'Owner'>; teams: string[] }>({
    email: '',
    role: 'Developer',
    teams: [...props.defaultTeams]
  })
  const roleHint = computed(() => roleHintOf(copy.value, invite.role))
  const submitted = ref(false)
  const formEl = ref<HTMLFormElement | null>(null)
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const errors = computed<{ email?: string; teams?: string }>(() => {
    if (!submitted.value) return {}
    const email = invite.email.trim().toLowerCase()
    const out: { email?: string; teams?: string } = {}
    if (!email) out.email = copy.value.emailRequired
    else if (!EMAIL.test(email)) out.email = copy.value.emailInvalid
    else if (props.emails.includes(email)) out.email = copy.value.emailTaken
    if (!invite.teams.length) out.teams = copy.value.teamsRequired
    return out
  })

  const leaveGuard = useLeaveGuard(() => invite, {
    enabled: () => open.value,
    onDiscard: (baseline) => Object.assign(invite, baseline)
  })
  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (await leaveGuard.confirmLeave()) open.value = false
  }

  watch(open, (now) => {
    if (!now) return
    invite.email = ''
    invite.role = 'Developer'
    invite.teams = [...props.defaultTeams]
    submitted.value = false
    leaveGuard.commit()
  })

  const sendInvite = (event: Event) => {
    submitted.value = true
    if (Object.keys(errors.value).length) {
      nextTick(() => formEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    emit('send', event, {
      email: invite.email.trim().toLowerCase(),
      role: invite.role,
      teams: [...invite.teams]
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.sendInvitation,
    group: () => copy.value.drawerShortcutGroup,
    element: formEl,
    when: () => open.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    side="end"
    size="large"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.inviteUser"
        novalidate
        @submit.prevent="sendInvite"
      >
        <PanelHeader class="w-full">
          <DrawerTitle>{{ copy.inviteUser }}</DrawerTitle>
        </PanelHeader>
        <PanelBody>
          <fieldset class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0">
            <legend class="sr-only">{{ copy.inviteUser }}</legend>
            <DrawerDescription>
              {{ copy.inviteDescription }}
            </DrawerDescription>
            <Field
              required
              :invalid="Boolean(errors.email)"
            >
              <Field.Label for="invite-email">{{ copy.email }}</Field.Label>
              <Input
                id="invite-email"
                v-model="invite.email"
                type="email"
                size="large"
                autocomplete="off"
                :placeholder="copy.emailPlaceholder"
              />
              <Field.Error v-if="errors.email">{{ errors.email }}</Field.Error>
            </Field>
            <Field required>
              <Field.Label for="invite-role">{{ copy.role }}</Field.Label>
              <Select
                v-model="invite.role"
                size="large"
                class="w-full"
              >
                <Select.Trigger id="invite-role" />
                <Select.Content>
                  <Select.Item
                    v-for="role in USERS_ROLES"
                    :key="role.value"
                    :value="role.value"
                  >
                    {{ role.value }}
                  </Select.Item>
                </Select.Content>
              </Select>
              <Field.Description>{{ roleHint }}</Field.Description>
            </Field>
            <Field
              required
              :invalid="Boolean(errors.teams)"
            >
              <Field.Label for="invite-teams">{{ copy.teams }}</Field.Label>
              <MultiSelect
                :options="teamOptions"
                v-model="invite.teams"
                size="large"
                class="w-full"
                :placeholder="copy.chooseTeams"
                :display-value="() => teamsLabelOf(copy, teamOptions, invite.teams)"
              >
                <MultiSelect.Trigger
                  id="invite-teams"
                  :aria-label="copy.teams"
                />
                <MultiSelect.Content />
              </MultiSelect>
              <Field.Description v-if="!errors.teams">{{ copy.teamsHint }}</Field.Description>
              <Field.Error v-else>{{ errors.teams }}</Field.Error>
            </Field>
          </fieldset>
        </PanelBody>
        <PanelFooter>
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            @click="requestOpen(false)"
          />
          <Button
            type="submit"
            variant="primary"
            icon="az az-send"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ copy.sendInvitation }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <ConfirmDialog
    v-bind="leaveGuard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="leaveGuard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="leaveGuard.keepEditing"
      />
      <Button
        :label="leaveGuard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="leaveGuard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
