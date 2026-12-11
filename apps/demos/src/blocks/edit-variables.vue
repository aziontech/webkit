<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Drawer from '@aziontech/ui/drawer-root'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { computed, ref, watch } from 'vue'

  import { sampleNow, sampleVariables } from './edit-variables.sample'
  import { provideVariablesForm, useVariablesForm } from './edit-variables.use-variables-form'
  import { useVariablesRequest } from './edit-variables.use-variables-request'
  import { type VariablesRow, withType } from './edit-variables.variables-rows'
  import VariablesDrawerForm from './edit-variables-variables-drawer-form.vue'
  import VariablesEntries from './edit-variables-variables-entries.vue'
  import VariablesLeaveDialog from './edit-variables-variables-leave-dialog.vue'
  import VariablesList from './edit-variables-variables-list.vue'

  /** One saved variable, a row of the table. */
  export interface VariablesVariable {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** The variable name, uppercase letters, numbers and underscores. */
    key: string
    /** The value; a secret's value is shown masked. */
    value: string
    /** Whether the value is hidden and write-only. */
    secret: boolean
    /** Who changed it last. */
    lastEditor: string
    /** That person's avatar URL; empty shows the initials. */
    lastEditorAvatar: string
    /** When it changed last: a Date or an ISO 8601 string. */
    lastModified: Date | string
  }

  /** One pair the drawer saves. */
  export interface VariablesDraft {
    /** The variable name. */
    key: string
    /** The value; undefined when an edited secret is left empty, which keeps the saved secret. */
    value: string | undefined
    /** Whether the value is a secret. */
    secret: boolean
  }

  /** What Save sends. */
  export interface VariablesSavePayload {
    /** The variable being edited, or null when the drawer creates new ones. */
    variable: VariablesVariable | null
    /** The pairs in the drawer. */
    values: VariablesDraft[]
  }

  export interface VariablesProps {
    /** The variables to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    variables?: VariablesVariable[]
    /** The list is loading or refreshing: Refresh spins and the table shows its loading state. */
    loading?: boolean
    /** Why the list could not load; a danger alert with Retry takes the table's place. */
    error?: string
    /** The save is in flight: the drawer locks and Save spins; when it ends with no saveError the drawer closes. */
    saving?: boolean
    /** Why the save failed, shown in the danger alert at the top of the drawer; the pairs are kept. */
    saveError?: string
    /** The delete is in flight: Delete spins; when it ends with no deleteError the dialog closes. */
    deleting?: boolean
    /** Why the delete failed, in a danger alert in the dialog; Delete runs again. */
    deleteError?: string
    /** The create drawer starts open. */
    defaultOpen?: boolean
    /** A fixed moment the Last modified times read (a test, a server render). Left out, the real clock; the sample uses its own. */
    now?: Date
    /** The page title. */
    title?: string
    /** The sentence under the title. */
    description?: string
    /** Where Documentation opens; empty hides the button. */
    docsHref?: string
  }

  const props = withDefaults(defineProps<VariablesProps>(), {
    variables: undefined,
    loading: false,
    error: '',
    saving: false,
    saveError: '',
    deleting: false,
    deleteError: '',
    defaultOpen: false,
    now: undefined,
    title: 'Variables',
    description: 'Configure variable names, values, and settings for use across your projects.',
    docsHref: 'https://example.com/docs/variables'
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    save: [event: Event, payload: VariablesSavePayload]
    clone: [event: Event, variable: VariablesVariable]
    delete: [event: Event, variable: VariablesVariable]
  }>()

  const sampled = computed(() => !props.variables && !props.loading && !props.error)
  const rows = computed<VariablesRow[]>(() =>
    (props.variables ?? (sampled.value ? sampleVariables : [])).map(withType)
  )
  const clock = computed(() => props.now ?? (sampled.value ? sampleNow : undefined))
  const editing = ref<VariablesRow | null>(null)
  const existingKeys = computed(() =>
    rows.value.filter((row) => row.id !== editing.value?.id).map((row) => row.key)
  )

  const refresh = (event: MouseEvent) => {
    if (!props.loading) emit('refresh', event)
  }

  const drawerOpen = ref(props.defaultOpen)
  const openDrawer = (row: VariablesRow | null) => {
    editing.value = row
    drawerOpen.value = true
  }

  const pending = ref<VariablesRow | null>(null)
  const deleteOpen = ref(false)
  const deleteRequest = useVariablesRequest<VariablesRow>({
    busy: () => props.deleting,
    error: () => props.deleteError,
    open: deleteOpen
  })
  watch(deleteOpen, (isOpen) => isOpen && deleteRequest.clear())
  const confirmDelete = (event: Event) => {
    const row = pending.value
    if (!row || props.deleting) return
    void deleteRequest.run(
      row,
      () => emit('delete', event, row),
      (done) => {
        deleteOpen.value = false
        toast.success(`${done.key} deleted.`)
      }
    )
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: VariablesRow) => {
    if (value === 'edit') openDrawer(row)
    else if (value === 'duplicate') emit('clone', event, row)
    else if (value === 'delete') {
      pending.value = row
      deleteOpen.value = true
    }
  }

  const form = useVariablesForm({
    existingKeys,
    lockedSecret: () => Boolean(editing.value?.secret)
  })
  provideVariablesForm(form)

  const submitting = computed(() => props.saving)
  const saveRequest = useVariablesRequest<VariablesSavePayload>({
    busy: () => props.saving,
    error: () => props.saveError,
    open: drawerOpen
  })
  const leave = useLeaveGuard(
    () => ({ entries: form.entries.value, view: form.view.value, json: form.jsonText.value }),
    { enabled: () => drawerOpen.value && !submitting.value }
  )
  const requestDrawer = async (next: boolean) => {
    if (next) drawerOpen.value = true
    else if (await leave.confirmLeave()) drawerOpen.value = false
  }

  const drawerTitle = computed(() => (editing.value ? 'Edit variable' : 'Create variable'))
  const drawerDescription = computed(() => {
    if (!editing.value) return 'Create one or more variables.'
    if (editing.value.secret) return 'Leave the value empty to keep the saved secret.'
    return 'Change the key or value of this variable.'
  })

  watch(
    drawerOpen,
    (isOpen) => {
      if (!isOpen) return
      const current = editing.value
      form.reset([
        current
          ? form.createEntry(current.key, current.secret ? '' : current.value, current.secret)
          : form.createEntry()
      ])
      leave.commit()
    },
    { immediate: true }
  )

  const saved = ({ variable, values }: VariablesSavePayload) => {
    toast.success(
      variable
        ? `${values[0].key} updated.`
        : values.length === 1
          ? `${values[0].key} created.`
          : `${values.length} variables created.`
    )
    leave.commit()
    editing.value = null
    drawerOpen.value = false
  }

  const submit = async (event: Event, formEl: HTMLFormElement | null) => {
    if (submitting.value || !(await form.check(formEl))) return
    const payload: VariablesSavePayload = { variable: editing.value, values: form.drafts() }
    await saveRequest.run(payload, () => emit('save', event, payload), saved)
  }
</script>

<template>
  <ConfigProvider
    :now="clock"
    class="flex flex-1 flex-col"
  >
    <div class="layout-column layout-boundary flex flex-1 flex-col">
      <PageHeader
        :title="title"
        :description="description"
      >
        <template #actions>
          <Button
            v-if="docsHref"
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            :href="docsHref"
            target="_blank"
            size="medium"
          />
          <Button
            label="Create variable"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="openDrawer(null)"
          />
        </template>
      </PageHeader>

      <Alert
        v-if="error"
        severity="danger"
        :label="error"
        action-label="Retry"
        data-testid="edit-variables__load-error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <VariablesList
        v-else
        :rows="rows"
        :loading="loading"
        @refresh="refresh"
        @create="openDrawer(null)"
        @row-action="onRowAction"
      />

      <Drawer
        :open="drawerOpen"
        size="large"
        side="end"
        @update:open="requestDrawer"
      >
        <VariablesDrawerForm
          :title="drawerTitle"
          :description="drawerDescription"
          shortcut-label="Save variable"
          :active="drawerOpen"
          :submitting="submitting"
          :save-error="saveRequest.message.value"
          @submit="submit"
          @cancel="requestDrawer(false)"
        >
          <VariablesEntries
            :editing="!!editing"
            :secret-locked="Boolean(editing?.secret)"
          />
        </VariablesDrawerForm>
      </Drawer>
      <VariablesLeaveDialog :guard="leave" />

      <ConfirmDialog
        v-model:open="deleteOpen"
        title="Delete variable"
        size="medium"
        confirm-label="Delete variable"
        :loading="deleting"
        :confirmation-phrase="pending?.key ?? ''"
        @confirm="confirmDelete"
      >
        <div class="flex flex-col gap-(--spacing-md)">
          <Alert
            key="alert-1"
            v-if="deleteRequest.message.value"
            severity="danger"
            :label="deleteRequest.message.value"
          />
          <Alert
            key="alert-2"
            v-else
            severity="warning"
            label="Once confirmed, this action can't be reversed."
          />
          <p class="m-0 text-body-sm text-(--text-muted)">
            The selected variable will be deleted, and services that read it stop on their next
            deployment.
          </p>
        </div>
      </ConfirmDialog>
    </div>
  </ConfigProvider>
</template>
