<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import {
    displayName,
    roleLabel,
    roleSeverity,
    roleVariant,
    statusLabel,
    teamsLabelOf
  } from './account-users.account-users-format'
  import { USERS_COPY, type UsersCopy } from './account-users.users-copy'
  import type { UsersTeam, UsersUser } from './account-users.vue'

  const props = withDefaults(
    defineProps<{
      pending: UsersUser | null
      teamOptions: UsersTeam[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<UsersCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ 'edit-role': [user: UsersUser] }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<UsersCopy>(() => ({ ...USERS_COPY, ...props.labels }))
</script>

<template>
  <Dialog
    v-model:open="open"
    size="medium"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 items-center gap-(--spacing-sm)">
          <Avatar
            :src="pending?.avatar"
            :alt="pending ? displayName(pending) : ''"
            :label="pending ? displayName(pending) : ''"
            size="medium"
            variant="square"
          />
          <DialogTitle>{{ pending ? displayName(pending) : '' }}</DialogTitle>
        </div>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <DialogDescription>
            {{ copy.profileDescription }}
          </DialogDescription>
          <KeyValueList
            v-if="pending"
            :columns="2"
            :aria-label="copy.profileAriaLabel"
          >
            <KeyValueList.Item :label="copy.email">
              <span dir="ltr">{{ pending.email }}</span>
            </KeyValueList.Item>
            <KeyValueList.Item :label="copy.role">
              <Tag
                :label="roleLabel(copy, pending.role)"
                :variant="roleVariant(pending.role)"
                :severity="roleSeverity(pending.role)"
                size="small"
              />
            </KeyValueList.Item>
            <KeyValueList.Item :label="copy.teams">{{
              teamsLabelOf(copy, teamOptions, pending.teams)
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.status">{{
              statusLabel(copy, pending.status)
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.lastActive">
              <TableCellTime
                v-if="pending.lastActive"
                :value="pending.lastActive"
              />
              <span v-else>{{ copy.notSignedIn }}</span>
            </KeyValueList.Item>
          </KeyValueList>
        </div>
      </PanelBody>
      <PanelFooter>
        <Button
          :label="copy.close"
          variant="outline"
          size="medium"
          @click="open = false"
        />
        <Button
          v-if="pending && !pending.owner"
          :label="copy.editRole"
          variant="primary"
          size="medium"
          @click="emit('edit-role', pending)"
        />
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
