<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Combobox from '@aziontech/ui/combobox'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import MarkdownEditor from '@aziontech/ui/markdown-editor'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import Select from '@aziontech/ui/select'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, nextTick, reactive, ref, useId, watch } from 'vue'

  import { CANNED_RESPONSES_COPY, type CannedResponsesCopy } from './settings-canned-responses.canned-responses-copy'
  import type {
    CannedResponsesPlaceholder,
    CannedResponsesResponse,
    CannedResponsesTicketStatus,
    CannedResponsesValues,
    CannedResponsesVisibility
  } from './settings-canned-responses.vue'

  const props = withDefaults(
    defineProps<{
      response: CannedResponsesResponse | null
      folders: string[]
      titles: string[]
      placeholders: CannedResponsesPlaceholder[]
      saving: boolean
      saveError: string
      visibilityLabels: Record<CannedResponsesVisibility, string>
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<CannedResponsesCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ save: [event: Event, values: CannedResponsesValues] }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<CannedResponsesCopy>(() => ({ ...CANNED_RESPONSES_COPY, ...props.labels }))

  const UNCHANGED = 'unchanged'
  const ids = {
    title: useId(),
    folder: useId(),
    body: useId(),
    status: useId(),
    visibility: useId()
  }

  const statusOptions = computed<
    { value: CannedResponsesTicketStatus | typeof UNCHANGED; label: string }[]
  >(() => [
    { value: UNCHANGED, label: copy.value.statusUnchanged },
    { value: 'New', label: copy.value.statusNew },
    { value: 'Open', label: copy.value.statusOpen },
    { value: 'Pending', label: copy.value.statusPending },
    { value: 'On hold', label: copy.value.statusOnHold },
    { value: 'Solved', label: copy.value.statusSolved }
  ])
  const statusLabel = (value: string) =>
    statusOptions.value.find((option) => option.value === value)?.label ?? ''

  const visibilityHints = computed<Record<CannedResponsesVisibility, string>>(() => ({
    personal: copy.value.visibilityPersonalHint,
    team: copy.value.visibilityTeamHint,
    everyone: copy.value.visibilityEveryoneHint
  }))
  const visibilityOptions = computed(() =>
    (Object.keys(visibilityHints.value) as CannedResponsesVisibility[]).map((value) => ({
      value,
      label: props.visibilityLabels[value],
      description: visibilityHints.value[value]
    }))
  )

  const folderOptions = computed(() => props.folders.map((value) => ({ value })))

  const placeholderGroups = computed(() => {
    const groups = new Map<string, CannedResponsesPlaceholder[]>()
    for (const placeholder of props.placeholders) {
      groups.set(placeholder.group, [...(groups.get(placeholder.group) ?? []), placeholder])
    }
    return [...groups.entries()].map(([label, items]) => ({ label, items }))
  })

  const form = reactive({
    title: '',
    folder: '',
    visibility: 'personal' as CannedResponsesVisibility,
    body: '',
    status: UNCHANGED as string
  })
  const errors = reactive({ title: '', body: '' })
  const editing = computed(() => props.response !== null)

  const guard = useUnsavedChanges(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline),
    beforeUnload: false
  })
  const dirty = guard.isDirty
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  const drawerOpen = computed({
    get: () => open.value,
    set: async (next: boolean) => {
      if (next) {
        open.value = true
        return
      }
      if (props.saving) return
      if (await guard.confirmLeave()) open.value = false
    }
  })

  watch(
    open,
    (now) => {
      if (!now) return
      const response = props.response
      Object.assign(form, {
        title: response?.title ?? '',
        folder: response?.folder ?? '',
        visibility: response?.visibility ?? 'personal',
        body: response?.body ?? '',
        status: response?.status ?? UNCHANGED
      })
      Object.assign(errors, { title: '', body: '' })
      guard.commit()
    },
    { immediate: true }
  )

  const editorEl = ref<InstanceType<typeof MarkdownEditor> | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.saveResponse,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !props.saving,
    handler: () => formEl.value?.requestSubmit()
  })

  const tokenOf = (value: DropdownMenuItemValue) => `{{${value}}}`

  const insertPlaceholder = (_event: Event, value: DropdownMenuItemValue) =>
    editorEl.value?.insert(tokenOf(value))

  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const submit = (event: Event) => {
    if (props.saving) return
    const title = form.title.trim()
    if (!title) errors.title = copy.value.titleRequired
    else if (props.titles.some((other) => other.toLowerCase() === title.toLowerCase())) {
      errors.title = copy.value.titleTaken
    } else errors.title = ''
    errors.body = form.body.trim() ? '' : copy.value.replyRequired
    if (errors.title) return focusById(ids.title)
    if (errors.body) return editorEl.value?.focus()
    emit('save', event, {
      title,
      folder: form.folder.trim(),
      visibility: form.visibility,
      body: form.body,
      status: form.status === UNCHANGED ? null : (form.status as CannedResponsesTicketStatus)
    })
  }
</script>

<template>
  <Drawer
    v-model:open="drawerOpen"
    size="large"
    side="end"
    :dismissible="!saving && !dirty"
    :closable="!saving"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="editing ? copy.editResponse : copy.newResponse"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ editing ? copy.editResponse : copy.newResponse }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">{{ copy.drawerDescription }}</p>
          </div>
        </PanelHeader>

        <PanelBody>
          <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
            <Alert
              v-if="saveError"
              severity="danger"
              :label="saveError"
            />
            <fieldset
              class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
              :disabled="saving"
            >
              <legend class="sr-only">{{ editing ? copy.editResponse : copy.newResponse }}</legend>
              <Field
                required
                :invalid="!!errors.title"
              >
                <Field.Label :for="ids.title">{{ copy.titleLabel }}</Field.Label>
                <Input
                  :id="ids.title"
                  v-model="form.title"
                  dir="auto"
                  size="large"
                  autocomplete="off"
                  :disabled="saving"
                  @update:model-value="errors.title = ''"
                />
                <Field.Error v-if="errors.title">{{ errors.title }}</Field.Error>
                <Field.Description v-else>{{ copy.titleDescription }}</Field.Description>
              </Field>

              <Field>
                <Field.Label :for="ids.folder">{{ copy.folderLabel }}</Field.Label>
                <Combobox
                  :id="ids.folder"
                  v-model="form.folder"
                  :options="folderOptions"
                  icon="az az-folder"
                  size="large"
                  clearable
                  :disabled="saving"
                />
                <Field.Description>{{ copy.folderDescription }}</Field.Description>
              </Field>

              <Field.Set>
                <Field.Legend type="label">{{ copy.visibilityLabel }}</Field.Legend>
                <RadioGroup
                  v-model="form.visibility"
                  :name="ids.visibility"
                  :options="visibilityOptions"
                  :disabled="saving"
                />
              </Field.Set>

              <Field
                required
                :invalid="!!errors.body"
              >
                <Field.Label :for="ids.body">{{ copy.replyLabel }}</Field.Label>
                <MarkdownEditor
                  :id="ids.body"
                  dir="auto"
                  ref="editorEl"
                  v-model="form.body"
                  :min-rows="8"
                  :disabled="saving"
                  @update:model-value="errors.body = ''"
                >
                  <template #footer>
                    <DropdownMenu
                      side="top"
                      @select="insertPlaceholder"
                    >
                      <DropdownMenu.Trigger>
                        <Button
                          :label="copy.insertPlaceholder"
                          icon="az az-code"
                          variant="outline"
                          size="small"
                          type="button"
                          :disabled="saving"
                        />
                      </DropdownMenu.Trigger>
                      <DropdownMenu.Group
                        v-for="group in placeholderGroups"
                        :key="group.label"
                        :label="group.label"
                      >
                        <DropdownMenu.Item
                          v-for="placeholder in group.items"
                          :key="placeholder.value"
                          :value="placeholder.value"
                          :label="placeholder.label"
                        >
                          <template #trailing>
                            <bdi
                              dir="ltr"
                              class="font-mono text-body-xs text-(--text-muted)"
                              >{{ tokenOf(placeholder.value) }}</bdi
                            >
                          </template>
                        </DropdownMenu.Item>
                      </DropdownMenu.Group>
                    </DropdownMenu>
                  </template>
                </MarkdownEditor>
                <Field.Error v-if="errors.body">{{ errors.body }}</Field.Error>
                <Field.Description v-else>{{ copy.replyDescription }}</Field.Description>
              </Field>

              <Field>
                <Field.Label :for="ids.status">{{ copy.statusLabel }}</Field.Label>
                <Select
                  :options="statusOptions"
                  v-model="form.status"
                  size="large"
                  class="w-full"
                  :display-value="statusLabel"
                  :disabled="saving"
                >
                  <Select.Trigger :id="ids.status" />
                  <Select.Content />
                </Select>
                <Field.Description>{{ copy.statusDescription }}</Field.Description>
              </Field>
            </fieldset>
          </div>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              :label="copy.cancel"
              variant="outline"
              size="medium"
              type="button"
              :disabled="saving"
              @click="drawerOpen = false"
            />
            <Button
              variant="primary"
              size="medium"
              type="submit"
              :loading="saving"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ copy.saveResponse }}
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

  <ConfirmDialog v-bind="leaveDialog">
    <template #actions>
      <Button
        :label="leaveLabels.keepEditing"
        variant="ghost"
        size="medium"
        @click="guard.keepEditing"
      />
      <Button
        :label="leaveLabels.discard"
        variant="danger"
        size="medium"
        @click="guard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
