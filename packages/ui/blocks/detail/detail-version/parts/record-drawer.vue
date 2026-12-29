<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref, watch } from 'vue'

  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import VersionLeaveDialog from './version-leave-dialog.vue'

  export interface RecordDrawerProps {
    /** The drawer title, Add or Edit and the record kind. */
    title: string
    /** One sentence under the title. */
    description: string
    /** The label of the submit button. */
    submitLabel: string
    /** The label of the remove button; empty hides it. */
    removeLabel?: string
    /** The title of the dialog that asks before a remove. */
    removeTitle?: string
    /** The name of the record as saved, in the remove dialog. */
    recordName?: string
    /** The remove request is in flight: the dialog stays open and Remove spins. */
    deleting?: boolean
    /** Why the remove was refused, shown in the dialog. */
    deleteError?: string
    /** Why the last submit failed, shown above the fields. */
    error?: string
    /** A submit is running. */
    saving?: boolean
    /** The record is only read: the fields are disabled and there is no submit. */
    readonly?: boolean
    /** The fields as edited; while the drawer is open and they differ from how it opened, closing it or leaving the page asks first. */
    draft?: unknown
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<RecordDrawerProps>(), {
    removeLabel: '',
    removeTitle: '',
    recordName: '',
    deleting: false,
    deleteError: '',
    error: '',
    saving: false,
    readonly: false,
    draft: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event]
    /** The remove was confirmed in its dialog. */
    remove: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The settings groups of the record. */
    default(): unknown
  }>()

  const drawerOpen = defineModel<boolean>('open', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

  const leaveGuard = useLeaveGuard(() => props.draft, {
    enabled: () => drawerOpen.value && !props.readonly && !props.saving
  })

  watch(
    drawerOpen,
    (isOpen) => {
      if (isOpen) leaveGuard.commit()
    },
    { immediate: true }
  )

  const requestOpen = async (next: boolean) => {
    if (next) drawerOpen.value = true
    else if (await leaveGuard.confirmLeave()) drawerOpen.value = false
  }

  const removeOpen = ref(false)
  const removeFailure = ref('')
  const remove = (event: MouseEvent) => {
    if (!props.deleting) emit('remove', event)
  }
  watch(drawerOpen, (isOpen) => {
    if (!isOpen) removeOpen.value = false
  })
  watch(removeOpen, (isOpen) => {
    if (isOpen) removeFailure.value = ''
  })
  watch([() => props.deleting, () => props.deleteError], ([busy, message], [wasBusy]) => {
    removeFailure.value = busy || !removeOpen.value ? '' : message
    if (wasBusy && !busy && !message) removeOpen.value = false
  })

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  const onSubmit = (event: Event) => {
    if (props.readonly || props.saving) return
    emit('submit', event)
    void focusFirstInvalid(formEl.value)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => props.submitLabel,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => drawerOpen.value && !props.readonly,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="drawerOpen"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="onSubmit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <DrawerDescription>
              {{ description }}
            </DrawerDescription>
          </div>
        </PanelHeader>
        <PanelBody>
          <Alert
            v-if="error"
            class="mb-(--layout-group-gap)"
            severity="danger"
            size="small"
            :label="error"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="readonly"
          >
            <legend class="sr-only">{{ title }}</legend>
            <slot />
          </fieldset>
        </PanelBody>
        <PanelFooter>
          <div class="flex w-full justify-end gap-(--spacing-xs)">
            <Button
              v-if="removeLabel && !readonly"
              key="remove"
              type="button"
              class="me-auto"
              :label="removeLabel"
              variant="danger"
              size="medium"
              :disabled="saving"
              @click="removeOpen = true"
            />
            <Button
              type="button"
              :label="readonly ? copy.close : copy.cancel"
              variant="outline"
              size="medium"
              @click="requestOpen(false)"
            />
            <Button
              v-if="!readonly"
              key="submit"
              type="submit"
              variant="primary"
              size="medium"
              :loading="saving"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ submitLabel }}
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
    </DrawerContent>
  </Drawer>
  <ConfirmDialog
    v-model:open="removeOpen"
    :title="removeTitle"
    :description="copy.removeRecordDescription(recordName)"
    :confirm-label="removeLabel"
    :loading="deleting"
    @confirm="remove"
  >
    <template
      v-if="removeFailure"
      #default
    >
      <Alert
        severity="danger"
        :label="removeFailure"
      />
    </template>
  </ConfirmDialog>
  <VersionLeaveDialog :guard="leaveGuard" />
</template>
