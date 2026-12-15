<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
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
  import { computed, ref, watch } from 'vue'

  import { displayName, roleHintOf, USERS_ROLES } from './account-users.account-users-format'
  import { USERS_COPY, type UsersCopy } from './account-users.users-copy'
  import type { UsersRole, UsersUser } from './account-users.vue'

  const props = withDefaults(
    defineProps<{
      pending: UsersUser | null
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<UsersCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ save: [event: Event] }>()

  const open = defineModel<boolean>('open', { required: true })
  const nextRole = defineModel<UsersRole>('role', { required: true })

  const copy = computed<UsersCopy>(() => ({ ...USERS_COPY, ...props.labels }))

  const roleHint = computed(() => roleHintOf(copy.value, nextRole.value))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  const leaveGuard = useLeaveGuard(() => nextRole.value, {
    enabled: () => open.value,
    onDiscard: (baseline) => {
      nextRole.value = baseline
    }
  })
  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (await leaveGuard.confirmLeave()) open.value = false
  }
  watch(open, (now) => {
    if (now) leaveGuard.commit()
  })

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.saveRole,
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
    size="medium"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.editRole"
        novalidate
        @submit.prevent="emit('save', $event)"
      >
        <PanelHeader class="w-full">
          <DrawerTitle>{{ copy.editRole }}</DrawerTitle>
        </PanelHeader>
        <PanelBody>
          <div class="flex flex-col gap-(--spacing-md)">
            <DrawerDescription>
              {{ copy.editRoleDescription(pending ? displayName(pending) : '') }}
            </DrawerDescription>
            <Field>
              <Field.Label for="user-role">{{ copy.role }}</Field.Label>
              <Select
                v-model="nextRole"
                size="large"
                class="w-full"
              >
                <Select.Trigger id="user-role" />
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
          </div>
        </PanelBody>
        <PanelFooter>
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            size="medium"
            @click="requestOpen(false)"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ copy.saveRole }}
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
