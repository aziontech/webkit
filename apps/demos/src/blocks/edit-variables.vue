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
  import { VARIABLES_COPY, type VariablesCopy } from './edit-variables.variables-copy'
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
    /** Why the list could not load; a danger alert with Try again takes the table's place. */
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
    /** The page title; empty reads the labels catalog (Variables). */
    title?: string
    /** The sentence under the title; empty reads the labels catalog. */
    description?: string
    /** Where Documentation opens; empty hides the button. */
    docsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: VariablesLabels
  }

  /** The block's own copy; any key replaces the English default. */
  export type VariablesLabels = Partial<VariablesCopy>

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
    title: '',
    description: '',
    docsHref: 'https://example.com/docs/variables',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    save: [event: Event, payload: VariablesSavePayload]
    clone: [event: Event, variable: VariablesVariable]
    delete: [event: Event, variable: VariablesVariable]
  }>()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))

  const sampled = computed(() => !props.variables && !props.loading && !props.error)
  const rows = computed<VariablesRow[]>(() =>
    (props.variables ?? (sampled.value ? sampleVariables : [])).map((variable) =>
      withType(copy.value, variable)
    )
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
        toast.success(copy.value.variableDeleted(done.key))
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
    lockedSecret: () => Boolean(editing.value?.secret),
    copy: () => copy.value
  })
  provideVariablesForm(form)

  const submitting = computed(() => props.saving)
  const saveRequest = useVariablesRequest<VariablesSavePayload>({
    busy: () => props.saving,
    error: () => props.saveError,
    open: drawerOpen
  })
  watch(drawerOpen, (isOpen) => {
    if (isOpen && !props.saving) saveRequest.clear()
  })
  const leave = useLeaveGuard(
    () => ({ entries: form.entries.value, view: form.view.value, json: form.jsonText.value }),
    { enabled: () => drawerOpen.value && !submitting.value }
  )
  const requestDrawer = async (next: boolean) => {
    if (next) drawerOpen.value = true
    else if (await leave.confirmLeave()) drawerOpen.value = false
  }

  const drawerTitle = computed(() =>
    editing.value ? copy.value.editDrawerTitle : copy.value.createDrawerTitle
  )
  const drawerDescription = computed(() => {
    if (!editing.value) return copy.value.createDrawerDescription
    if (editing.value.secret) return copy.value.editSecretDescription
    return copy.value.editDescription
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

  const savedToast = ({ variable, values }: VariablesSavePayload) => {
    const first = values[0]?.key ?? ''
    if (variable) return copy.value.variableUpdated(first)
    return values.length === 1
      ? copy.value.variableCreated(first)
      : copy.value.variablesCreated(values.length)
  }

  const saved = (payload: VariablesSavePayload) => {
    toast.success(savedToast(payload))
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
    data-block="edit/edit-variables"
    :now="clock"
    class="flex flex-1 flex-col"
  >
    <div class="layout-column layout-boundary flex flex-1 flex-col">
      <PageHeader
        :title="title || copy.pageTitle"
        :description="description || copy.pageDescription"
      >
        <template #actions>
          <Button
            v-if="docsHref"
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            :href="docsHref"
            target="_blank"
            size="medium"
          />
          <Button
            :label="copy.createVariable"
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
        :action-label="copy.retry"
        data-testid="edit-variables__load-error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <VariablesList
        v-else
        :rows="rows"
        :loading="loading"
        :docs-href="docsHref"
        :labels="labels"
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
          :shortcut-label="copy.saveShortcut"
          :labels="labels"
          :active="drawerOpen"
          :submitting="submitting"
          :save-error="saveRequest.message.value"
          @submit="submit"
          @cancel="requestDrawer(false)"
        >
          <VariablesEntries
            :editing="!!editing"
            :secret-locked="Boolean(editing?.secret)"
            :labels="labels"
          />
        </VariablesDrawerForm>
      </Drawer>
      <VariablesLeaveDialog :guard="leave" />

      <ConfirmDialog
        v-model:open="deleteOpen"
        :title="copy.deleteAction(copy.noun)"
        size="medium"
        :confirm-label="copy.deleteAction(copy.noun)"
        :loading="deleting"
        :confirmation-phrase="pending?.key ?? ''"
        @confirm="confirmDelete"
      >
        <div class="flex flex-col gap-(--spacing-md)">
          <Alert
            v-if="deleteRequest.message.value"
            key="delete-error"
            severity="danger"
            :label="deleteRequest.message.value"
          />
          <Alert
            v-else
            key="delete-warning"
            severity="warning"
            :label="copy.deleteWarning"
          />
          <p class="m-0 text-body-sm text-(--text-muted)">
            {{ copy.deleteConsequence(copy.noun) }}
          </p>
        </div>
      </ConfirmDialog>
    </div>
  </ConfigProvider>
</template>
