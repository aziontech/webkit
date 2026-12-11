<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref } from 'vue'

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

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.saveRole,
    group: () => copy.value.dialogShortcutGroup,
    element: formEl,
    when: () => open.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Dialog
    v-model:open="open"
    size="small"
  >
    <DialogContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.editRole"
        novalidate
        @submit.prevent="emit('save', $event)"
      >
        <PanelHeader class="w-full">
          <DialogTitle>{{ copy.editRole }}</DialogTitle>
        </PanelHeader>
        <PanelBody>
          <div class="flex flex-col gap-(--spacing-md)">
            <DialogDescription>
              {{ copy.editRoleDescription(pending ? displayName(pending) : '') }}
            </DialogDescription>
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
          <div class="flex w-full justify-end gap-(--spacing-xs)">
            <Button
              type="button"
              :label="copy.cancel"
              variant="outline"
              size="medium"
              @click="open = false"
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
          </div>
        </PanelFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
